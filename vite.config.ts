import { defineConfig } from 'vite';
import vercel from './vercel.json' with { type: 'json' };

// Vite preview does not read vercel.json. Mirror the deployment headers for QA.
const headers = Object.fromEntries(
  vercel.headers.flatMap((rule) =>
    rule.headers.map(({ key, value }) => [key, value]),
  ),
);

export default defineConfig({
  base: './',
  preview: { host: '127.0.0.1', port: 4173, strictPort: true, headers },
});
