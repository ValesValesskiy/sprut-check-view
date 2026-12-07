import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [viteSingleFile()],
  esbuild: {
    jsx: 'automatic',
    jsxImportSource: '@core', // или название твоего будущего пакета, например 'novdom'
  },
  css: {
    modules: {
      // Удобный формат классов при отладке в DevTools: НазваниеПапки_класс_хэш
      generateScopedName: '[folder]_[local]_[hash:4]',
    },
    preprocessorOptions: {
      scss: {
        // Автоматически пробрасываем миксины во все .scss файлы без ручного @use
        additionalData: `@use "@styles/mixins" as *;`,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(dirname, './src'),
      '@styles': path.resolve(dirname, './src/styles'),
      '@core': path.resolve(dirname, './src/core'),
      '@components': path.resolve(dirname, './src/components'),
    },
  },
  build: {
    target: 'esnext',
    assetsInlineLimit: Infinity,
    cssCodeSplit: false,
  },
});
