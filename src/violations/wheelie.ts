import { racer } from '../art/crew';
import type { Violation } from '../core/types';

export const wheelie: Violation = {
  id: 'wheelie', name: 'Motor standing', hint: 'Ban depannya di udara. Ini jalan, bukan sirkus.',
  points: 180, behavior: 'laneSplit', weight: 2, punishment: 'launch', speed: 1.5, wheelie: true,
  sprites: [
    racer({ body: '#12833f', accent: '#7ed957', suit: '#2a2233', helmet: '#7ed957' }),
    racer({ body: '#1746a2', accent: '#ffcf33', suit: '#4a4458', helmet: '#ffcf33' }),
  ],
  quips: ['Lihat nih, satu roda!', 'Videoin, videoin!', 'Rem depannya mana?!', 'Ini bakat, Bang!'],
};
