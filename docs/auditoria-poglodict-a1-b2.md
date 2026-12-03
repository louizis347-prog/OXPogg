# Auditoria do PoggloDict · inglês A1–B2 (1.400 lições)

Gerado a partir de `poglodict/tools/a1/audit/` (scripts, listas e pacotes) e `poglodict/fontes/correcoes/` (correções aplicadas). Aplicação no app: `poglodict/english-fixes.js`, gerado por `poglodict/tools/a1/fixes.py`. Não houve revisão humana.

## 1. Antes
- **Formato desigual:** 250 lições (A1 141–350 e A2 1–80) não tinham mini-quiz e tinham só 4 palavras de vocabulário; as lições A1 211–350 e A2 1–70 tinham diálogos curtos (média 5,7 a 7,5 palavras por fala); B1 e B2 tinham diálogos densos (média 13 a 14, até 16,8 por fala).
- **Gramática repetida:** 80 lições repetiam estrutura-alvo sem ângulo novo; 22 lições estavam no nível CEFR errado (conteúdo B1 no A2, B2 no B1, C1 no B2); outras 35 candidatas foram confirmadas como repetição (22 foram mantidas por terem ângulo próprio).
- **Dicionário:** as lições B2 não entravam no dicionário, e muitas palavras comuns (A2–C1) não tinham verbete.

## 2. O que foi corrigido
- **Dicionário:** +3.947 verbetes novos (de 444 para 4.391 extras), escolhidos por frequência (lista wordfreq) entre palavras ausentes do dicionário; mais os termos de todas as lições A1–B2 (incluído o B2). Entradas: palavra, classe, significado em português, exemplo e tradução.
- **Gramática:** 137 lições tiveram a estrutura-alvo trocada por uma estrutura do mesmo nível ainda não ensinada, com reescrita completa da lição (leitura, diálogo, exercício, exemplos e quiz).
- **Formato:** todas as lições A1 141–350 e A2 1–80 ganharam mini-quiz de 4 itens e vocabulário de 8 a 10 itens, tirado do próprio texto.
- **Densidade:** as lições fora da faixa foram reescritas (primeira e segunda passada): A1 7–10 palavras por fala, A2 9–12, B1 10–13, B2 11–14, nenhuma fala acima de 20 palavras.

## 3. Depois (medido nos dados)
| Nível | Quiz | Palavras/lição | Palavras por fala (média, mín–máx) |
|---|---|---|---|
| A1 | 350/350 | 8,3 | 8,8 (6,0–12,0) |
| A2 | 350/350 | 8,8 | 11,0 (7,5–14,0) |
| B1 | 350/350 | 8,8 | 12,5 (10,4–14,0) |
| B2 | 350/350 | 8,5 | 12,5 (10,1–14,5) |

## 4. Limites conhecidos
- Nenhuma revisão humana de naturalidade, tradução, distratores do quiz e pronúncia; tudo foi conferido por script e leitura dos agentes.
- Ainda restam falas entre 21 e 22 palavras (A2 7, B1 1, B2 15) e lições abaixo ou acima da faixa estreita (checadas só pelo limite largo).
- A auditoria de gramática comparou títulos de estrutura (e, nas candidatas, o texto); pode haver repetição semântica que não foi detectada. Foram mantidas 22 lições marcadas como candidatas por terem ângulo próprio.
- Os 3.947 verbetes novos têm significado e exemplo escritos por agentes, sem revisão; alguns termos são raros, informais ou regionais.
- As lições sem foto licenciada (A1 181+, A2, B1, B2) usam ilustração do tema; a pronúncia animada existe só nas 50 primeiras.
