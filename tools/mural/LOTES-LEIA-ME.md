# Como escrever um lote de aulas A1 (Learning with Poggie)

Cada lote tem 10 aulas, num arquivo `tools/mural/lotes/a1_NN_MM.json` (ex.: `a1_11_20.json`): uma lista de 10 objetos.
Referência obrigatória: as aulas A1 1–10 em `professor/mural/a1-data.js` (+ `a1.js`), o conteúdo-base da aula em
`professor/mural/data/A1.json` (campo `n` = número da aula) e as regras em `docs/PROMPT_MESTRE_LEARNING_WITH_POGGIE.md`.
Valide sempre: `python3 tools/mural/validate_a1.py tools/mural/lotes/a1_NN_MM.json` (deve imprimir OK).

## Formato de cada aula

```json
{
 "n": 5,
 "listen":  {"index": 2, "fact": "…", "distractor": "…", "question": "…?"},
 "change":  {"source": 1, "old": "palavra que está na fala", "new": "palavra trocada", "topic": "O que muda (PT)"},
 "grammar": {"quote": "trecho EXATO de uma fala do diálogo", "variant": "mesma ideia em outra forma (EN)",
             "gap": "Frase com ___ para completar", "right": "…", "wrong": "…", "rule": "explicação curta em PT",
             "before": "frase EN", "after": "mesma frase com UMA palavra trocada", "task": "enunciado PT do desafio 4 (Formular)",
             "sample": "resposta-modelo EN do desafio 4", "change": "instrução PT curta do desafio 2 (Transformar)"},
 "story": "leitura original em inglês, 90–130 palavras, 2 ou 3 parágrafos curtos, usa o vocabulário da aula",
 "words": "palavra = tradução · outra = tradução   (vocabulário de apoio da leitura, 2–4 itens)",
 "questions": [
   {"q": "Qual é a ideia principal? (PT)", "right": "…", "wrong": "…", "why": "feedback ligado ao texto (PT)"},
   {"q": "detalhe (PT)", "right": "…", "wrong": "…", "why": "…"},
   {"q": "interpretação/inferência (PT)", "right": "…", "wrong": "…", "why": "…"}],
 "mission": {"mission": "situação a resolver (PT)", "hint": "pista sem dar a resposta (PT)", "model": "resposta-modelo (EN)",
             "surprise": "pergunta/imprevisto de um personagem (EN)", "adapt": "instrução para adaptar (PT)",
             "reply": "resposta possível à surpresa (EN)", "live": "tarefa para a aula ao vivo (PT)"},
 "turn": {"index": 2, "offTopic": "frase em inglês que NÃO responde à fala", "why": "por que ela não serve (PT)"},
 "examples": {"palavra do vocabulário que não tinha frase": ["frase curta EN contendo a palavra", "tradução PT"]}
}
```

Como os campos são usados no player (`professor/mural/a1.js`):
- **listen**: a fala `index` do diálogo toca SEM transcrição; o aluno escolhe entre `fact` (certa) e `distractor` (errada plausível) respondendo `question`.
  O feedback mostra a tradução da fala. `fact`/`distractor` devem ser curtos e específicos (nome, lugar, objeto, número).
- **turn**: a fala `index` toca; a resposta certa é a fala seguinte (`index+1`); `offTopic` é a alternativa errada, plausível mas fora do assunto.
- **change**: toca a fala `source` e uma versão com `old` trocado por `new` (`old` precisa aparecer exatamente na fala). O aluno identifica `new`.
  Escolha um `old` que seja substantivo/adjetivo/número do tema; `new` não pode estar na fala.
- **grammar**: `quote` sai do diálogo; `variant` compara (como “I am Ben.” × “I’m Ben.”); `before`/`after` trocam uma palavra (desafio 3);
  `gap/right/wrong` é o desafio 1; `change`+`variant` o desafio 2; `task`+`sample` o desafio 4.
- **questions**: 1 ideia geral, 2 detalhe, 3 inferência. Alternativas plausíveis (nunca absurdas) e `why` ligado ao texto, não só “correto”.
- **mission**: o aluno escreve/grava, recebe a pista, tenta de novo, só então vê o `model`; depois responde ao imprevisto (`surprise`) e fecha com a tarefa `live`.
- **examples**: obrigatório para TODA palavra de `words` em `data/A1.json` cuja lista `ex` esteja `null` (o validador diz quais faltam).

## Qualidade
- Inglês americano natural, nível A1 (frases curtas; presente, can, there is/are, have to, passado simples só quando a aula for sobre isso). Português do Brasil.
- A leitura é original e exclusiva: personagem identificável, um problema/necessidade, uma consequência, o vocabulário e a gramática da aula, e ligação direta com a missão.
- Nada de histórias repetidas, troca mecânica de nomes, alternativas absurdas ou feedback “Correto/Errado”.
- Varie personagens, cenários e tipos de desafio entre as 10 aulas do lote; respeite o tema e o objetivo da aula (`title`, `grammar`, `goal` em `A1.json`).
- Aspas curvas (’ “ ”) são aceitas; mantenha o mesmo padrão das aulas 1–10.

