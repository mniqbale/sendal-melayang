import type { GameMap } from '../core/types';
import { pasar } from './pasar';
import { perempatan } from './perempatan';
import { rel } from './rel';

/** Daftar map, sesuai urutan di menu. Panduan membuat map: docs/MENAMBAH-MAP.md */
export const MAPS: readonly GameMap[] = [perempatan, rel, pasar];
