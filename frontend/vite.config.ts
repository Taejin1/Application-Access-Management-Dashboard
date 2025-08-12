import { defineConfig, loadEnv, UserConfigExport } from 'vite';
import react from '@vitejs/plugin-react';
import viteTsconfigPaths from 'vite-tsconfig-paths';

// https://vitejs.dev/config/
const config = ({ mode }): UserConfigExport => {
  process.env = { ...process.env, ...loadEnv(mode, process.cwd()) };

  return defineConfig({
    plugins: [react(), viteTsconfigPaths()],

    server: {
      port: parseInt(process.env.PORT || '3333', 10),
      open: true,
      host: true,
      proxy:
        process.env.VITE_ENV === 'local'
          ? {
              '/api': {
                target: process.env.VITE_BASE_URL,
                changeOrigin: true,
                rewrite: (path): string => path.replace(/^\/api/, ''),
              },
            }
          : undefined,
      // uncomment the below and comment the proxy: object above for finalised build / working docker compose up
      //   proxy: {
      //     '/api': {
      //       target: process.env.VITE_BASE_URL,
      //       changeOrigin: true,
      //       rewrite: (path): string => path.replace(/^\/api/, ''),
      //     },
      //   },
    },
    build: {
      outDir: 'build',
      commonjsOptions: {
        include: [/node_modules/],
      },
    },
    optimizeDeps: {
      include: ['axios'],
    },
    ...(process.env.VITE_ENV === 'local'
      ? {
          define: {
            global: {},
          },
        }
      : {}),
  });
};

export default config;
