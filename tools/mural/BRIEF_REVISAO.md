# Revisão dos diálogos e exemplos do mural (Learning with Poggie)

Você revisa o texto-base das aulas: o diálogo (`d0`, `d1`, …) e a frase de exemplo de cada palavra (`w0`, `w1`, …), em inglês americano, com a tradução em português.
Veja o intervalo pedido com: `python3 tools/mural/show_lessons.py NÍVEL DE ATÉ`.

## O que corrigir (erros de verdade)
- Erro de gramática, ortografia ou uso em inglês (ex.: "these candy", "Poor boy" sem artigo, concordância, preposição errada).
- Frase sem sentido, contraditória ou que não responde à fala anterior; fala que quebra a lógica da cena.
- Pessoa com gênero, nome ou número que muda sem motivo entre as falas ("he" vira "she" para o mesmo personagem).
- Tradução em português errada, truncada, com palavra trocada, com gênero errado ou que não corresponde ao inglês.
- Britanismo num curso de inglês americano (flat, holiday = férias, queue, biscuit = cookie, autumn, trousers, mum, lorry…), **exceto** quando o tema da aula for justamente variantes do inglês.
- Inglês com acento indevido ou símbolo quebrado.

## O que NÃO mudar
- Estilo, preferência pessoal, frase correta que você escreveria diferente.
- O tema e a gramática da aula: a fala corrigida continua usando a estrutura e as palavras da aula (veja título, gramática e lista de palavras).
- Não acrescente nem remova falas: os índices `d0…` precisam continuar os mesmos. Corrija no lugar.
- Mantenha o tamanho e o registro parecidos, e o mesmo estilo de aspas/apóstrofos do texto original (’).
- Se o erro for tão grande que só uma reescrita completa resolve, corrija o mínimo e coloque a aula em `flags` com o motivo.

## Saída
Escreva com a ferramenta Write o arquivo indicado (`tools/mural/fixes/NÍVEL_DE_ATÉ.json`), um JSON assim:

```json
{"fixes": [
  {"n": 12, "where": "d", "i": 3, "en": "texto corrigido em inglês", "pt": "texto corrigido em português", "why": "motivo curto em português"},
  {"n": 12, "where": "w", "i": 2, "pt": "só a tradução corrigida do exemplo", "why": "…"}
 ],
 "flags": [{"n": 40, "why": "…"}]}
```
- `where`: `d` = diálogo, `w` = exemplo de palavra. `i` = índice.
- Inclua só os campos que mudam (`en`, `pt` ou os dois). Se nada precisar mudar, escreva `{"fixes": [], "flags": []}`.
- Leia TODAS as aulas do intervalo, falas e exemplos, uma a uma, com atenção. Não pule.
- Ao final, rode `python3 tools/mural/apply_fixes.py --check tools/mural/fixes/NÍVEL_DE_ATÉ.json` e corrija qualquer aviso.
- Responda em português, em poucas linhas: quantas correções, 2 ou 3 exemplos típicos e dúvidas. Não faça commit.

## Rigor (importante)
Em revisões anteriores os agentes deixaram passar muita coisa. Seja criterioso, aula por aula:
1. Leia cada par pergunta/resposta do diálogo e confirme que a resposta responde à pergunta (sim/não, escolha, hora, lugar, quantidade).
2. Confirme que os exemplos das palavras não contradizem o diálogo (horários, números, pessoas, lugares) e que usam mesmo a palavra-alvo.
3. Confira a tradução frase a frase: sentido, gênero e número, falsos amigos, palavra omitida ou acrescentada, português natural do Brasil (ex.: "proprietário", não "senhorio").
4. Gramática em inglês padrão americano: artigos, plurais ("these candy" → "this candy"), preposições, tempos.
5. Uma aula com 0 problemas é possível, mas em média há vários por bloco de 50 aulas. Se você não achou nenhum, releia com mais atenção.
