import { VOICES, type VoiceSet } from './voices';

export interface Clip { file: string; at: number; end: number }

/** Nama file rekaman untuk satu kalimat. Tanda * diganti urutan kalimatnya. */
export function voiceKey(set: VoiceSet, line: string): string {
  return set.lines[line]?.[2] ?? set.file.replaceAll('*', String(Object.keys(set.lines).indexOf(line)));
}

/** Potongan suara untuk kalimat ini, atau null kalau belum ada (atau belum dicek). */
export function clipFor(group: string, line: string): Clip | null {
  const set = VOICES[group];
  const span = set?.lines[line];
  if (!set || !span || set.cek) return null;
  return { file: `suara-${voiceKey(set, line)}`, at: span[0], end: span[1] };
}

/** Nama file rekaman suara milik satu kelompok, untuk dimuat lebih dulu. */
export function voiceFiles(group: string): string[] {
  const set = VOICES[group];
  if (!set || set.cek) return [];
  return [...new Set(Object.keys(set.lines).map((l) => `suara-${voiceKey(set, l)}`))];
}
