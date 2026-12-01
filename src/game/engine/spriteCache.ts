// ============================================================================
// CACHE DE IMAGENS DOS 15 ASSETS (OVERWORLD, RETRATOS E COMBATE 9x6)
// ============================================================================

import { GAME_ASSET_PATHS } from '../data/assets';

const imageCache = new Map<string, HTMLImageElement>();
const pendingLoads = new Map<string, Promise<HTMLImageElement>>();

export function loadSpriteImage(src: string): Promise<HTMLImageElement> {
  const cached = imageCache.get(src);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    return Promise.resolve(cached);
  }

  const pending = pendingLoads.get(src);
  if (pending) return pending;

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      imageCache.set(src, img);
      pendingLoads.delete(src);
      resolve(img);
    };
    img.onerror = (err) => {
      pendingLoads.delete(src);
      reject(err);
    };
    img.src = src;
  });

  pendingLoads.set(src, promise);
  return promise;
}

export function getCachedImage(src: string): HTMLImageElement | null {
  const img = imageCache.get(src);
  if (img && img.complete && img.naturalWidth > 0) return img;
  return null;
}

export function preloadAllGameAssets(): Promise<void> {
  const urls = Object.values(GAME_ASSET_PATHS);
  return Promise.allSettled(urls.map((url) => loadSpriteImage(url))).then(() => undefined);
}
