"""Piloto do curso unificado: junta lições do PoggloDict (A1 1..10) com aulas do Learning with Poggie.
Saída: professor/data/c25/NNN.json (formato do player do Learning with Poggie, estrutura do PoggloDict).
Uso: node tools/curso2500/dump_pd_a1.js 10 /tmp/pd_a1.json && python3 tools/curso2500/build_pilot.py"""
import json, re, copy, pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent.parent
PD = json.load(open('/tmp/pd_a1.json'))
QA = json.load(open(R / 'poglodict/qa/qa-0.json'))
KNOWN = {e['name'] for e in json.load(open(R / 'professor/data/elenco.json'))}
# lição nova -> aula do LWP de origem (escolha por tema e estrutura gramatical; revisada à mão)
import sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from local_a1 import LOCAL
MAP = {1: 3, 2: 118, 3: 1, 4: 33, 5: 2, 6: 52, 7: 40, 8: 58, 9: 1027, 10: 32}
OUT = R / 'professor/data/c25'; OUT.mkdir(parents=True, exist_ok=True)
_SL = R / 'tools/curso2500/slides_a1.json'
SL = json.load(open(_SL, encoding='utf-8')) if _SL.exists() else {}

def lw(n):
    return json.load(open(str(R) + '/professor/data/v4/%s.json' % (('%03d' % n) if n < 1000 else '%04d' % n)))

def first(pages, kind, k=0):
    xs = [p for p in pages if p['kind'] == kind]
    return xs[k] if len(xs) > k else None

def stage(p, s):
    p = copy.deepcopy(p); p['stage'] = s; return p

def bold(text, words):
    for w in sorted(words, key=len, reverse=True):
        if w and len(w) > 2:
            text = re.sub(r'(?<![\w*])(%s)(?![\w*])' % re.escape(w), r'**\1**', text, count=1, flags=re.I)
    return text


