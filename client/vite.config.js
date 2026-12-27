import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // strictPort: the port must match CLIENT_URL on the server, or CORS blocks requests.
  server: { port: 5173, strictPort: true },
});
