// Runs a command with the working directory's drive letter upper-cased.
// On Windows, a lowercase drive ("c:\...", e.g. from VS Code or Git Bash) makes
// Nuxt and Vitest load modules twice ("c:" vs "C:"), which breaks dev and tests.
// No-op on Linux/macOS (e.g. on Netlify).
import { spawn } from "node:child_process";
import path from "node:path";

const cwd = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase());

const env = { ...process.env };
const pathKey = Object.keys(env).find((key) => key.toLowerCase() === "path") ?? "PATH";
env[pathKey] = [path.join(cwd, "node_modules", ".bin"), env[pathKey]]
  .filter(Boolean)
  .join(path.delimiter);

const [command, ...args] = process.argv.slice(2);
if (!command) {
  console.error("Usage: node scripts/normalize-cwd.mjs <command> [args...]");
  process.exit(1);
}

// Ctrl+C reaches the child too; the wrapper just waits for it to exit.
process.on("SIGINT", () => {});
process.on("SIGTERM", () => {});

const child = spawn([command, ...args].join(" "), {
  cwd,
  env,
  stdio: "inherit",
  shell: true,
});
child.on("error", (error) => {
  console.error(error);
  process.exit(1);
});
child.on("exit", (code) => process.exit(code ?? 1));