## Lições aprendidas nos lotes 11–100 (leia antes de escrever)
- Revise cada `gap`: só a opção `right` pode gerar uma frase correta e natural; `wrong` precisa estar claramente errada (não duas opções boas).
- Evite exemplos forçados (“Please carry upstairs the small box.”). Prefira a ordem natural do inglês americano.
- “café” com acento é inglês válido; português não precisa de acento artificial: escreva naturalmente e não distorça textos para agradar ao validador.
- `listen.fact`/`distractor` podem ser em português (como as aulas 21–100) ou em inglês curto (como as aulas 11–20), mas sempre fiéis à fala tocada.
- Aulas de revisão (títulos com “Revisão”) devem retomar a gramática das aulas anteriores; varie as habilidades em cada missão.
- Aulas posteriores à 100 introduzem passado simples, futuro, comparações, conectores e pedidos mais longos: respeite o objetivo (`goal`/`grammar`) da aula e mantenha frases curtas e claras.

## Lotes do A2 (arquivo `tools/mural/lotes/a2_N_M.json`, onde N–M é o intervalo de aulas do A2)
- Mesmo formato e mesmos campos do A1; o conteúdo-base de cada aula está em `professor/mural/data/A2.json` (campo `n` = número da aula no A2).
- Leitura (`story`): 120 a 180 palavras, 3 parágrafos curtos, com personagem, problema e consequência; verbos no passado, futuro (going to/will), comparações e modais conforme o objetivo da aula.
- Inglês americano natural de nível A2: frases de até ~15 palavras, conectores simples (because, so, but, then, after that), sem estruturas de B1+.
- Missões com um pouco mais de autonomia (2 a 3 frases, pedir/explicar/negociar); `surprise` deve exigir adaptar a resposta com uma informação nova.
- `change.old` deve ser uma palavra de conteúdo da fala (substantivo, adjetivo, número, lugar), nunca parte de outra palavra (cuidado com “Brazil”/“Brazilian”).
- Para A1 301–350 valem as mesmas regras das aulas 1–300 (leitura de 90 a 130 palavras).

## Lotes do B1 (arquivo `tools/mural/lotes/b1_N_M.json`)
- Mesmo formato dos outros níveis; base em `professor/mural/data/B1.json`.
- Leitura (`story`): 150 a 230 palavras em 3 ou 4 parágrafos (separados por \n\n), com personagem, conflito/decisão e consequência; use as estruturas da aula (present perfect, condicionais, discurso indireto, voz passiva, modais de dedução etc.).
- Inglês americano natural de nível B1 (pode usar conectores como although, however, as long as, unless), sem registro C1.
- Missões com mais autonomia: 3 a 4 frases, dar opinião com justificativa, resolver um problema com mais de uma etapa; `surprise` deve forçar uma mudança de plano ou de ponto de vista.
- `gap`: só uma opção correta e natural; evite distratores absurdos, prefira confusões reais de aprendizes (tempo verbal, preposição, ordem).
- Diálogos-base podem ter pequenas falhas: não use frases suspeitas em `quote`, `fact` ou `change`.

## Lotes do B2 (arquivo `tools/mural/lotes/b2_N_M.json`)
- Mesmo formato; base em `professor/mural/data/B2.json`.
- Leitura (`story`): 180 a 260 palavras em 3 ou 4 parágrafos (separados por \n\n), com personagem, dilema/decisão e consequência; registro de B2 (conectores como nevertheless, as a result, in spite of; voz passiva, condicionais mistas, discurso indireto, estruturas de ênfase).
- Planeje a história em torno de pelo menos 4 palavras do vocabulário da aula; não as encaixe à força depois.
- Missões mais abertas: 4 a 5 frases, argumentar, comparar opções, negociar; o `surprise` deve introduzir um contra-argumento ou uma restrição nova.
- `gap` e demais itens como nos outros níveis: só uma opção correta, natural em inglês americano; evite termos britânicos (use fall, apartment, truck, cookie, etc.).

## Lotes do C1 (`tools/mural/lotes/c1_N_M.json`) e do C2 (`c2_N_M.json`)
- Mesmo formato; base em `professor/mural/data/C1.json` / `C2.json`.
- Leitura (`story`): C1 de 210 a 300 palavras; C2 de 230 a 330 palavras; 3 a 5 parágrafos (separados por \n\n), com personagem, dilema, decisão e consequência; registro avançado (inversão, subjuntivo, conectores formais, nuance, ironia, hedging), sem soar artificial.
- Planeje a história em torno de pelo menos 4 palavras do vocabulário da aula; não as encaixe à força depois.
- Missões abertas e exigentes: 4 a 6 frases, argumentar, ponderar, persuadir, resumir; o `surprise` traz contra-argumento, restrição ou mudança de registro.
- `gap`/`before`/`after` só com uma opção correta, natural em inglês americano; evite termos britânicos nos exercícios (fall, apartment, vacation, truck, cookie) e inglês com acento (café permitido) em campos em inglês.
