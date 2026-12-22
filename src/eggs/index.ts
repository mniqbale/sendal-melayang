import { angkatBan } from './angkatBan';
import { cekcokMatic } from './cekcokMatic';
import { debatBubur } from './debatBubur';
import { kontenDadakan } from './kontenDadakan';
import { odongOdong } from './odongOdong';
import { paketCod } from './paketCod';
import { rapatDaring } from './rapatDaring';
import { sendalKetuker } from './sendalKetuker';
import { sidangPalang } from './sidangPalang';
import type { Egg } from './types';

/** Semua egg. Panduan menulis egg: docs/MENAMBAH-EGG.md */
export const EGGS: readonly Egg[] = [kontenDadakan, sidangPalang, angkatBan, cekcokMatic, debatBubur, rapatDaring, sendalKetuker, odongOdong, paketCod];
export const findEgg = (id: string): Egg | undefined => EGGS.find((e) => e.id === id);
