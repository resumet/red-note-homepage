import { defineConfig } from 'vite';

// GitHub Pages는 https://<user>.github.io/<repo>/ 하위 경로로 서비스되므로
// 상대 경로(base: './')로 빌드해 저장소 이름과 무관하게 동작하도록 합니다.
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
  },
});
