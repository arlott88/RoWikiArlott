import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { execSync } from "node:child_process";

const git = (cmd) => execSync(`git ${cmd}`, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();

// Fecha (AAAA-MM-DD) del último commit que tocó una carpeta.
// Devuelve null si no se puede saber (sin git o clon superficial); entonces cada juego usa su fecha de respaldo.
function lastCommitDate(dir) {
  try {
    if (git("rev-parse --is-shallow-repository") === "true") return null;
    return git(`log -1 --format=%cs -- ${dir}`) || null;
  } catch {
    return null;
  }
}

export default defineConfig({
  plugins: [react()],
  define: {
    __LAST_UPDATE_ANIMON__: JSON.stringify(lastCommitDate("src/games/animon")),
    __LAST_UPDATE_RIDE__: JSON.stringify(lastCommitDate("src/games/ride-and-hatch")),
  },
});