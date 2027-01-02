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


## Correções do texto-base (diálogos e exemplos)
- O texto-base de cada aula (`data/{NÍVEL}.json`) foi revisado aula por aula. As correções ficam em `tools/mural/fixes/{NÍVEL}_{de}_{até}.json`
  (`n`, `where` d = diálogo / w = exemplo de palavra, `i` = índice, `en`/`pt` novos e o motivo).
- `python3 tools/mural/apply_fixes.py --check` confere; sem `--check` aplica (idempotente: reaplicar não muda nada).
  Se regenerar os dados com `extract.js`, rode `apply_fixes.py` de novo.
- Correções são no lugar: não mudam o número de falas nem de palavras, por isso os índices dos exercícios continuam valendo.
- Depois de aplicar, rode `validate_a1.py` nos lotes: ele avisa se um exercício cita uma fala que mudou.

## Progresso e homework
- `js/lwp-share.js`: id numérico da aula do mural = `10000 + nível*1000 + aula` (A1 aula 12 = 10012). Progresso em `localStorage['lwp-prog']` (`"A1-12": {s: passo mais alto 0–6, done: data}`); homework em `lwp-hw-{id}`.
- `js/lwp-hw.js` monta as tarefas do homework a partir da própria aula (diálogo, frases de exemplo, gramática, história, missão).
  `node tools/mural/audit_homework.js` confere as 2.100 aulas (cada peça do homework tem de vir da aula); `tools/mural/test_hw.js` testa mural → homework → catálogo no navegador.
