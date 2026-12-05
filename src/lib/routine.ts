import { TECHNIQUES, type Mode, type Technique } from '../data/techniques';

/**
 * Monta uma rotina guiada cobrindo os músculos escolhidos com o menor número
 * de técnicas de um modo (cobertura gulosa). Técnicas favoritas desempatam.
 */
export function buildRoutine(muscleIds: string[], mode: Mode, favorites: string[] = []): Technique[] {
  const pending = new Set(muscleIds);
  const pool = TECHNIQUES.filter((t) => t.mode === mode);
  const chosen: Technique[] = [];

  while (pending.size > 0) {
    let best: Technique | null = null;
    let bestScore = 0;
    for (const t of pool) {
      if (chosen.includes(t)) continue;
      const gain = t.muscles.filter((m) => pending.has(m)).length;
      if (gain === 0) continue;
      const score = gain + (favorites.includes(t.id) ? 0.5 : 0);
      if (score > bestScore) {
        best = t;
        bestScore = score;
      }
    }
    if (!best) break;
    chosen.push(best);
    for (const m of best.muscles) pending.delete(m);
  }

  return chosen;
}

/** Duração total de uma técnica em segundos, contando os dois lados. */
export function totalSeconds(t: Technique): number {
  return t.seconds * (t.bothSides ? 2 : 1);
}

export function formatMinutes(seconds: number): string {
  const min = Math.max(1, Math.round(seconds / 60));
  return `${min} min`;
}

export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function formatDose(t: Technique): string {
  const s = t.seconds;
  const time = s % 60 === 0 ? `${s / 60} min` : s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`;
  return t.bothSides ? `${time} por lado` : time;
}
