/** Sinais de alerta: não massageie e procure atendimento. */
export const RED_FLAGS: string[] = [
  'Dor que começou depois de queda, pancada ou acidente.',
  'Perna ou panturrilha inchada, quente, vermelha e dolorida (pode ser trombose).',
  'Dormência, formigamento ou fraqueza que se espalha pelo braço ou pela perna.',
  'Dor no peito, falta de ar ou dor que vai para o braço ou a mandíbula.',
  'Febre, sinais de infecção ou mal-estar geral junto com a dor.',
  'Dor que piora à noite ou em repouso, ou vem com perda de peso sem explicação.',
  'Dor lombar com perda de controle da urina ou das fezes, ou dormência na região genital.',
  'Dor de cabeça súbita e muito forte, diferente de qualquer outra.',
];

/** Situações em que é preciso conversar com um profissional antes. */
export const ASK_FIRST: string[] = [
  'Gravidez.',
  'Osteoporose ou outra doença dos ossos.',
  'Uso de anticoagulantes ou tendência a hematomas.',
  'Câncer em tratamento, problemas cardíacos ou renais.',
  'Cirurgia ou fratura recente.',
];

/** Onde nunca massagear. */
export const NEVER_ON: string[] = [
  'Feridas, queimaduras, hematomas, irritações ou micoses na pele.',
  'Varizes salientes.',
  'Regiões inchadas ou com inflamação aguda.',
];

export const PRESSURE_RULE =
  'Use uma pressão que permita respirar devagar e relaxar. Desconforto suportável é normal; dor aguda, não.';
