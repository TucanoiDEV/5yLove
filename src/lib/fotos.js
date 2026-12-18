// Lista das fotos de src/fotos, já comprimidas no build: lado maior até 2000px em WebP (80%)
// e miniaturas de 640px de largura. Ordenadas da mais recente para a mais antiga.
import { config } from '../config.js';
import datasExif from 'virtual:datas-fotos';

const grandes = import.meta.glob('../fotos/*.{jpg,jpeg,JPG,JPEG,png,PNG,webp,WEBP,avif}', {
  query: { w: '2000', h: '2000', fit: 'inside', withoutEnlargement: '', format: 'webp', quality: '80', as: 'metadata' },
  import: 'default',
  eager: true,
});
const miniaturas = import.meta.glob('../fotos/*.{jpg,jpeg,JPG,JPEG,png,PNG,webp,WEBP,avif}', {
  query: { w: '640', withoutEnlargement: '', format: 'webp', quality: '70', as: 'metadata' },
  import: 'default',
  eager: true,
});

const dataDoNome = (nome) => /^(\d{4}-\d{2}-\d{2})/.exec(nome)?.[1] ?? null;

export const fotos = Object.entries(grandes)
  .map(([caminho, img]) => {
    const nome = caminho.split('/').pop();
    const extra = config.fotos[nome] || {};
    return {
      nome,
      src: img.src,
      largura: img.width,
      altura: img.height,
      mini: miniaturas[caminho].src,
      legenda: extra.legenda || null,
      data: extra.data || datasExif[nome] || dataDoNome(nome),
    };
  })
  .sort((a, b) => (a.data || '').localeCompare(b.data || '') || a.nome.localeCompare(b.nome));

export const fotoPorNome = (nome) => fotos.find((f) => f.nome === nome);
