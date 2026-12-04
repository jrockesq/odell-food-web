const ASSET_VERSION = '2026-12-04';

export class AssetLoader {
  constructor() {
    this.images = new Map();
  }

  async preload(paths, onProgress) {
    const uniquePaths = [...new Set(paths.filter(Boolean))];
    let loaded = 0;
    const total = uniquePaths.length || 1;

    const loadOne = (path) =>
      new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          this.images.set(path, img);
          loaded++;
          onProgress?.(loaded / total, path);
          resolve();
        };
        img.onerror = () => {
          // Graceful fallback: store null so renderer uses procedural silhouette
          this.images.set(path, null);
          loaded++;
          onProgress?.(loaded / total, path);
          resolve();
        };
        const sep = path.includes('?') ? '&' : '?';
        img.src = `${path}${sep}v=${ASSET_VERSION}`;
      });

    await Promise.all(uniquePaths.map(loadOne));
    if (uniquePaths.length === 0) onProgress?.(1, '');
  }

  get(path) {
    return this.images.get(path) || null;
  }
}
