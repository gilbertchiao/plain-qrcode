import { defineConfig } from 'vite';
const csp = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
export default defineConfig(({ command, mode }) => ({
  base: './',
  server: { host: '127.0.0.1', port: 1420, strictPort: true },
  plugins: [{
    name: 'static-web-csp',
    transformIndexHtml(html) {
      // Tauri sets a separate CSP with its required local IPC origin.
      return command === 'build' && mode !== 'desktop'
        ? html.replace('<meta charset="UTF-8">', `<meta charset="UTF-8"><meta http-equiv="Content-Security-Policy" content="${csp}">`)
        : html;
    }
  }]
}));
