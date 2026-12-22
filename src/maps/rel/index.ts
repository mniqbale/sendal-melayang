import type { GameMap } from '../../core/types';
import { drawBackdrop } from '../shared/backdrop';
import { groundPainter } from '../shared/ground';
import { faces, railProps } from '../shared/scenery';
import { level } from './levels';

export const rel: GameMap = {
  id: 'rel', name: 'Perlintasan Rel', blurb: 'Rumah petak mepet rel, palang turun, yang nekat malah maju.',
  // Hijau = palang terbuka, kuning = palang turun, merah = tertutup dan kereta lewat.
  light: { green: 6, yellow: 1.8, red: 7.6 },
  train: { checkAt: 3.5, arriveAt: 4.2 },
  heroAt: 'side',
  level, props: railProps, faces, drawBackdrop,
  paintGround: groundPainter({ cross: 'rail', zebra: false, land: '#8fa564' }),
  eggs: ['sidang-palang', 'cekcok-matic', 'sendal-ketuker', 'odong-odong', 'rapat-daring'],
};
