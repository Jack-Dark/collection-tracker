/// <reference types="vitest/config" />
import netlify from '@netlify/vite-plugin-tanstack-start';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import tailwindcss from '@tailwindcss/vite';
import { devtools } from '@tanstack/devtools-vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import checker from 'vite-plugin-checker';

const dirname =
  typeof import.meta.dirname !== 'undefined'
    ? import.meta.dirname
    : path.dirname(fileURLToPath(import.meta.url));

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
const config = defineConfig(({ mode }) => {
  const isDevMode = mode !== 'production';

  return {
    build: {
      minify: true,
      sourcemap: isDevMode,
    },
    css: { devSourcemap: isDevMode },
    optimizeDeps: {
      include: ['@mui/icons-material'],
    },
    plugins: [
      // ! devtools should be first
      devtools({
        editor: {
          name: 'VSCode',
          open: async (path, lineNumber, columnNumber) => {
            const { exec } = await import('node:child_process');
            exec(
              // or windsurf/cursor/webstorm
              `code -g "${path.replaceAll('$', '\\$')}${lineNumber ? `:${lineNumber}` : ''}${columnNumber ? `:${columnNumber}` : ''}"`,
            );
          },
        },
      }),
      tailwindcss(),
      tanstackStart({
        sitemap: {
          enabled: true,
          host: 'https://collectiontracker.app',
        },
      }),
      // ! viteReact plugin must come after tanstackStart plugin
      viteReact(),
      netlify(),
      isDevMode &&
        checker({
          eslint: {
            lintCommand: 'eslint "./src/**/*.{ts,tsx}"',
          },
          overlay: {
            initialIsOpen: 'error',
            position: 'tl',
          },
          typescript: {
            tsconfigPath: './tsconfig.json',
          },
        }),
    ].filter(Boolean),
    preview: {
      port: 8080,
      strictPort: true,
    },
    resolve: {
      tsconfigPaths: true,
    },
    server: {
      port: 3000,
      strictPort: true,
      watch: {
        ignored: [
          '**/node_modules/**',
          '**/dist/**',
          '**/.git/**',
          '**/.netlify/**',
        ],
      },
    },
    test: {
      api: {
        port: 0, // Prevents multiple Wallaby workers from colliding on port 23315
      },
      browser: {
        enabled: true,
        headless: true,
        instances: [{ browser: 'chromium' }],
        projects: [
          {
            extends: true,
            plugins: [
              // The plugin will run tests for the stories defined in your Storybook config
              // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
              storybookTest({
                configDir: path.join(dirname, '.storybook'),
              }),
            ],
            test: {
              browser: {
                enabled: true,
                headless: true,
                instances: [{ browser: 'chromium' }],
                provider: playwright({}),
              },
              name: 'storybook',
            },
          },
        ],
        provider: playwright(),
      },
      expect: {
        requireAssertions: true,
      },
    },
  };
});

export default config;
