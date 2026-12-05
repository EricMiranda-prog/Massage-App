/*
 * Anatomia simplificada do app, desenhada num sistema de 400 × 920 unidades,
 * com o eixo do corpo em x = 200. Toda forma é descrita só para o lado direito
 * da prancha (x ≥ 200) e espelhada em tempo de execução; os caminhos usam
 * apenas comandos absolutos M, L, C e Z para que o espelhamento seja trivial.
 */

export type View = 'frente' | 'costas';

export interface Muscle {
  id: string;
  /** Nome popular, como a pessoa fala. */
  name: string;
  /** Nome anatômico. */
  technical: string;
  view: View;
  region: string;
  /** Contorno do lado direito da prancha. */
  d: string;
  /** Ponto onde a linha-guia encosta no músculo (lado direito). */
  anchor: [number, number];
  /** Direção das fibras, em graus, para o hachurado. */
  fiber: number;
}

export interface Region {
  id: string;
  view: View;
  name: string;
  /** Recorte da prancha ao dar zoom: x, y, largura, altura. */
  box: [number, number, number, number];
  /** Áreas de toque no corpo inteiro (lado direito; espelhadas). */
  zones: [number, number, number, number][];
  /** Rótulo curto no mapa do corpo inteiro. */
  short: string;
  /** Ponto da linha-guia (lado direito) e lado do rótulo. */
  label: { at: [number, number]; side: 'l' | 'r'; y: number };
}

export const PLATE_W = 400;
export const PLATE_H = 920;
export const AXIS = PLATE_W / 2;

/* ---------- Espelhamento ---------- */

export function mirrorPath(d: string): string {
  // Troca cada par de coordenadas (x, y) por (400 - x, y).
  const tokens = d.match(/[MLCZ]|-?\d*\.?\d+/g) ?? [];
  const out: string[] = [];
  let expectX = true;
  for (const t of tokens) {
    if (/[MLCZ]/.test(t)) {
      out.push(t);
      expectX = true;
      continue;
    }
    const n = Number(t);
    out.push(String(expectX ? PLATE_W - n : n));
    expectX = !expectX;
  }
  return out.join(' ');
}

export function mirrorRect([x, y, w, h]: [number, number, number, number]): [number, number, number, number] {
  return [PLATE_W - x - w, y, w, h];
}

/* ---------- Silhueta ---------- */

/** Contorno aberto do lado direito, do alto da cabeça até a virilha. */
export const BODY_HALF =
  'M 200 20 C 240 20 252 50 250 80 C 250 110 238 128 222 136 L 220 160 ' +
  'C 240 168 270 170 292 178 C 312 186 320 205 320 230 C 322 290 326 350 330 400 ' +
  'C 336 450 342 500 342 540 C 346 570 344 610 332 622 C 322 630 314 616 314 600 ' +
  'C 312 580 316 560 318 540 C 314 500 304 450 300 410 C 296 350 290 290 286 250 ' +
  'C 282 300 270 350 264 400 C 270 430 282 460 282 500 C 284 560 274 630 268 680 ' +
  'C 272 720 274 770 262 830 L 256 862 C 262 880 264 898 244 900 L 214 900 ' +
  'C 210 890 212 870 214 860 C 212 800 206 740 210 690 C 210 620 206 550 200 510';

/** Silhueta fechada (metade direita) para preenchimento e recorte. */
export const BODY_HALF_CLOSED = `${BODY_HALF} L 200 20 Z`;

/* ---------- Regiões ---------- */

