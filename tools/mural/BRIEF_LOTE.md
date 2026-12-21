# Instruções para escrever um lote de 10 aulas (Learning with Poggie)

Você recebe: NÍVEL (A1 ou A2), intervalo de aulas (N a M) e o arquivo de saída. Trabalhe no repositório /home/user/OXPogg.
NÃO faça commit e NÃO mexa em outros arquivos além do arquivo do lote.

1. Leia: tools/mural/LOTES-LEIA-ME.md (formato, regras, lições aprendidas e a seção do A2), docs/PROMPT_MESTRE_LEARNING_WITH_POGGIE.md (seções 2 a 5 e 7),
   professor/mural/a1-data.js (referência de estilo — veja pelo menos 6 aulas de faixas diferentes) e professor/mural/a1-panels.js (como cada campo é usado).
   Se o nível for A2, veja também 3 lotes já prontos de A2 se existirem em tools/mural/lotes/a2_*.json.
2. Para cada aula n do seu intervalo, leia a entrada n de professor/mural/data/<NÍVEL>.json (title, goal, grammar, words, dialogue, reading, examples) com python/json.
   O diálogo e o vocabulário dessa aula são a base: listen/turn/change/grammar.quote saem das falas reais do diálogo; a leitura (story) é uma história NOVA e original
   com o vocabulário da aula (não copie o texto de `reading`). Nomes próprios com acento na história são permitidos.
   Cuidado com erros no diálogo-base: se uma frase do diálogo tiver um erro de inglês, NÃO a use em `quote`, `fact` nem `change`.
3. Escreva o arquivo do lote com a ferramenta Write (lista de 10 objetos, n = N…M; não gere por script que fabrique o texto).
4. Valide: `python3 tools/mural/validate_a1.py <arquivo>` (o nível sai do nome do arquivo: a1_… ou a2_…). Corrija até imprimir OK.
5. Releia como professor: inglês americano natural e no nível, traduções e português corretos, alternativas plausíveis, feedback explicativo,
   histórias diferentes entre si e das aulas anteriores (personagens, cenários, desafios), missão ligada à leitura/diálogo/gramática,
   `gap` com UMA só opção correta e natural (em inglês americano), `change.old` sendo palavra inteira na fala.
6. Responda com um relatório curto (até 8 linhas): validação OK ou não e dúvidas/limitações.
