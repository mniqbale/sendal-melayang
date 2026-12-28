import { GAME } from './game';
import { GUIDE } from './guide';
import { PEOPLE } from './people';
import { SHOP } from './shop';
import { UI } from './ui';

/** Kalimat Indonesia → Inggris. Leluconnya ditulis ulang, bukan diterjemahkan kata per kata. Caranya: docs/MENERJEMAHKAN.md */
export const EN: Readonly<Record<string, string>> = { ...UI, ...GAME, ...PEOPLE, ...SHOP, ...GUIDE };