FEM = set('Ana Maya Ava Elsa Harper Bethany Imani Chloe Sara Ximena Kim Esther Gita Mia Lia Eva Nina Emma Rose Ivy'.split())
PDNAMES = {1: ['Ben', 'Ana'], 2: ['Tom', 'Lia', 'Mia'], 3: ['Mia', 'Ben', 'Leo'], 4: ['Ravi', 'Lia', 'Eva'], 5: ['Nina', 'Ben'], 6: ['Ben'], 7: ['Maya'], 8: ['Emma'], 9: ['Rose', 'Dan'], 10: ['Ivy']}
def gen(nm): return 'f' if nm in FEM else 'm'
LIMIT_WORDS = 12
INDEX = []
for n in range(1, 11):
    d = PD[n - 1]; plan = d['plan']; c = d['content']
    L = lw(MAP[n]); pages = L['pages']; cast = list(L['cast'])
    # ---- um só elenco: os personagens do PoggloDict viram os personagens da missão (mesmo gênero; se não houver, mantém o nome) ----
    ren = {}; free = list(cast)
    for nm in PDNAMES[n]:
        if nm in cast: ren[nm] = nm; free.remove(nm); continue
        pick = next((x for x in free if gen(x) == gen(nm)), None)
        if pick: ren[nm] = pick; free.remove(pick)
    def R_(t):
        if not isinstance(t, str): return t
        for a, b in ren.items(): t = re.sub(r'\b%s\b' % a, '\0' + b, t)
        return t.replace('\0', '')
    def deep(o):
        if isinstance(o, str): return R_(o)
        if isinstance(o, list): return [deep(x) for x in o]
        if isinstance(o, dict): return {k: deep(v) for k, v in o.items()}
        return o
    c = deep(c); plan = deep(plan)
    reading, dialogue, tip, gap, uses, quiz = c
    NEWS = (SL.get(str(n)) or {}).get('news'); DAILY = (SL.get(str(n)) or {}).get('daily')
    art = first(pages, 'cover')['art']
    words = plan['words']
    sents = [x for x in reading + dialogue]
    extras = (d.get('extras') or {}).get(str(n)) or {}
    lwv = {}; lwlist = []
    for p in pages:
        if p['kind'] == 'vocab':
            for w in p['words']:
                lwv[w[0].lower()] = w; lwlist.append(w)
    def ex_for(w):
        key = w.replace('…', '').replace('?', '').strip().lower()
        found = [x[0] for x in sents if re.search(r'(?<!\w)%s(?!\w)' % re.escape(key), x[0], re.I)] if key else []
        if key in extras: found = [extras[key][0]] + found
        return found[:2]
    ORDER = ['mission', 'words', 'read', 'talk', 'grammar', 'sounds', 'practice', 'qa', 'local', 'culture', 'boss', 'daily', 'write', 'wrap']
    PDP = {k: [] for k in ORDER}; LWP = {k: [] for k in ORDER}
    # ---- Learning with Poggie: só o que NÃO repete o PoggloDict ----
    cnt = {}
    def take(key, lim):
        cnt[key] = cnt.get(key, 0) + 1; return cnt[key] <= lim
    for p in pages:
        k, st = p['kind'], p.get('stage'); dest = None
        if k == 'cover': dest = 'mission'
        elif k == 'me':
            if p.get('mode') == 'start': continue
            dest = 'write'
        elif k == 'review': dest = 'mission'
        elif k == 'choice' and take('choice', 3): dest = 'talk'
        elif k == 'pattern' and st != 'write' and take('pattern', 1): dest = 'grammar'
        elif k == 'soundlab' and take('sound', 1): dest = 'sounds'
        elif k == 'quiz' and st == 'arcade' and take('arc', 1): dest = 'practice'
        elif k == 'quiz' and st == 'read' and take('qread', 1): dest = 'read'
        elif k in ('compare', 'story') and not NEWS and take(k, 1): dest = 'culture'
        elif k == 'quiz' and st == 'culture' and not NEWS and take('qcul', 1): dest = 'culture'
        elif k == 'role': dest = 'boss'
        elif k == 'writing': dest = 'write'
        elif k in ('exit', 'finish'): dest = 'wrap'
        if not dest: continue
        q = copy.deepcopy(p); q['stage'] = dest
        if k == 'me': q['title'] = 'Agora é sua vez'
        if k == 'choice': q['total'] = 3; q['title'] = 'Sua resposta · %d/3' % cnt['choice']
        if k == 'cover':
            q['kicker'] = 'A1 · Lição %d' % n; q['title'] = plan['title']; q['heading'] = plan['title']
            q['goal'] = plan['goal']; q['grammar'] = plan['grammar']
        LWP[dest].append(q)
    # ---- palavras: um só bloco (PoggloDict + as do Learning with Poggie que faltam), sem repetir ----
    wl = []; seen = set()
    SV = (SL.get(str(n)) or {}).get('vocab', {})
    NEWS = (SL.get(str(n)) or {}).get('news'); DAILY = (SL.get(str(n)) or {}).get('daily')
    def add(w, pt, e1, e2, em):
        if w.lower() in seen or len(wl) >= LIMIT_WORDS: return
        seen.add(w.lower()); row = [w, pt, e1, e2, 'prop:cup', em]
        v = SV.get(w)
        if v: row = [w, pt, v['e1'], v['e2'], 'prop:cup', em, v['p1'], v['p2'], v['tip']]
        wl.append(row)
    for w, pt in words:
        have = lwv.get(w.lower()); ex = ex_for(w)
        e1 = ex[0] if ex else (have[2] if have and len(have) > 2 else '')
        e2 = ex[1] if len(ex) > 1 else (have[3] if have and len(have) > 3 and have[3] else '')
        add(w, pt, e1, e2, (have[5] if have and len(have) > 5 else '🔤'))
    for w in lwlist:
        add(w[0], w[1], w[2] if len(w) > 2 else '', w[3] if len(w) > 3 else '', w[5] if len(w) > 5 else '🔤')
    nv = (len(wl) + 2) // 3
    for i in range(0, len(wl), 3):
        PDP['words'].append({'t': 'q1', 'stage': 'words', 'kind': 'vocab', 'title': 'Palavras novas · %d/%d' % (i // 3 + 1, nv), 'words': wl[i:i + 3],
                    'prompt': 'Toque, ouça e diga uma frase sua com cada palavra.', 'art': art})
    glossary = [{'w': w, 'pt': pt} for w, pt in words[:8]]
    half = (len(reading) + 1) // 2
    bw = [w for w, _ in words]
    paras = [' '.join(bold(x[0], bw) for x in reading[:half]), ' '.join(bold(x[0], bw) for x in reading[half:])]
    sen = [[{'en': bold(x[0], bw), 'pt': x[1]} for x in reading[:half]], [{'en': bold(x[0], bw), 'pt': x[1]} for x in reading[half:]]]
    PDP['read'].append({'t': 'q1', 'stage': 'read', 'kind': 'reading', 'title': 'Leitura · ' + plan['title'], 'part': 1, 'of': 0, 'paragraphs': paras, 'sentences': sen,
                'prompt': 'Leia, ouça e confira o sentido de cada frase.', 'glossary': glossary, 'art': art})
    seq = []
    for sx in dialogue + reading:
        for m in re.finditer(r"\b([A-Z][a-z]+)\b", sx[0]):
            if m.group(1) in KNOWN and m.group(1) not in seq: seq.append(m.group(1))
    A_ = B_ = None
    m1 = re.search(r"(?:name is|I am|I'm|I’m)\s+([A-Z][a-z]+)", dialogue[0][0])
    if m1 and m1.group(1) in KNOWN: A_ = m1.group(1)
    else:
        for nm in seq:
            if re.search(r"\b%s\b" % nm, dialogue[0][0]): B_ = nm; break
    rest = [x for x in seq if x not in (A_, B_)]
    if A_ is None: A_ = rest.pop(0) if (rest and B_ is not None) else (cast[0] if B_ else (rest.pop(0) if rest else cast[0]))
    if B_ is None: B_ = rest.pop(0) if rest else next(c2 for c2 in cast + ['Ana', 'Evan'] if c2 != A_)
    who = [A_, B_]
    dl = [[who[i % 2], x[0], x[1]] for i, x in enumerate(dialogue)]
    parts = [dl] if len(dl) <= 5 else [dl[:(len(dl) + 1) // 2], dl[(len(dl) + 1) // 2:]]
    for j, part in enumerate(parts):
        PDP['talk'].append({'t': 'q1', 'stage': 'talk', 'kind': 'dialog', 'title': 'Diálogo · ' + plan['title'] + (' (%d/%d)' % (j + 1, len(parts)) if len(parts) > 1 else ''),
                'lines': part, 'art': art})
    GC = (SL.get(str(n)) or {}).get('gchart')
    if GC:
        PDP['grammar'].append({'t': 'q1', 'stage': 'grammar', 'kind': 'gchart', 'title': GC['title'], 'rule': GC['rule'], 'table': GC['table'], 'notice': GC['notice'], 'mistake': GC['mistake'], 'art': art})
    ex_txt = ' · '.join('“%s”' % e_ for e_, _ in uses)
    if not GC: PDP['grammar'].append({'t': 'q1', 'stage': 'grammar', 'kind': 'facts', 'title': 'Foco gramatical',
                'facts': [{'icon': '🎯', 'big': plan['grammar'], 'label': 'Foco da lição', 'sub': plan['goal'] + (' Veja: ' + ex_txt if ex_txt else '')}], 'art': art})
    ttl, inst, wds = tip
    pl = {w.lower(): pp for w, pp in words}
    PDP['sounds'].append({'t': 'q1', 'stage': 'sounds', 'kind': 'soundlab', 'part': 1, 'title': 'Laboratório de sons · ' + ttl, 'focus': ttl, 'what': inst,
                'how': 'Repita devagar, uma palavra por vez; depois diga a frase inteira em um fôlego só.',
                'tip': 'Grave sua voz e compare com o áudio.', 'words': [{'w': w, 'pt': pl.get(w.lower(), '')} for w in wds], 'art': art})
    items = [{'scene': 'Complete a frase.', 'en': gap[0], 'opts': [gap[1], gap[2]], 'ans': 0, 'pt': gap[3], 'why': gap[4]}]
    for qz in quiz:
        if qz['t'] == 'c':
            items.append({'scene': 'Escolha a forma certa.', 'en': qz['q'], 'opts': qz['o'], 'ans': 0, 'pt': qz['pt'], 'why': qz['why']})
    PDP['practice'].append({'t': 'q1', 'stage': 'practice', 'kind': 'verbplay', 'title': 'Complete e escolha', 'items': items, 'art': art})
    bs = [qz for qz in quiz if qz['t'] == 'b']
    PDP['practice'].append({'t': 'q1', 'stage': 'practice', 'kind': 'exit', 'title': 'Monte a frase em inglês',
                'items': [{'cue': qz['pt'], 'target': ' '.join(qz['w']).replace(' ,', ',') + ('?' if qz['pt'].strip().endswith('?') else '.')} for qz in bs], 'art': art})
    qa = deep((QA.get(str(n)) or {}).get('items', []))[:6]
    for i, qq in enumerate(qa):
        PDP['qa'].append({'t': 'q1', 'stage': 'qa', 'kind': 'qa', 'title': 'Perguntas e respostas · %d/%d' % (i + 1, len(qa)), 'q': qq['q'], 'pt': qq['pt'],
                    'answers': qq['a'][:4], 'npc': who[0], 'position': i + 1, 'total': len(qa)})
    for i, (ttl_, scene, lines, expr) in enumerate(LOCAL[n]):
        PDP['local'].append({'t': 'q1', 'stage': 'local', 'kind': 'local', 'title': ttl_, 'scene': scene, 'lines': [list(x) for x in lines], 'expr': [list(x) for x in expr],
                    'who': who, 'position': i + 1, 'total': len(LOCAL[n]), 'art': art})
    if NEWS:
        PDP['culture'].append({'t': 'q1', 'stage': 'culture', 'kind': 'news', 'title': 'Matéria · ' + NEWS['headline'], 'news': NEWS, 'art': art})
        PDP['culture'].append({'t': 'q1', 'stage': 'culture', 'kind': 'newscheck', 'title': 'Entendeu a matéria?', 'check': NEWS['check'], 'headline': NEWS['headline'], 'art': art})
    if DAILY:
        PDP['daily'].append({'t': 'q1', 'stage': 'daily', 'kind': 'daily', 'title': 'Use o inglês hoje', 'tasks': DAILY, 'art': art})
    out = []
    for st in ORDER:
        out += (LWP[st] + PDP[st]) if st in ('mission', 'write', 'wrap') else (PDP[st] + LWP[st])
    new = copy.deepcopy(L)
    new.update({'n': n, 'level': 'A1', 'title': plan['title'] + ' · ' + L['title'], 'pt': plan['goal'], 'pages': out,
                'unit': {'n': 1, 'k': n, 'of': 10, 'name': 'Curso unificado · A1'},
                'src': {'pd': 'poglodict A1 #%d' % n, 'lwp': MAP[n]}, 'fmt': 'quest-focus-v1'})
    spk = dict(L['dialog']['speakers']); spk.update({who[0]: {'name': who[0]}, who[1]: {'name': who[1]}})
    new['dialog'] = {'speakers': spk, 'lines': [{'who': who[i % 2], 'en': x[0], 'pt': x[1]} for i, x in enumerate(dialogue)]}
    NM = {'mission': 'Missão', 'words': 'Palavras', 'read': 'Leitura', 'talk': 'Conversa', 'grammar': 'Gramática', 'sounds': 'Pronúncia', 'practice': 'Prática', 'qa': 'Perguntas', 'local': 'Como um local', 'culture': 'Cultura', 'boss': 'Interação', 'daily': 'No dia a dia', 'write': 'Escrita', 'wrap': 'Revisão'}
    cn = {k: sum(1 for pg in out if pg['stage'] == k) for k in ORDER}
    new['plan'] = {m: [{'id': k, 'name': NM[k], 'min': max(1, round(cn[k] * 1.0))} for k in ORDER if cn[k]] for m in ('solo', 'group')}
    new['minutes'] = sum(max(1, round(cn[k] * 1.0)) for k in ORDER)
    json.dump(new, open(OUT / ('%03d.json' % n), 'w'), ensure_ascii=False, separators=(',', ':'))
    INDEX.append({'n': 5000 + n, 'k': n, 'title': plan['title'], 'pt': plan['goal'], 'lwp': MAP[n], 'level': 'A1', 'unit': {'n': 0, 'name': 'Curso unificado · A1 · lições 1 a 10'}})
    from collections import Counter
    print(n, ren, who, plan['title'], '|', len(out), 'slides', dict(Counter(p['stage'] for p in out)))

json.dump(INDEX, open(OUT / 'index.json', 'w'), ensure_ascii=False, indent=1)
