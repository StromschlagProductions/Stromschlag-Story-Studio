const { spawn } = require("node:child_process");
const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os");
function client() {
  let active;
  function stop() {
    if (!active) return;
    const { child } = active;
    active.cancelled = true;
    if (!child.pid) return;
    if (process.platform === "win32") {
      const killer = spawn(
        path.join(process.env.SystemRoot, "System32", "taskkill.exe"),
        ["/pid", String(child.pid), "/t", "/f"],
        { windowsHide: true, stdio: "ignore" },
      );
      killer.on("error", () => child.kill());
    } else
      try {
        process.kill(-child.pid, "SIGKILL");
      } catch {
        child.kill();
      }
  }
  function run(exe, prompt) {
    if (active)
      return Promise.resolve({ error: "Bitte die laufende Anfrage abwarten." });
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "studio-"));
    const args = prompt
      ? [
          "exec",
          "--ignore-user-config",
          "--ephemeral",
          "--skip-git-repo-check",
          "-s",
          "read-only",
          "--disable",
          "shell_tool",
          "--disable",
          "multi_agent",
          "-c",
          'web_search="disabled"',
          "-c",
          'approval_policy="never"',
          "--json",
          "-",
        ]
      : ["login", "status"];
    return new Promise((resolve) => {
      const child = spawn(exe || "codex", args, {
        cwd,
        windowsHide: true,
        detached: process.platform !== "win32",
      });
      const task = (active = { child, cancelled: false });
      const timer = setTimeout(stop, prompt ? 180000 : 15000);
      let log = "",
        stdout = "",
        missing = false;
      child.on("error", () => (missing = true));
      for (const stream of [child.stdout, child.stderr]) {
        stream.setEncoding("utf8");
        stream.on("data", (s) => {
          log += s;
          if (stream === child.stdout) stdout += s;
          if (log.length > 4000000) stop();
        });
      }
      child.stdin.on("error", () => {});
      child.stdin.end(prompt || "");
      child.on("close", (code) => {
        clearTimeout(timer);
        active = null;
        fs.rmSync(cwd, { recursive: true, force: true, maxRetries: 2 });
        if (task.cancelled)
          return resolve({
            error: "Abgebrochen oder Zeitlimit erreicht · unvollständig",
          });
        if (missing)
          return resolve({
            error: "Codex fehlt. In Einstellungen codex.exe wählen.",
          });
        if (!prompt)
          return resolve(
            code === 0
              ? { text: "Codex angemeldet" }
              : {
                  error:
                    "Anmeldung fehlt oder Prüfung fehlgeschlagen. Bitte codex login ausführen.",
                },
          );
        const messages = [];
        for (const line of stdout.split("\n"))
          try {
            const event = JSON.parse(line);
            if (
              event.type === "item.completed" &&
              event.item.type === "agent_message"
            )
              messages.push(event.item.text);
          } catch {}
        if (!code && messages.length)
          return resolve({ text: messages.join("\n") });
        resolve({
          error: /429|usage limit|quota|rate.limit/i.test(log)
            ? "Nutzungslimit erreicht. Später versuchen."
            : /401|not logged|unauthorized/i.test(log)
              ? "Bitte mit codex login anmelden."
              : "Keine Antwort. Netzwerk, Anmeldung und CLI-Version prüfen.",
        });
      });
    });
  }
  return { run, stop };
}
module.exports = { client };
