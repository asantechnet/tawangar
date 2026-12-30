import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig(({ command }) => ({
    base: command === 'build' ? (process.env.VITE_BASE_PATH || '/site/') : '/',
    build: {
        assetsInlineLimit: 0,
        manifest: true,
        emptyOutDir: false,
        outDir: fileURLToPath(new URL('../backend/public/site', import.meta.url)),
    },
    plugins: [react(), tailwindcss()],
    server: { port: 5173 },
}));
