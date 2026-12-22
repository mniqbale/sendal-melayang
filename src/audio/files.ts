/** Alamat semua file suara di assets/audio. Kuncinya nama file tanpa .mp3. */
const found = import.meta.glob('../../assets/audio/*.mp3', { query: '?url', import: 'default', eager: true }) as Record<string, string>;

export const AUDIO: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(found).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -'.mp3'.length), url]),
);
