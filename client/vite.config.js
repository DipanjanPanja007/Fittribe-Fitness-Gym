import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    // Step 1: read client/.env ('' also loads names that don't start with VITE_)
    const env = loadEnv(mode, process.cwd(), '');


    // Step 2: pick the server. Without API_TARGET, the local server is used.
    const target = env.API_TARGET || 'http://localhost:5000';

    return {
        plugins: [react()],
        server: {
            // Step 3: browser -> localhost:5173/api -> Vite -> target.
            // The browser sees one address, so the login cookie works.
            // changeOrigin sends Render its own host name.
            proxy: { '/api': { target, changeOrigin: true } },
        },
    };
});