/** Menyimpan file ke perangkat pemain. */
interface Saver { save: (f: { filename: string; data: Blob }) => Promise<unknown> }
interface Host { use?: (name: string) => Promise<Saver | null> }

/** Kalau game dibuka di dalam claude.ai, unduhan harus lewat izin halamannya. Di tempat lain ini kosong. */
const host = (window as unknown as { claude?: Host }).claude;
let saver: Promise<Saver | null> | null = null;
/** Dipanggil lebih awal, karena jawabannya bisa agak lama. */
export function prepareSave(): void {
  if (host?.use) saver ??= host.use('downloads').catch(() => null);
}

/** false kalau filenya tidak jadi tersimpan. */
export async function saveFile(filename: string, data: Blob): Promise<boolean> {
  prepareSave();
  if (saver) {
    const wait = new Promise<null>((done) => { window.setTimeout(() => done(null), 4000); });
    try {
      const ready = await Promise.race([saver, wait]);
      if (!ready) return false;
      await ready.save({ filename, data });
      return true;
    } catch {
      return false;
    }
  }
  const url = URL.createObjectURL(data);
  Object.assign(document.createElement('a'), { href: url, download: filename }).click();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return true;
}
