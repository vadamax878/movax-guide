import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

const publicDir = path.resolve(__dirname, 'public');

function galleryFileInventory(): Plugin {
  return {
    name: 'gallery-file-inventory',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__gallery-files', (_req, res) => {
        const directory = path.join(publicDir, 'images/events');
        const files = fs
          .readdirSync(directory, { withFileTypes: true })
          .filter((entry) => entry.isFile() && /\.(png|jpe?g|webp|svg)$/i.test(entry.name))
          .map((entry) => entry.name)
          .sort();
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ files }));
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), galleryFileInventory()],
  server: {
    port: 5174,
    host: '0.0.0.0',
    open: false,
  },
  build: {
    outDir: 'dist-gallery',
    emptyOutDir: true,
  },
});
