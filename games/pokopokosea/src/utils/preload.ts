// 画像の先読み。アプリを開いた直後に、ホームの背景などを裏で読みこんで準備しておく。
// 一度準備できた画像は覚えておき、ホームに戻ったときは待たずにすぐ表示する。

const ready = new Set<string>();
const pending = new Map<string, Promise<void>>();

export function preloadImage(src: string, priority: 'high' | 'low' | 'auto' = 'auto'): Promise<void> {
  if (ready.has(src)) return Promise.resolve();
  const existing = pending.get(src);
  if (existing) return existing;
  const p = new Promise<void>(resolve => {
    const img = new Image();
    // 背景は ほかの画像より先に読む（対応ブラウザのみ。非対応でも問題なし）
    (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = priority;
    const done = () => { ready.add(src); pending.delete(src); resolve(); };
    img.onload = () => {
      // 画面に出す前に画像の展開（デコード）まで済ませておく
      if (img.decode) img.decode().then(done, done);
      else done();
    };
    img.onerror = () => { pending.delete(src); resolve(); };
    img.src = src;
  });
  pending.set(src, p);
  return p;
}

export function isImageReady(src: string): boolean {
  return ready.has(src);
}

const BASE = import.meta.env.BASE_URL;
export const HOME_BACKGROUNDS = {
  sand: `${BASE}bg-sand.jpg`,
  seaweed: `${BASE}bg-seaweed.jpg`,
  coral: `${BASE}bg-coral.jpg`,
  deep: `${BASE}bg-deep.jpg`,
};

/**
 * アプリ起動時に呼ぶ。いま表示する背景を最優先で読み、そのあと残りの背景と潜水艦を読む。
 */
export function preloadHomeAssets(first: string) {
  void preloadImage(first, 'high').then(() => {
    for (const src of [...Object.values(HOME_BACKGROUNDS), `${BASE}submarine.webp`]) void preloadImage(src, 'low');
  });
}
