import { defineConfig } from 'vite'
import path from 'node:path'
import electron from 'vite-plugin-electron/simple'
import react from '@vitejs/plugin-react'

export default defineConfig({
    plugins: [
        react(),

        electron({
            main: {
                entry: 'electron/main.ts',

                onstart() {
                    // Electron запускается отдельным npm-скриптом
                    // после того, как Vite станет доступен.
                },
            },

            preload: {
                input: path.join(
                    __dirname,
                    'electron/preload.ts',
                ),
            },

            renderer: {},
        }),
    ],

    server: {
        host: '127.0.0.1',
        port: 5173,
        strictPort: true,
    },
})