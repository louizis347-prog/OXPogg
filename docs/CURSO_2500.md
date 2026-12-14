# Curso de inglês unificado · 2.500 lições, A1 a C2 (especificação)

Decisão do dono do projeto: o **Learning with Poggie** passa a ser o curso inteiro. Todo o conteúdo é mantido. A organização vem do PoggloDict (numeração, níveis, arcos, esqueleto fixo de seções); o visual é o do Learning with Poggie (tela cheia, tema esmeralda/rosa/lilás). O **PoggloDict volta a ser só dicionário**.

## Inventário (medido)
| Nível | PoggloDict (lições) | Learning with Poggie (aulas-missão) |
|---|---|---|
| A1 | 350 | 500 |
| A2 | 350 | 500 |
| B1 | 350 | 500 |
| B2 | 350 | 500 |
| C1 | 350 | 0 |
| C2 | 350 | 0 |
| **Total** | **2.100** | **2.000** |

## Meta: 2.500 lições
Proposta de distribuição (a confirmar):
- **A1, A2, B1, B2: 450 lições cada** (1.800). Cada lição funde uma lição do PoggloDict (estudo) com uma ou duas aulas-missão afins (uso). São 850 peças por nível para 450 lições, então há fusão e otimização; nada é descartado sem registro.
- **C1 e C2: 350 cada** (700). Só existe conteúdo do PoggloDict; ficam como estão e ganham as seções novas gradualmente.
- Cada lição deve caber em 15 a 25 minutos, em tela cheia.

## Esqueleto da lição (ordem fixa)
Mantém as seções originais do PoggloDict e acrescenta as do Learning with Poggie, só como complemento:
1. Missão (capa e objetivo) — LWP
2. Palavras novas (8 a 10, com cartas) — PoggloDict
3. Leitura (6 frases) — PoggloDict
4. Diálogo (8 a 10 falas) — PoggloDict, enriquecido com a cena do LWP
5. Padrão/gramática — PoggloDict + padrão do LWP
6. Pronúncia — dica do PoggloDict + laboratório de sons do LWP
7. Prática (lacuna e mini-quiz) — PoggloDict
8. Perguntas e respostas — PoggloDict (qa-N.json)
9. Missão ao vivo (fala/role-play) — LWP
10. Escrita — LWP
11. Homework e revisão (D+1/3/7) — LWP

## Regras
- Respeitar o CEFR: cada lição pertence a um único nível e segue a ordem gramatical já definida no PoggloDict.
- Nenhum termo novo repete outro dentro do nível (regra atual do PoggloDict).
- Toda fusão é registrada num mapa (`data/curso2500/mapa.json`): lição nova → lição(ões) do PoggloDict + aula(s) do LWP de origem.
- Conteúdo não revisado por nativo continua sendo dito com franqueza.

## Etapas
1. Piloto: A1 lições 1 a 10 no esqueleto novo, em tela cheia (para aprovação).
2. Mapa de fusão do A1 (automático por vocabulário e foco gramatical, revisão manual).
3. Gerador em lote com agentes por nível, com validação (como `qa_check.py`).
4. Trilha única no catálogo do Learning with Poggie; PoggloDict vira dicionário (progresso e revisão migrados).
5. Dicionário ampliado: sinônimos, antônimos, famílias de palavras (checar licença da fonte).

## Notas do piloto (A1 1 a 10)
- Lições em `professor/data/c25/NNN.json`; player `professor/aula5.html?n=N&aluno=1` (progresso em `pgx-c-N`); gerador `tools/curso2500/build_pilot.py` (usa `dump_pd_a1.js`).
- Tela própria de Perguntas e Respostas (`professor/js/lwp_qa.js`): uma pergunta por tela.
- Uma ilustração por tela (regra em `lwp-skin.extra.css`).
- Nomes dos personagens do diálogo vêm do texto do PoggloDict e têm rosto (elenco.json ganhou Lia, Dan, Ivy).
- Homework das lições novas usa ids 5000+N (`homework.html?n=5003`) e ganhou a tarefa 'Perguntas e respostas' (7 tarefas). O tutor mostra o total correto.

### Revisão do piloto (densidade)
- Cada lição nova mantém **todas** as telas da aula do Learning with Poggie e acrescenta as do PoggloDict (palavras, leitura, diálogo, foco gramatical, pronúncia, prática, 9 perguntas e respostas): cerca de 57 slides contra 39 a 42 das aulas antigas.
- 12 etapas na ordem do PoggloDict: Missão, Palavras, Leitura, Conversa, Gramática, Pronúncia, Prática, Perguntas, Cultura, Interação, Escrita, Revisão.
- Corrigido: título em degradê sumia (barra verde vazia); botões do Learning with Poggie somem em tela cheia; conteúdo alto não é mais cortado em cima.

## Piloto v2 (fusão real)
- Um só elenco por lição: personagens do PoggloDict trocados pelos do Learning with Poggie (mesmo gênero; sem par, mantém o nome).
- Um só bloco de palavras (até 12, sem repetir); do Learning with Poggie ficam só: capa/revisão, 3 respostas, 1 molde, 1 som, 1 jogo, 1 quiz de leitura, cultura (3), missão ao vivo, escrita, encerramento.
- Nova etapa "Falando como um local" (3 situações por lição: falas naturais + expressões/gírias), dados em `tools/curso2500/local_a1.py`. Vale para os outros idiomas.
- ~38 slides por lição. Tela cheia: `--lwz` em `lwp.js` escala o conteúdo (1x–1.7x) e reduz sozinho se a tela não couber.
- Sem revisão de falante nativo.
