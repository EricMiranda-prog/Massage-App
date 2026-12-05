import { musclesOf, type Muscle } from '../data/anatomy';

/** Músculos da região de cima para baixo (mesma ordem dos números no corpo e na lista). */
export function legendOf(regionId: string): Muscle[] {
  return [...musclesOf(regionId)].sort((a, b) => a.anchor[1] - b.anchor[1]);
}