export const REGIONS: Region[] = [
  // Frente
  { id: 'frente-cabeca', view: 'frente', name: 'Cabeça e pescoço', box: [150, 14, 100, 170], zones: [[150, 10, 100, 162]], short: 'Cabeça', label: { at: [240, 74], side: 'r', y: 70 } },
  { id: 'frente-peito', view: 'frente', name: 'Peito e ombros', box: [180, 160, 150, 150], zones: [[200, 172, 86, 128], [286, 172, 40, 68]], short: 'Peito', label: { at: [250, 228], side: 'l', y: 230 } },
  { id: 'frente-braco', view: 'frente', name: 'Braço e mão', box: [270, 230, 82, 400], zones: [[286, 240, 80, 400]], short: 'Braço', label: { at: [322, 340], side: 'r', y: 340 } },
  { id: 'frente-abdomen', view: 'frente', name: 'Abdômen', box: [180, 290, 100, 200], zones: [[200, 300, 86, 170]], short: 'Abdômen', label: { at: [232, 390], side: 'l', y: 390 } },
  { id: 'frente-coxa', view: 'frente', name: 'Quadril e coxa', box: [196, 440, 100, 250], zones: [[200, 470, 90, 215]], short: 'Coxa', label: { at: [256, 580], side: 'r', y: 590 } },
  { id: 'frente-perna', view: 'frente', name: 'Perna e canela', box: [200, 680, 80, 228], zones: [[200, 685, 80, 225]], short: 'Perna', label: { at: [244, 770], side: 'l', y: 770 } },
  // Costas
  { id: 'costas-nuca', view: 'costas', name: 'Nuca e ombros', box: [196, 96, 110, 120], zones: [[200, 10, 86, 186]], short: 'Nuca', label: { at: [232, 160], side: 'r', y: 140 } },
  { id: 'costas-alta', view: 'costas', name: 'Parte alta das costas', box: [196, 170, 134, 230], zones: [[200, 196, 86, 134], [286, 172, 40, 68]], short: 'Costas', label: { at: [248, 250], side: 'l', y: 250 } },
  { id: 'costas-braco', view: 'costas', name: 'Braço e antebraço', box: [270, 230, 82, 330], zones: [[286, 240, 80, 400]], short: 'Braço', label: { at: [318, 340], side: 'r', y: 340 } },
  { id: 'costas-lombar', view: 'costas', name: 'Lombar', box: [196, 290, 80, 190], zones: [[200, 330, 86, 130]], short: 'Lombar', label: { at: [214, 410], side: 'l', y: 410 } },
  { id: 'costas-gluteo', view: 'costas', name: 'Glúteos e quadril', box: [196, 430, 100, 150], zones: [[200, 460, 90, 100]], short: 'Glúteos', label: { at: [256, 520], side: 'r', y: 520 } },
  { id: 'costas-coxa', view: 'costas', name: 'Parte de trás da coxa', box: [200, 550, 80, 150], zones: [[200, 560, 90, 125]], short: 'Coxa', label: { at: [240, 624], side: 'l', y: 624 } },
  { id: 'costas-panturrilha', view: 'costas', name: 'Panturrilha e pé', box: [200, 670, 80, 236], zones: [[200, 685, 80, 225]], short: 'Panturrilha', label: { at: [246, 740], side: 'r', y: 760 } },
];

/* ---------- Músculos ---------- */

