import { defineConfig } from 'vite';
import { imagetools } from 'vite-imagetools';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import exifr from 'exifr';

const PASTA_FOTOS = resolve(import.meta.dirname, 'src/fotos');
const EXTENSOES = /\.(jpe?g|png|webp|avif)$/i;

// Módulo virtual com a data de cada foto lida do EXIF (quando a câmera gravou).
function datasDasFotos() {
  const id = 'virtual:datas-fotos';
  return {
    name: 'datas-fotos',
    resolveId: (x) => (x === id ? '\0' + id : null),
    async load(x) {
      if (x !== '\0' + id) return null;
      const datas = {};
      if (existsSync(PASTA_FOTOS)) {
        for (const nome of readdirSync(PASTA_FOTOS).filter((n) => EXTENSOES.test(n))) {
          this.addWatchFile(resolve(PASTA_FOTOS, nome));
          try {
            const exif = await exifr.parse(readFileSync(resolve(PASTA_FOTOS, nome)), ['DateTimeOriginal', 'CreateDate']);
            const d = exif?.DateTimeOriginal || exif?.CreateDate;
            if (d instanceof Date && !isNaN(d)) {
              // EXIF guarda o horário local da câmera; os campos UTC do Date guardam esse mesmo relógio
              datas[nome] = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            }
          } catch { /* foto sem EXIF */ }
        }
      }
      return `export default ${JSON.stringify(datas)};`;
    },
  };
}

export default defineConfig({
  // No GitHub Pages o site fica em /5yLove/; localmente e na Vercel, na raiz.
  base: process.env.BASE_PATH || '/',
  plugins: [imagetools(), datasDasFotos()],
  build: {
    rollupOptions: {
      input: {
        nos: resolve(import.meta.dirname, 'index.html'),
        galeria: resolve(import.meta.dirname, 'galeria.html'),
      },
    },
  },
  test: { include: ['tests/**/*.test.js'] },
});
