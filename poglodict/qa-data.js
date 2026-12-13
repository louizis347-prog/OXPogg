// Perguntas e respostas por lição (piloto). Chave: nível-índice da lição (0-0 = A1, lição 1).
// qaItem(pergunta, tradução, [palavras da lição em foco], [[resposta, tradução, estilo], ...])
const qaItem=(q,pt,focus,a)=>({q,pt,focus,a:a.map(([t,p,tag])=>({t,pt:p,tag}))});
const lessonQA={
  '0-0':{title:'Perguntas sobre você e sua turma',items:[
    qaItem('What is your name?','Qual é o seu nome?',['name'],[
      ['Ben.','Ben.','Curta'],
      ['My name is Ben.','Meu nome é Ben.','Completa'],
      ['I am Ben.','Eu sou o Ben.','Natural'],
      ['My name is Ana. Nice to meet you.','Meu nome é Ana. Prazer em conhecer você.','Educada'],
      ['My name is Ben, and this is my friend.','Meu nome é Ben, e este é meu amigo.','Com detalhe']]),
    qaItem('Are you a student?','Você é estudante?',['student'],[
      ['Yes, I am.','Sim, sou.','Curta'],
      ['Yes, I am a student.','Sim, sou estudante.','Completa'],
      ['Yes, I am a new student.','Sim, sou um aluno novo.','Com detalhe'],
      ['No, I am not a student.','Não, não sou estudante.','Negativa'],
      ['No, I am not. I am a teacher.','Não, não sou. Sou professor.','Com detalhe']]),
    qaItem('Hello! This is my friend Ana.','Olá! Esta é minha amiga Ana. (O que você responde?)',['Nice to meet you.','This is…'],[
      ['Nice to meet you.','Prazer em conhecer você.','Curta'],
      ['Nice to meet you, Ana.','Prazer em conhecer você, Ana.','Com nome'],
      ['Hello, Ana. Nice to meet you.','Olá, Ana. Prazer em conhecer você.','Educada'],
      ['Hi, I am Ben. Nice to meet you.','Oi, eu sou o Ben. Prazer em conhecer você.','Com apresentação'],
      ['Nice to meet you too.','Prazer em conhecer você também.','Resposta ao prazer']]),
    qaItem('Who is this?','Quem é esta pessoa?',['This is…','mother','father','friend from school'],[
      ['This is my mother.','Esta é minha mãe.','Completa'],
      ['This is my father.','Este é meu pai.','Completa'],
      ['This is my friend.','Esta é minha amiga.','Completa'],
      ['This is Ana, my friend from school.','Esta é a Ana, minha amiga da escola.','Com detalhe'],
      ['This is my new friend.','Esta é minha nova amiga.','Com detalhe']]),
    qaItem('Is your mother here?','Sua mãe está aqui?',['mother'],[
      ['Yes, she is.','Sim, está.','Curta'],
      ['Yes, my mother is here.','Sim, minha mãe está aqui.','Completa'],
      ['No, she is not here.','Não, ela não está aqui.','Negativa'],
      ['No, she is not. My father is here.','Não, ela não está. Meu pai está aqui.','Com detalhe'],
      ['Yes, she is here with my father.','Sim, ela está aqui com meu pai.','Com detalhe']]),
    qaItem('Are you new in this class?','Você é novo nesta turma?',['new','class'],[
      ['Yes, I am.','Sim, sou.','Curta'],
      ['Yes, I am new here.','Sim, sou novo aqui.','Natural'],
      ['Yes, I am new in this class.','Sim, sou novo nesta turma.','Completa'],
      ['No, I am not new.','Não, não sou novo.','Negativa'],
      ['No, I am not. Ana is new.','Não, não sou. A Ana é nova.','Com detalhe']]),
    qaItem('Who is your friend from school?','Quem é seu amigo ou sua amiga da escola?',['friend from school'],[
      ['Ana.','Ana.','Curta'],
      ['Ana is my friend from school.','A Ana é minha amiga da escola.','Completa'],
      ['My friend from school is Ben.','Meu amigo da escola é o Ben.','Completa'],
      ['Ana is my friend from school, and she is new.','A Ana é minha amiga da escola, e ela é nova.','Com detalhe'],
      ['Ana and Ben are my friends from school.','Ana e Ben são meus amigos da escola.','Com detalhe']]),
    qaItem('Is your father a student?','Seu pai é estudante?',['father','student'],[
      ['No, he is not.','Não, ele não é.','Curta'],
      ['No, my father is not a student.','Não, meu pai não é estudante.','Completa'],
      ['No, he is a teacher.','Não, ele é professor.','Com detalhe'],
      ['No, he is not. I am the student.','Não, ele não é. Eu sou o estudante.','Com detalhe'],
      ['No, he is not a student. He is my father.','Não, ele não é estudante. Ele é meu pai.','Divertida']]),
    qaItem('How are you today?','Como você está hoje?',['We are all happy today.'],[
      ['I am fine, thank you.','Estou bem, obrigado.','Educada'],
      ['I am happy.','Estou feliz.','Curta'],
      ['I am happy today.','Estou feliz hoje.','Completa'],
      ['We are all happy today.','Estamos todos felizes hoje.','No plural'],
      ['I am not happy today.','Não estou feliz hoje.','Negativa']])
  ]},
  '0-1':{title:'Perguntas sobre a mochila e a família',items:[
    qaItem('What is in your backpack?','O que tem na sua mochila?',['backpack','notebook','pencil','ruler'],[
      ['My notebook.','Meu caderno.','Curta'],
      ['My notebook is in my backpack.','Meu caderno está na minha mochila.','Completa'],
      ['My pencil and my ruler are in my backpack.','Meu lápis e minha régua estão na minha mochila.','Com detalhe'],
      ['My notebook and my pencil are in my backpack.','Meu caderno e meu lápis estão na minha mochila.','Com detalhe'],
      ['A notebook, a pencil and a ruler.','Um caderno, um lápis e uma régua.','Lista']]),
    qaItem('Is this your pencil?','Este é o seu lápis?',['pencil'],[
      ['Yes, it is.','Sim, é.','Curta'],
      ['Yes, it is my pencil.','Sim, é o meu lápis.','Completa'],
      ['Yes, it is. Thank you!','Sim, é. Obrigado!','Educada'],
      ['No, it is not my pencil.','Não, não é o meu lápis.','Negativa'],
      ['No, it is not. My pencil is in my bag.','Não, não é. Meu lápis está na minha bolsa.','Com detalhe']]),
    qaItem('Where is your notebook?','Onde está o seu caderno?',['notebook','backpack','bag'],[
      ['In my backpack.','Na minha mochila.','Curta'],
      ['My notebook is in my backpack.','Meu caderno está na minha mochila.','Completa'],
      ['It is in my bag.','Está na minha bolsa.','Natural'],
      ['It is on the desk.','Está na mesa.','Outro lugar'],
      ['It is in my backpack with my pencil.','Está na minha mochila com o meu lápis.','Com detalhe']]),
    qaItem('What do you pack for class?','O que você coloca na mochila para a aula?',['pack my bag','backpack'],[
      ['My notebook.','Meu caderno.','Curta'],
      ['I pack my notebook.','Eu levo meu caderno.','Completa'],
      ['I pack my notebook and my pencil.','Eu levo meu caderno e meu lápis.','Com detalhe'],
      ['I pack my ruler and my pencil.','Eu levo minha régua e meu lápis.','Com detalhe'],
      ['I pack my notebook, my pencil and my ruler.','Eu levo meu caderno, meu lápis e minha régua.','Lista']]),
    qaItem('Who is this?','Quem é esta?',['sister'],[
      ['My sister.','Minha irmã.','Curta'],
      ['This is my sister.','Esta é minha irmã.','Completa'],
      ['She is my sister.','Ela é minha irmã.','Natural'],
      ['This is my sister, Mia.','Esta é minha irmã, a Mia.','Com nome'],
      ['She is my sister and my friend.','Ela é minha irmã e minha amiga.','Com detalhe']]),
    qaItem('Is he your brother?','Ele é seu irmão?',['brother'],[
      ['Yes, he is.','Sim, é.','Curta'],
      ['Yes, he is my brother.','Sim, ele é meu irmão.','Completa'],
      ['Yes, he is. My brother is in my class.','Sim, é. Meu irmão está na minha turma.','Com detalhe'],
      ['No, he is not my brother.','Não, ele não é meu irmão.','Negativa'],
      ['No, he is not. He is my friend.','Não, ele não é. Ele é meu amigo.','Com detalhe']]),
    qaItem('Is your ruler in your backpack?','Sua régua está na sua mochila?',['ruler','backpack'],[
      ['Yes, it is.','Sim, está.','Curta'],
      ['Yes, my ruler is in my backpack.','Sim, minha régua está na minha mochila.','Completa'],
      ['Yes, it is in my backpack with my notebook.','Sim, está na minha mochila com o meu caderno.','Com detalhe'],
      ['No, it is not. It is on the desk.','Não, não está. Está na mesa.','Com detalhe'],
      ['No, my ruler is in my bag.','Não, minha régua está na minha bolsa.','Outro lugar']]),
    qaItem('Excuse me, is this your notebook?','Com licença, este é o seu caderno?',['Excuse me.','Is this your…?','notebook'],[
      ['Yes, it is. Thank you!','Sim, é. Obrigado!','Educada'],
      ['Yes, it is my notebook. Thank you.','Sim, é o meu caderno. Obrigado.','Completa'],
      ['Yes, thank you. It is my notebook.','Sim, obrigado. É o meu caderno.','Educada'],
      ['No, it is not. My notebook is in my bag.','Não, não é. Meu caderno está na minha bolsa.','Com detalhe'],
      ['No, it is not my notebook. Excuse me, Tom, is this your notebook?','Não, não é o meu caderno. Com licença, Tom, este é o seu caderno?','Passa a pergunta']]),
    qaItem('Is your sister a student?','Sua irmã é estudante?',['sister','student'],[
      ['Yes, she is.','Sim, é.','Curta'],
      ['Yes, my sister is a student.','Sim, minha irmã é estudante.','Completa'],
      ['Yes, she is a student in my class.','Sim, ela é estudante na minha turma.','Com detalhe'],
      ['No, she is not a student.','Não, ela não é estudante.','Negativa'],
      ['No, my sister is not a student.','Não, minha irmã não é estudante.','Negativa']])
  ]}
};