export const MUSCLES: Muscle[] = [
  // Frente · cabeça e pescoço
  {
    id: 'temporal', name: 'Têmpora', technical: 'Temporal', view: 'frente', region: 'frente-cabeca',
    d: 'M 232 44 C 244 44 250 56 249 70 C 248 82 242 88 236 88 C 230 80 228 60 232 44 Z',
    anchor: [244, 64], fiber: 80,
  },
  {
    id: 'masseter', name: 'Mandíbula', technical: 'Masseter', view: 'frente', region: 'frente-cabeca',
    d: 'M 230 94 C 238 94 244 100 244 108 C 242 118 236 126 228 128 C 226 118 226 104 230 94 Z',
    anchor: [238, 112], fiber: 95,
  },
  {
    id: 'ecm', name: 'Lateral do pescoço', technical: 'Esternocleidomastóideo', view: 'frente', region: 'frente-cabeca',
    d: 'M 226 126 C 232 128 234 134 230 140 C 222 152 212 164 206 172 L 202 168 C 208 156 216 142 226 126 Z',
    anchor: [222, 146], fiber: 125,
  },
  {
    id: 'escalenos', name: 'Base lateral do pescoço', technical: 'Escalenos', view: 'frente', region: 'frente-cabeca',
    d: 'M 230 142 C 236 148 242 158 246 170 L 236 172 C 234 162 230 152 226 146 Z',
    anchor: [240, 164], fiber: 70,
  },
  // Frente · peito e ombros
  {
    id: 'peitoral', name: 'Peito', technical: 'Peitoral maior', view: 'frente', region: 'frente-peito',
    d: 'M 204 184 C 230 178 268 182 292 206 C 288 222 284 236 282 248 C 262 270 230 282 204 282 Z',
    anchor: [250, 232], fiber: 10,
  },
  {
    id: 'serratil', name: 'Lateral das costelas', technical: 'Serrátil anterior', view: 'frente', region: 'frente-peito',
    d: 'M 266 268 C 276 280 280 300 276 334 C 268 326 262 300 258 278 Z',
    anchor: [270, 300], fiber: 40,
  },
  {
    id: 'deltoide-ant', name: 'Frente do ombro', technical: 'Deltoide anterior', view: 'frente', region: 'frente-peito',
    d: 'M 290 182 C 310 188 320 206 320 228 C 316 248 308 260 300 266 C 296 240 292 216 284 200 Z',
    anchor: [306, 220], fiber: 100,
  },
  // Frente · braço e mão
  {
    id: 'biceps', name: 'Frente do braço', technical: 'Bíceps braquial', view: 'frente', region: 'frente-braco',
    d: 'M 298 268 C 310 286 318 324 322 362 C 318 382 312 392 306 394 C 302 360 298 312 292 282 Z',
    anchor: [310, 330], fiber: 85,
  },
  {
    id: 'flexores-antebraco', name: 'Parte interna do antebraço', technical: 'Flexores do punho e dedos', view: 'frente', region: 'frente-braco',
    d: 'M 304 410 C 318 420 332 450 338 500 C 336 520 330 534 326 538 C 318 510 310 462 302 432 Z',
    anchor: [324, 470], fiber: 80,
  },
  {
    id: 'tenar', name: 'Base do polegar', technical: 'Eminência tenar', view: 'frente', region: 'frente-braco',
    d: 'M 320 562 C 328 562 334 572 334 584 C 334 594 328 598 322 596 C 316 590 316 572 320 562 Z',
    anchor: [328, 580], fiber: 60,
  },
  // Frente · abdômen
  {
    id: 'reto-abdominal', name: 'Barriga', technical: 'Reto do abdome', view: 'frente', region: 'frente-abdomen',
    d: 'M 202 296 L 218 296 C 222 356 222 420 216 482 L 202 482 Z',
    anchor: [212, 390], fiber: 90,
  },
  {
    id: 'obliquos', name: 'Lateral da barriga', technical: 'Oblíquos do abdome', view: 'frente', region: 'frente-abdomen',
    d: 'M 224 300 C 246 298 262 320 264 400 C 266 430 258 450 240 462 C 232 420 228 360 224 300 Z',
    anchor: [250, 384], fiber: 60,
  },
  // Frente · quadril e coxa
  {
    id: 'tfl', name: 'Lateral do quadril', technical: 'Tensor da fáscia lata', view: 'frente', region: 'frente-coxa',
    d: 'M 268 450 C 278 462 282 490 280 518 C 274 508 266 480 262 460 Z',
    anchor: [274, 482], fiber: 100,
  },
  {
    id: 'quadriceps', name: 'Frente da coxa', technical: 'Quadríceps (reto femoral)', view: 'frente', region: 'frente-coxa',
    d: 'M 228 502 C 246 498 258 520 258 560 C 256 610 250 650 240 672 C 230 640 222 582 220 530 Z',
    anchor: [242, 570], fiber: 92,
  },
  {
    id: 'vasto-lateral', name: 'Lateral da coxa', technical: 'Vasto lateral e trato iliotibial', view: 'frente', region: 'frente-coxa',
    d: 'M 264 518 C 278 546 280 604 270 666 C 262 646 258 600 260 544 Z',
    anchor: [270, 590], fiber: 95,
  },
  {
    id: 'adutores', name: 'Parte interna da coxa', technical: 'Adutores', view: 'frente', region: 'frente-coxa',
    d: 'M 204 514 C 214 522 220 562 224 604 C 216 602 208 582 204 560 Z',
    anchor: [214, 556], fiber: 75,
  },
  // Frente · perna
  {
    id: 'tibial-anterior', name: 'Canela', technical: 'Tibial anterior', view: 'frente', region: 'frente-perna',
    d: 'M 236 700 C 248 722 250 782 244 842 C 238 830 234 770 232 722 Z',
    anchor: [242, 760], fiber: 92,
  },
  {
    id: 'fibulares', name: 'Lateral da perna', technical: 'Fibulares', view: 'frente', region: 'frente-perna',
    d: 'M 254 708 C 266 732 268 792 258 838 C 254 800 252 752 250 722 Z',
    anchor: [260, 770], fiber: 95,
  },

  // Costas · nuca e ombros
  {
    id: 'suboccipitais', name: 'Base do crânio', technical: 'Suboccipitais', view: 'costas', region: 'costas-nuca',
    d: 'M 202 116 C 214 112 226 116 230 124 C 224 130 212 132 202 130 Z',
    anchor: [220, 122], fiber: 20,
  },
  {
    id: 'trapezio-sup', name: 'Alto do ombro', technical: 'Trapézio superior', view: 'costas', region: 'costas-nuca',
    d: 'M 204 132 C 214 152 240 166 292 178 C 280 190 250 196 222 198 L 204 198 Z',
    anchor: [258, 180], fiber: 160,
  },
  {
    id: 'levantador', name: 'Lateral da nuca', technical: 'Levantador da escápula', view: 'costas', region: 'costas-nuca',
    d: 'M 222 134 C 232 150 242 168 248 188 L 240 192 C 232 174 222 156 214 140 Z',
    anchor: [234, 160], fiber: 60,
  },
  // Costas · parte alta
  {
    id: 'trapezio-medio', name: 'Entre as escápulas (alto)', technical: 'Trapézio médio', view: 'costas', region: 'costas-alta',
    d: 'M 204 200 L 250 200 C 262 206 266 218 262 232 C 244 234 222 236 204 238 Z',
    anchor: [236, 216], fiber: 5,
  },
  {
    id: 'romboides', name: 'Entre as escápulas', technical: 'Romboides', view: 'costas', region: 'costas-alta',
    d: 'M 206 242 L 240 238 C 238 256 234 274 228 292 L 206 296 Z',
    anchor: [220, 266], fiber: 150,
  },
  {
    id: 'infraespinal', name: 'Sobre a escápula', technical: 'Infraespinal', view: 'costas', region: 'costas-alta',
    d: 'M 248 226 C 268 224 284 234 284 250 C 278 270 262 286 246 292 C 242 270 244 246 248 226 Z',
    anchor: [264, 254], fiber: 165,
  },
  {
    id: 'deltoide-post', name: 'Trás do ombro', technical: 'Deltoide posterior', view: 'costas', region: 'costas-alta',
    d: 'M 290 182 C 310 188 320 206 320 228 C 316 248 308 260 300 266 C 292 240 286 220 278 200 Z',
    anchor: [304, 222], fiber: 80,
  },
  {
    id: 'latissimo', name: 'Lateral das costas', technical: 'Latíssimo do dorso', view: 'costas', region: 'costas-alta',
    d: 'M 230 298 C 252 292 274 270 284 254 C 280 302 272 350 262 390 C 246 380 226 362 212 342 L 212 322 Z',
    anchor: [260, 320], fiber: 130,
  },
  // Costas · braço
  {
    id: 'triceps', name: 'Trás do braço', technical: 'Tríceps braquial', view: 'costas', region: 'costas-braco',
    d: 'M 296 252 C 312 272 320 320 322 370 C 316 390 308 398 302 398 C 298 350 292 302 288 272 Z',
    anchor: [310, 326], fiber: 88,
  },
  {
    id: 'extensores-antebraco', name: 'Parte de fora do antebraço', technical: 'Extensores do punho e dedos', view: 'costas', region: 'costas-braco',
    d: 'M 306 410 C 320 430 334 470 338 520 C 334 530 328 536 324 538 C 318 500 310 460 302 430 Z',
    anchor: [324, 470], fiber: 80,
  },
  // Costas · lombar
  {
    id: 'eretores', name: 'Ao lado da coluna', technical: 'Eretores da espinha', view: 'costas', region: 'costas-lombar',
    d: 'M 204 300 L 222 300 C 226 360 226 420 222 470 L 204 470 Z',
    anchor: [214, 400], fiber: 90,
  },
  {
    id: 'quadrado-lombar', name: 'Lateral da lombar', technical: 'Quadrado lombar', view: 'costas', region: 'costas-lombar',
    d: 'M 228 386 C 242 390 254 402 258 420 C 252 440 242 452 230 456 C 228 432 228 410 228 386 Z',
    anchor: [242, 420], fiber: 100,
  },
  // Costas · glúteos
  {
    id: 'gluteo-medio', name: 'Lateral alta do quadril', technical: 'Glúteo médio', view: 'costas', region: 'costas-gluteo',
    d: 'M 230 452 C 252 442 274 450 280 470 C 270 480 250 482 232 478 Z',
    anchor: [262, 464], fiber: 110,
  },
  {
    id: 'gluteo-max', name: 'Glúteo', technical: 'Glúteo máximo', view: 'costas', region: 'costas-gluteo',
    d: 'M 204 482 C 230 478 266 484 280 504 C 282 532 270 556 246 566 C 226 568 210 560 204 548 Z',
    anchor: [252, 538], fiber: 135,
  },
  {
    id: 'piriforme', name: 'Fundo do glúteo', technical: 'Piriforme', view: 'costas', region: 'costas-gluteo',
    d: 'M 210 494 C 232 492 252 496 270 504 L 268 512 C 250 506 230 504 210 504 Z',
    anchor: [244, 502], fiber: 10,
  },
  // Costas · coxa
  {
    id: 'isquiotibiais', name: 'Trás da coxa', technical: 'Isquiotibiais', view: 'costas', region: 'costas-coxa',
    d: 'M 214 574 C 236 568 256 578 262 602 C 262 640 252 670 240 684 C 228 660 218 620 214 574 Z',
    anchor: [244, 620], fiber: 92,
  },
  // Costas · panturrilha e pé
  {
    id: 'gastrocnemio', name: 'Panturrilha', technical: 'Gastrocnêmio', view: 'costas', region: 'costas-panturrilha',
    d: 'M 222 692 C 244 688 262 702 266 732 C 264 760 254 780 242 790 C 228 780 220 760 218 732 Z',
    anchor: [246, 736], fiber: 92,
  },
  {
    id: 'soleo', name: 'Panturrilha baixa', technical: 'Sóleo', view: 'costas', region: 'costas-panturrilha',
    d: 'M 226 794 C 238 800 252 798 260 784 C 262 808 256 830 248 846 L 232 846 C 228 830 226 812 226 794 Z',
    anchor: [250, 818], fiber: 92,
  },
  {
    id: 'fascia-plantar', name: 'Sola do pé', technical: 'Fáscia plantar', view: 'costas', region: 'costas-panturrilha',
    d: 'M 224 866 C 236 862 252 866 256 880 C 252 896 236 898 224 890 Z',
    anchor: [248, 882], fiber: 0,
  },
];

export const MUSCLE_BY_ID: Record<string, Muscle> = Object.fromEntries(MUSCLES.map((m) => [m.id, m]));
export const REGION_BY_ID: Record<string, Region> = Object.fromEntries(REGIONS.map((r) => [r.id, r]));

export function musclesOf(regionId: string): Muscle[] {
  return MUSCLES.filter((m) => m.region === regionId);
}

/** Algarismos romanos para a numeração das pranchas. */
export function roman(n: number): string {
  const table: [number, string][] = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let out = '';
  for (const [v, s] of table) {
    while (n >= v) {
      out += s;
      n -= v;
    }
  }
  return out;
}
