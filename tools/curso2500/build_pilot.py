"""Piloto do curso unificado: junta lições do PoggloDict (A1 1..10) com aulas do Learning with Poggie.
Saída: professor/data/c25/NNN.json (formato do player do Learning with Poggie, estrutura do PoggloDict).
Uso: node tools/curso2500/dump_pd_a1.js 10 /tmp/pd_a1.json && python3 tools/curso2500/build_pilot.py"""
import json, re, copy, pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent.parent
PD = json.load(open('/tmp/pd_a1.json'))
QA = json.load(open(R / 'poglodict/qa/qa-0.json'))
KNOWN = {e['name'] for e in json.load(open(R / 'professor/data/elenco.json'))}
# lição nova -> aula do LWP de origem (escolha por tema e estrutura gramatical; revisada à mão)
MAP = {1: 3, 2: 118, 3: 1, 4: 33, 5: 2, 6: 52, 7: 40, 8: 58, 9: 1027, 10: 32}
OUT = R / 'professor/data/c25'; OUT.mkdir(parents=True, exist_ok=True)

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

INDEX = []
for n in range(1, 11):
    d = PD[n - 1]; plan = d['plan']; c = d['content']
    L = lw(MAP[n]); pages = L['pages']
    reading, dialogue, tip, gap, uses, quiz = c
    art = first(pages, 'cover')['art']
    words = plan['words']
    sents = [s for s in reading + dialogue]
    extras = (d.get('extras') or {}).get(str(n)) or {}
    lwv = {}
    for p in pages:
        if p['kind'] == 'vocab':
            for w in p['words']: lwv[w[0].lower()] = w
        if p['kind'] == 'bridge':
            for w in p['words']: lwv.setdefault(w['w'].lower(), [w['w'], w['pt'], w['ex'], '', '', w['e']])
    def ex_for(w):
        key = w.replace('…', '').replace('?', '').strip().lower()
        found = [s[0] for s in sents if re.search(r'(?<!\w)%s(?!\w)' % re.escape(key), s[0], re.I)] if key else []
        if key in extras: found = [extras[key][0]] + found
        return found[:2]
    ORDER = ['mission', 'words', 'read', 'talk', 'grammar', 'sounds', 'practice', 'qa', 'culture', 'boss', 'write', 'wrap']
    PDP = {k: [] for k in ORDER}   # páginas que nascem no PoggloDict
    LWP = {k: [] for k in ORDER}   # páginas do Learning with Poggie (todas mantidas)
    def lw_stage(p):
        k, st = p['kind'], p.get('stage')
        if k == 'me': return 'mission' if p.get('mode') == 'start' else 'write'
        if k in ('cover', 'review'): return 'mission'
        if k in ('bridge', 'vocab', 'exprs'): return 'words'
        if k == 'reading' or (k == 'quiz' and st == 'read'): return 'read'
        if k in ('dialog', 'choice'): return 'talk'
        if k == 'pattern': return 'write' if st == 'write' else 'grammar'
        if k in ('verbs', 'verbplay'): return 'grammar'
        if k == 'soundlab': return 'sounds'
        if k == 'exprplay' or (k == 'quiz' and st == 'arcade'): return 'practice'
        if k in ('work', 'story', 'compare', 'facts', 'artifact') or (k == 'quiz' and st == 'culture'): return 'culture'
        if k == 'role': return 'boss'
        if k == 'writing': return 'write'
        return 'wrap'
    for p in pages:
        q = copy.deepcopy(p); st = lw_stage(p); q['stage'] = st
        if p['kind'] == 'cover':
            q['kicker'] = 'A1 · Lição %d' % n; q['title'] = 'Missão: ' + L['title']; q['heading'] = L['title']
            q['goal'] = plan['goal'] + ' ' + (L['pt'] if L['pt'] != plan['goal'] else ''); q['grammar'] = plan['grammar']
        LWP[st].append(q)
    # PoggloDict · palavras
    wl = []
    for w, pt in words:
        have = lwv.get(w.lower()); ex = ex_for(w)
        e1 = ex[0] if ex else (have[2] if have and len(have) > 2 else '')
        e2 = ex[1] if len(ex) > 1 else (have[3] if have and len(have) > 3 and have[3] else '')
        wl.append([w, pt, e1, e2, 'prop:cup', (have[5] if have and len(have) > 5 else '🔤')])
    for i in range(0, len(wl), 3):
        PDP['words'].append({'t': 'q1', 'stage': 'words', 'kind': 'vocab', 'title': 'Palavras novas · %d/%d' % (i // 3 + 1, (len(wl) + 2) // 3), 'words': wl[i:i + 3],
                    'prompt': 'Toque, ouça e diga uma frase sua com cada palavra.', 'art': art})
    # PoggloDict · leitura
    glossary = [{'w': w, 'pt': pt} for w, pt in words[:8]]
    half = (len(reading) + 1) // 2
    bw = [w for w, _ in words]
    paras = [' '.join(bold(x[0], bw) for x in reading[:half]), ' '.join(bold(x[0], bw) for x in reading[half:])]
    sen = [[{'en': bold(x[0], bw), 'pt': x[1]} for x in reading[:half]], [{'en': bold(x[0], bw), 'pt': x[1]} for x in reading[half:]]]
    PDP['read'].append({'t': 'q1', 'stage': 'read', 'kind': 'reading', 'title': 'Leitura · ' + plan['title'], 'part': 1, 'of': 0, 'paragraphs': paras, 'sentences': sen,
                'prompt': 'Leia, ouça e confira o sentido de cada frase.', 'glossary': glossary, 'art': art})
    # PoggloDict · diálogo (nomes com rosto)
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
    if A_ is None: A_ = rest.pop(0) if (rest and B_ is not None) else (L['cast'][0] if B_ else (rest.pop(0) if rest else L['cast'][0]))
    if B_ is None: B_ = rest.pop(0) if rest else next(c2 for c2 in L['cast'] + ['Ana', 'Evan'] if c2 != A_)
    who = [A_, B_]
    PDP['talk'].append({'t': 'q1', 'stage': 'talk', 'kind': 'dialog', 'title': 'Diálogo · ' + plan['title'],
                'lines': [[who[i % 2], x[0], x[1]] for i, x in enumerate(dialogue)], 'art': art})
    # PoggloDict · foco gramatical
    ex_txt = ' · '.join('“%s”' % e_ for e_, _ in uses)
    facts = [{'icon': '🎯', 'big': plan['grammar'], 'label': 'Foco da lição', 'sub': plan['goal'] + (' Veja: ' + ex_txt if ex_txt else '')}]
    PDP['grammar'].append({'t': 'q1', 'stage': 'grammar', 'kind': 'facts', 'title': 'Foco gramatical', 'facts': facts, 'art': art})
    # PoggloDict · pronúncia
    ttl, inst, wds = tip
    pl = {w.lower(): pp for w, pp in words}
    PDP['sounds'].append({'t': 'q1', 'stage': 'sounds', 'kind': 'soundlab', 'part': 1, 'title': 'Laboratório de sons · ' + ttl, 'focus': ttl, 'what': inst,
                'how': 'Repita devagar, uma palavra por vez; depois diga a frase inteira em um fôlego só.',
                'tip': 'Grave sua voz e compare com o áudio.', 'words': [{'w': w, 'pt': pl.get(w.lower(), '')} for w in wds], 'art': art})
    # PoggloDict · prática
    items = [{'scene': 'Complete a frase.', 'en': gap[0], 'opts': [gap[1], gap[2]], 'ans': 0, 'pt': gap[3], 'why': gap[4]}]
    for qz in quiz:
        if qz['t'] == 'c':
            items.append({'scene': 'Escolha a forma certa.', 'en': qz['q'], 'opts': qz['o'], 'ans': 0, 'pt': qz['pt'], 'why': qz['why']})
    PDP['practice'].append({'t': 'q1', 'stage': 'practice', 'kind': 'verbplay', 'title': 'Complete e escolha', 'items': items, 'art': art})
    bs = [qz for qz in quiz if qz['t'] == 'b']
    PDP['practice'].append({'t': 'q1', 'stage': 'practice', 'kind': 'exit', 'title': 'Monte a frase em inglês',
                'items': [{'cue': qz['pt'], 'target': ' '.join(qz['w']).replace(' ,', ',') + ('?' if qz['pt'].strip().endswith('?') else '.')} for qz in bs], 'art': art})
    # PoggloDict · perguntas e respostas (uma por tela)
    qa = (QA.get(str(n)) or {}).get('items', [])
    for i, qq in enumerate(qa):
        PDP['qa'].append({'t': 'q1', 'stage': 'qa', 'kind': 'qa', 'title': 'Perguntas e respostas · %d/%d' % (i + 1, len(qa)), 'q': qq['q'], 'pt': qq['pt'],
                    'answers': qq['a'][:4], 'npc': who[0], 'position': i + 1, 'total': len(qa)})
    # junta: capa primeiro; nas demais etapas, o PoggloDict abre e o Learning with Poggie completa
    out = []
    for st in ORDER:
        out += (LWP[st] + PDP[st]) if st in ('mission', 'wrap') else (PDP[st] + LWP[st])
    new = copy.deepcopy(L)
    new.update({'n': n, 'level': 'A1', 'title': plan['title'] + ' · ' + L['title'], 'pt': plan['goal'], 'pages': out,
                'unit': {'n': 1, 'k': n, 'of': 10, 'name': 'Curso unificado · A1'},
                'src': {'pd': 'poglodict A1 #%d' % n, 'lwp': MAP[n]}, 'fmt': 'quest-focus-v1'})
    spk = dict(L['dialog']['speakers']); spk.update({who[0]: {'name': who[0]}, who[1]: {'name': who[1]}})
    new['dialog'] = {'speakers': spk, 'lines': [{'who': who[i % 2], 'en': s[0], 'pt': s[1]} for i, s in enumerate(dialogue)]}
    NM = {'mission': 'Missão', 'words': 'Palavras', 'read': 'Leitura', 'talk': 'Conversa', 'grammar': 'Gramática', 'sounds': 'Pronúncia', 'practice': 'Prática', 'qa': 'Perguntas', 'culture': 'Cultura', 'boss': 'Interação', 'write': 'Escrita', 'wrap': 'Revisão'}
    cn = {k: sum(1 for pg in out if pg['stage'] == k) for k in ORDER}
    new['plan'] = {m: [{'id': k, 'name': NM[k], 'min': max(1, round(cn[k] * 1.2))} for k in ORDER] for m in ('solo', 'group')}
    new['minutes'] = sum(max(1, round(cn[k] * 1.2)) for k in ORDER)
    json.dump(new, open(OUT / ('%03d.json' % n), 'w'), ensure_ascii=False, separators=(',', ':'))
    INDEX.append({'n': 5000 + n, 'k': n, 'title': plan['title'], 'pt': plan['goal'], 'lwp': MAP[n], 'level': 'A1', 'unit': {'n': 0, 'name': 'Curso unificado · A1 · lições 1 a 10'}})
    from collections import Counter
    print(n, who, plan['title'], '<-', MAP[n], L['title'], '|', len(out), 'páginas', dict(Counter(p['stage'] for p in out)))

json.dump(INDEX, open(OUT / 'index.json', 'w'), ensure_ascii=False, indent=1)
