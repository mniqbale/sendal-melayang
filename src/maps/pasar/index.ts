import type { GameMap } from '../../core/types';
import { drawBackdrop } from '../shared/backdrop';
import { groundPainter } from '../shared/ground';
import { faces, marketProps } from '../shared/scenery';
import { level } from './levels';

export const pasar: GameMap = {
  id: 'pasar', name: 'Pasar', blurb: 'Jalannya makin sempit kalau kamu lambat.',
  level, props: marketProps, faces, drawBackdrop,
  paintGround: groundPainter({ cross: 'alley', zebra: false, land: '#b9ad9b' }),
  eggs: ['angkat-ban', 'cekcok-matic', 'debat-bubur', 'odong-odong', 'sendal-ketuker', 'paket-cod'],
};
