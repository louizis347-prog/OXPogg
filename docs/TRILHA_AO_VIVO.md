# Trilha da aula ao vivo no PoggloDict (arquivada)

Decisão (dez/2026): **cada nível do PoggloDict tem 350 lições.** A tentativa de alinhar o PoggloDict à ordem das aulas ao vivo do Painel acrescentou 500 lições ao A1 inglês (351–850), mas isso deixou o A1 desproporcional (A2 com 350, B1 com 220). Essas lições **não foram apagadas**: estão guardadas, fora do curso publicado, em `professor/extras_nao_publicadas/poglodict_a1_351_850/NNN.json` (formato igual ao de `poglodict/fontes/a1-181-350/`). O app mostra de novo “Lição N de 350” no inglês A1.

- Reaproveitar: copie os JSON desejados para `poglodict/fontes/a1-181-350/`, rode `python3 tools/poglodict_build_a1.py` e, se mexer no número de lições, o app passa a mostrar `lessonCount()` maior só no inglês A1 (veja `english-a1-plan.js`).
- Os blocos 351–360 (bloco “Conhecendo pessoas”) também ficaram no arquivo.
- Painel: as ligações aula ao vivo → PoggloDict (`professor/data/pd_links.json`) voltaram às 10 aulas do piloto; ligações que apontavam para lições 351+ foram descartadas.
