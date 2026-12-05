# Alívio · atlas de massagem

PWA em que a pessoa mostra onde dói num mapa do corpo e recebe massagens para os músculos escolhidos, para fazer em si mesma ou em outra pessoa.

## Como funciona

1. Silhueta do corpo (frente e costas) em SVG. A pessoa toca numa região.
2. A prancha dá zoom na região e numera os músculos com linhas-guia, como num atlas anatômico.
3. A pessoa marca os músculos que doem, ou usa "Selecionar todos" para marcar a região inteira, e pode somar várias regiões na bandeja.
4. A tela de massagens lista as técnicas "Em mim" e "Em outra pessoa", com passos, dose, cuidados e fonte, mais uma rotina guiada com timer.

## Conteúdo

- `src/data/anatomy.ts`: 37 músculos em 13 regiões, com o desenho de cada um.
- `src/data/techniques.ts`: 52 técnicas escritas com palavras próprias a partir das fontes de `src/data/sources.ts`.
- `src/data/safety.ts`: sinais de alerta e contraindicações.

As orientações não substituem a avaliação de um médico ou fisioterapeuta.

## Rodar

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # gera dist/ com service worker
npm run preview  # serve o build
```
