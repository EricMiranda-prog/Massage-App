# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

PWA: React + TypeScript + Vite, instalável no celular. Sem backend na v1. Dados no próprio aparelho (localStorage).

## Users

Leigos (não profissionais) com dor ou tensão muscular, em três cenas igualmente importantes:
- em casa, com dor no momento, celular na mão, querendo alívio agora;
- numa pausa no trabalho, com poucos minutos;
- depois de exercício, em recuperação muscular.

Atendem dois jobs: **automassagem** (massagear o próprio corpo, às vezes com bolinha, rolo ou parede) e **massagear outra pessoa** (parceiro, familiar).

## Product Purpose

A pessoa aponta onde dói e recebe massagens específicas para aqueles músculos. Fluxo: silhueta do corpo (frente/costas) → escolhe uma região → zoom revela os músculos da região → seleciona os doloridos (ou "Selecionar todos" da região) → pode somar músculos de várias regiões numa bandeja → vê as massagens, com passo a passo e timer guiado.

Sucesso: em menos de um minuto a pessoa sai de "dói aqui" para uma técnica que consegue executar, com segurança.

## Positioning

O mapa muscular é a entrada: a pessoa não precisa saber o nome do músculo para chegar à técnica certa. Cada técnica vem de base curada a partir de fontes públicas (livros, artigos, materiais de referência), com a fonte citada na própria técnica.

## Operating Context

- Uso no celular, muitas vezes com uma mão ocupada ou o celular apoiado enquanto segue a rotina.
- Rotina guiada por timer: a tela precisa ser legível à distância de um braço.
- Para cada músculo aparecem técnicas dos dois tipos juntas (em mim / em outra pessoa), separadas por rótulo.

## Capabilities and Constraints

- ~40–50 músculos principais e massageáveis (sem músculos profundos). Nome popular em destaque, nome técnico secundário.
- Silhueta em SVG 2D, frente e costas, regiões clicáveis, zoom animado.
- "Selecionar todos" abrange a região em foco.
- Instruções: passos curtos, duração, intensidade, timer guiado, contraindicações por técnica, fonte por técnica.
- Segurança: aviso na primeira abertura ("não substitui avaliação profissional"), sinais de alerta (procurar um médico).
- Favoritos e últimas seleções salvos no aparelho, sem login.
- Idioma: pt-BR (textos organizados para tradução futura).
- Fora da v1: IA (a arquitetura deve permitir plugar uma rotina personalizada via função serverless depois), contas, outros idiomas, vídeos.
- Nome do produto: **indefinido**. Usar um nome provisório que seja fácil de trocar.

## Evidence on Hand

Nenhum conteúdo, ilustração ou marca existente. As técnicas serão escritas com palavras próprias a partir de fontes públicas e citadas. Não inventar depoimentos, números de usuários, endossos clínicos ou certificações.

## Product Principles

1. Da dor à técnica sem precisar saber anatomia.
2. Segurança antes de alívio: contraindicação e sinal de alerta nunca ficam escondidos.
3. Transparência: toda técnica mostra de onde veio.
4. Executável de verdade: instruções que alguém leigo consegue seguir com o celular apoiado.

## Accessibility & Inclusion

WCAG 2.1 AA.
