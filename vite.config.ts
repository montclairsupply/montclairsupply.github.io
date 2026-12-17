import { defineConfig, type Plugin } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import path from "node:path";

// Link previews need absolute URLs. On GitHub Actions the address is worked out automatically from the
// repository name (https://OWNER.github.io/REPO/). For a custom domain, set VITE_SITE_URL instead,
// e.g. VITE_SITE_URL=https://www.montclairsupply.co.za. Locally it stays empty, which is fine.
function siteUrl(): string {
  const custom = process.env["VITE_SITE_URL"]?.trim();
  if (custom) return `${custom.replace(/\/+$/, "")}/`;
  const repository = process.env["GITHUB_REPOSITORY"]; // "owner/name", set by GitHub Actions
  if (!repository) return "";
  const [owner = "", name = ""] = repository.split("/");
  const host = `https://${owner.toLowerCase()}.github.io/`;
  return name.toLowerCase() === `${owner.toLowerCase()}.github.io` ? host : `${host}${name}/`;
}

const linkPreviewUrl = (): Plugin => ({
  name: "link-preview-url",
  transformIndexHtml: (html) => html.replaceAll("__SITE_URL__", siteUrl()),
});

// base "./" lets the build work at https://USERNAME.github.io/REPO-NAME/
export default defineConfig({
  base: "./",
  plugins: [tanstackRouter({ target: "react", autoCodeSplitting: false }), react(), tailwindcss(), linkPreviewUrl()],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: { environment: "jsdom", setupFiles: ["./src/test/setup.ts"] },
});
