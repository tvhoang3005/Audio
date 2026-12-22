import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    server: {
        port: 3000,
    },
    test: {
        environment: 'jsdom',
        setupFiles: ['./src/test/setup.js'],
        css: false,
        // A local .env must not switch the tests to a real API.
        env: { VITE_API_URL: '' },
    },
});
