# Mural de aula · Learning with Poggie

Abre qualquer aula (A1–C2 × 1–350): `professor/mural/index.html?l=A1&n=1`

- **Conteúdo**: `data/{A1..C2}.json` (6 × 350 aulas), gerado do PoggloDict por `tools/mural/extract.js`.
  Para regenerar: servir a raiz do repositório (`python3 -m http.server 8765`) e rodar `node tools/mural/extract.js http://localhost:8765`.
- **Imagens**: em branco. Cada aula procura `img/{NÍVEL}-{NNN}/{espaço}.webp` (ex.: `img/A1-001/vocab-1.webp`).
  Enquanto o arquivo não existe, o espaço aparece listrado com o nome. Quando o arquivo é colocado na pasta, a imagem aparece sozinha.
- **Espaços por aula (22)**:
  - Palavras: `vocab-1` … `vocab-4` (cartões) e `vocab-5` … `vocab-9` (página “Ver mais”)
  - Diálogo: `cena` (foto principal) e `cena-1` … `cena-4` (página “Ver mais”)
  - Gramática: `gramatica`
  - Leitura: `leitura-1` … `leitura-4` (`leitura-1` e `leitura-2` também aparecem no resumo do mural)
  - Sua vez: `sua-vez-falar`, `sua-vez-escrever`, `sua-vez-ouvir`
- `img/pog.png` é o Poggie (cabeçalho e feedback).
