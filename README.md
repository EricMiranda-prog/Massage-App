# Alívio · massagem guiada

PWA em que a pessoa mostra onde dói num corpo 3D e recebe massagens para os músculos escolhidos, para fazer em si mesma ou em outra pessoa.

## Como funciona

1. Corpo 3D com a musculatura real. Arraste para girar, use pinça ou roda do mouse para aproximar, ou os atalhos Frente/Costas.
2. Toque numa região (no corpo ou nos botões de região). A câmera voa até ela, o resto do corpo fica translúcido (raio-x) e os músculos da região aparecem numerados.
3. Marque os músculos que doem, no corpo ou na lista, ou use "Selecionar todos". Músculo marcado "esquenta": vai do frio ao vermelho. Dá para somar várias regiões na bandeja.
4. A tela de massagens lista as técnicas "Em mim" e "Em outra pessoa", com passos, dose, cuidados e fonte, e uma rotina guiada com timer.

## Conteúdo

- `src/data/anatomy.ts`: 37 músculos em 13 regiões.
- `src/data/techniques.ts`: 52 técnicas escritas com palavras próprias a partir das fontes de `src/data/sources.ts`.
- `src/data/safety.ts`: sinais de alerta e contraindicações.
- `src/three/bodyScene.ts`: cena three.js (câmera, raio-x, seleção por toque, calor).

As orientações não substituem a avaliação de um médico ou fisioterapeuta.

## Modelo 3D e licença

`public/models/corpo.glb` (2,4 MB, comprimido com meshopt) deriva do sistema muscular do
[Z-Anatomy](https://github.com/LluisV/Z-Anatomy) (CC BY-SA 4.0), que se baseia no
[BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/) © The Database Center for Life Science (CC BY-SA 2.1 Japão).
O arquivo adaptado é distribuído sob CC BY-SA 4.0 (detalhes em `public/models/LICENCA.txt`); os créditos também aparecem na tela de Segurança do app.

Para gerar de novo: converta `Resources/Models/FBX/MuscularSystem100.fbx` do Z-Anatomy para GLB
(`assimp export MuscularSystem100.fbx muscles.glb -fglb2`) e rode `scripts/build-model.mjs` na mesma pasta
(precisa de `@gltf-transform/core`, `@gltf-transform/functions`, `@gltf-transform/extensions` e `meshoptimizer`).

## Rodar

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # gera dist/ com service worker (o modelo fica salvo para uso offline)
npm run preview  # serve o build
```
