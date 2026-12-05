import json,sys
sys.path.insert(0,'.')
from draft_4 import W
from draft_4_phr import P
fix={
"go viral":("I hope our new ad will go viral this week.","Espero que nosso novo anúncio viralize esta semana."),
"sign up for":("You can sign up for the newsletter on our website.","Você pode se cadastrar na newsletter no nosso site."),
"pop up":("Ads tend to pop up whenever I open that site.","Anúncios costumam aparecer sempre que abro aquele site."),
"freeze up":("My laptop tends to freeze up when too many tabs are open.","Meu laptop costuma travar quando há abas demais abertas."),
"lose touch":("I don't want to lose touch with my old friends.","Não quero perder contato com meus velhos amigos."),
"drop a line":("Please drop a line when you get home.","Mande um recado quando chegar em casa."),
"get the message":("I hope the customers get the message about the new policy.","Espero que os clientes entendam o recado sobre a nova política."),
"make headlines":("The strike could make headlines across the country.","A greve pode virar manchete em todo o país."),
"go offline":("The site will go offline for repairs on Sunday.","O site ficará fora do ar para reparos no domingo."),
"run out of battery":("My phone might run out of battery before we arrive.","Meu celular pode ficar sem bateria antes de chegarmos."),
"hang up":("Don't hang up, I need to tell you something important.","Não desligue, preciso te contar uma coisa importante."),
"call back":("Could you call back later, please?","Você poderia ligar de volta mais tarde, por favor?"),
"leave a voicemail":("If she doesn't answer, leave a voicemail with your number.","Se ela não atender, deixe uma mensagem de voz com seu número."),
"get the wrong end of the stick":("Don't get the wrong end of the stick and panic.","Não entenda errado e entre em pânico."),
"beat around the bush":("He tends to beat around the bush when the news is bad.","Ele costuma enrolar quando a notícia é ruim."),
"fill in":("Can you fill in the new manager on the plan?","Pode atualizar o novo gerente sobre o plano?"),
"bring up":("I don't want to bring up that topic at dinner.","Não quero puxar esse assunto no jantar."),
"point out":("Let me point out one problem with this idea.","Deixe-me apontar um problema com essa ideia."),
"come across":("I don't want to come across as arrogant.","Não quero parecer arrogante."),
"put across":("It's hard to put across a complex idea in one tweet.","É difícil transmitir uma ideia complexa em um único tuíte."),
"leak information":("Employees must never leak information to competitors.","Os funcionários nunca devem vazar informações para concorrentes."),
"tip off":("Someone had to tip off the police about the plan.","Alguém precisou avisar a polícia sobre o plano."),
"copy someone in":("Remember to copy someone in from the legal team.","Lembre-se de incluir alguém da equipe jurídica em cópia."),
"go back and forth":("We don't want to go back and forth on this for weeks.","Não queremos ficar trocando mensagens sobre isso por semanas."),
"drop the ball":("We can't afford to drop the ball on this launch.","Não podemos falhar neste lançamento."),
"go to press":("The magazine will go to press on Thursday night.","A revista vai para a gráfica na quinta à noite."),
}
drop={"firewall","social media","search engine","artificial intelligence","strong password","log in","log out","click on"}
out=[list(w) for w in W]
for p in P:
    if p[0] in drop: continue
    ex,pt=fix.get(p[0],(p[1],p[3]))
    out.append([p[0],"phrase",p[2],ex,pt])
bad=[];seen=set()
for e in out:
    if len(e)!=5 or not all(isinstance(x,str) and x for x in e) or e[0] in seen or e[0] not in e[3].lower(): bad.append(e[0])
    seen.add(e[0])
print(len(out),sum(e[1]=="phrase" for e in out),bad)
json.dump(out,open('out_4.json','w'),ensure_ascii=False,indent=0)
json.load(open('out_4.json'))
