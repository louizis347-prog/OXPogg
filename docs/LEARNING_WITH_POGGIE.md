# Learning with Poggie

Nome novo das aulas-missão do Painel do Professor (`professor/data/v4`, 2.000 aulas A1–B2) dentro do Universo Autodidata. O antigo conceito de "aula ao vivo" com reserva (`aula-ao-vivo.html`, `data/live-schedule.json`, `backend/live.sql`) continua no repositório, mas saiu do Universo e dos menus.

## Páginas
- `learning-with-poggie.html`: catálogo (nível, unidade, busca). Abre a aula em **modo aluno**: `professor/aula4.html?n=N&aluno=1`.
- Modo aluno: `professor/js/gate.js` dispensa o código só para `aula4.html` com `aluno=1`; `professor/js/lwp.js` esconde roteiro, notas e ferramentas do professor (e a tecla T) e põe atalhos para o catálogo e o homework. O Painel do Professor (`professor/index.html`) continua protegido pelo código.
- `homework.html?n=N`: homework gerado no navegador a partir do JSON da aula. Seis tarefas (ouvir e repetir com áudio do navegador, traduzir de memória com conferência, molde, frases com palavras, escrita com checklist, fala com gravação local) mais revisão em 1, 3 e 7 dias. Sem `n`, mostra o histórico e gera o link do histórico.
- `tutor.html`: painel do tutor. Abre o link do aluno (`#r=`), guarda os alunos no navegador do tutor, mostra tabela por aluno, aceita retorno por escrito e gera um link de retorno (`homework.html?n=N#fb=`) que o aluno abre para ver o recado.

## Dados e privacidade
Sem servidor: tudo em `localStorage` (`lwp-hw-N`, `lwp-hw-list`, `lwp-student-name`, `lwp-tutor`). O relatório vai dentro do link (JSON comprimido em base64url, `js/lwp-share.js`). Só sai do aparelho quando a pessoa compartilha o link. Áudio gravado nunca é enviado. Limite: quem troca de aparelho começa do zero; para sincronizar entre aparelhos seria preciso banco de dados (Supabase).

## Limites conhecidos
- As aulas trazem a página "Missão ao vivo" (jogo de papéis com o professor no papel do balconista). Sem tutor, o aluno precisa fazer os dois papéis ou treinar sozinho.
- Conteúdo sem revisão de falantes nativos.
