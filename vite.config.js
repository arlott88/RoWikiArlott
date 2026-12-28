import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { execSync } from "node:child_process";

const git = (cmd) => execSync(`git ${cmd}`, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();

// Fecha (AAAA-MM-DD) del último cambio en una carpeta (incluye cambios locales sin commit).
// Devuelve null si no se puede saber (sin git o historial insuficiente); entonces cada juego usa su fecha de respaldo.
function lastCommitDate(dir) {
  try {
    if (git(`status --porcelain -- ${dir}`)) {
      const now = new Date();
      const pad = (n) => String(n).padStart(2, "0");
      return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    }
    return git(`log -1 --format=%cs -- ${dir}`) || null;
  } catch {
    return null;
  }
}

export default defineConfig({
  plugins: [react()],
  define: {
    __LAST_UPDATE_ANIMON__: JSON.stringify(lastCommitDate("src/games/animon")),
    __LAST_UPDATE_ELEON__: JSON.stringify(lastCommitDate("src/games/eleon")),
    __LAST_UPDATE_HOME__: JSON.stringify(lastCommitDate("src/components/HomePage.jsx")),
    __LAST_UPDATE_LEGAL__: JSON.stringify(lastCommitDate("src/components/LegalPage.jsx")),
  },
});