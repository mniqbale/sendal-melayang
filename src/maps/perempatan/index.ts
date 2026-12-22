import type { GameMap } from '../../core/types';
import { drawBackdrop } from '../shared/backdrop';
import { groundPainter } from '../shared/ground';
import { cityProps, faces } from '../shared/scenery';
import { level } from './levels';

export const perempatan: GameMap = {
  id: 'perempatan', name: 'Perempatan', blurb: 'Lampu merah yang cuma dianggap saran.',
  light: { green: 6, yellow: 1.2, red: 5.5 },
  pedestrians: true,
  level, props: cityProps, faces, drawBackdrop,
  paintGround: groundPainter({ cross: 'street', zebra: true, land: '#b9ad9b' }),
  eggs: ['konten-dadakan', 'cekcok-matic', 'rapat-daring', 'debat-bubur', 'paket-cod'],
};
