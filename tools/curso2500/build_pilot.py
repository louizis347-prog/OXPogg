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
    out = []
    # 1 · Missão
    cv = copy.deepcopy(first(pages, 'cover')); cv['stage'] = 'mission'
    cv['kicker'] = 'A1 · Lição %d' % n; cv['title'] = 'Missão: ' + L['title']; cv['heading'] = L['title']
    cv['goal'] = plan['goal'] + ' ' + (L['pt'] if L['pt'] != plan['goal'] else '')
    cv['grammar'] = plan['grammar']
    out.append(cv)
    # 2 · Palavras
    wl = []
    for w, pt in words:
        have = lwv.get(w.lower())
        ex = ex_for(w)
        e1 = ex[0] if ex else (have[2] if have and len(have) > 2 else '')
        e2 = ex[1] if len(ex) > 1 else (have[3] if have and len(have) > 3 and have[3] else '')
        wl.append([w, pt, e1, e2, 'prop:cup', (have[5] if have and len(have) > 5 else '🔤')])
    for i in range(0, len(wl), 3):
        grp = wl[i:i + 3]
        out.append({'t': 'q1', 'stage': 'words', 'kind': 'vocab', 'title': 'Palavras novas · %d/%d' % (i // 3 + 1, (len(wl) + 2) // 3), 'words': grp,
                    'prompt': 'Toque, ouça e diga uma frase sua com cada palavra.', 'art': art})
    # 3 · Leitura
    glossary = [{'w': w, 'pt': pt} for w, pt in words[:8]]
    half = (len(reading) + 1) // 2
    paras = [' '.join(bold(s[0], [w for w, _ in words]) for s in reading[:half]), ' '.join(bold(s[0], [w for w, _ in words]) for s in reading[half:])]
    sen = [[{'en': bold(s[0], [w for w, _ in words]), 'pt': s[1]} for s in reading[:half]], [{'en': bold(s[0], [w for w, _ in words]), 'pt': s[1]} for s in reading[half:]]]
    out.append({'t': 'q1', 'stage': 'read', 'kind': 'reading', 'title': 'Leitura · ' + plan['title'], 'part': 1, 'of': 0, 'paragraphs': paras, 'sentences': sen,
                'prompt': 'Leia, ouça e confira o sentido de cada frase.', 'glossary': glossary, 'art': art})
    # 4 · Conversa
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
    if B_ is None: B_ = rest.pop(0) if rest else next(c for c in L['cast'] + ['Ana', 'Evan'] if c != A_)
    who = [A_, B_]
    out.append({'t': 'q1', 'stage': 'talk', 'kind': 'dialog', 'title': 'Diálogo · ' + plan['title'],
                'lines': [[who[i % 2], s[0], s[1]] for i, s in enumerate(dialogue)], 'art': art})
    dl = first(pages, 'dialog')
    if dl: out.append(stage(dl, 'talk'))
    for k in range(3):
        ch = first(pages, 'choice', k)
        if ch:
            ch = stage(ch, 'talk'); ch['total'] = 3; ch['position'] = k + 1; ch['title'] = 'Sua resposta · %d/3' % (k + 1); out.append(ch)
    # 5 · Gramática
    pt1 = first(pages, 'pattern')
    if pt1:
        g = stage(pt1, 'grammar'); g['title'] = plan['grammar']; g['note'] = plan['goal'] + ' ' + (pt1.get('note') or ''); out.append(g)
    # 6 · Pronúncia
    ttl, inst, wds = tip
    pl = {w.lower(): p for w, p in words}
    out.append({'t': 'q1', 'stage': 'sounds', 'kind': 'soundlab', 'part': 1, 'title': 'Laboratório de sons · ' + ttl, 'focus': ttl, 'what': inst,
                'how': 'Repita devagar, uma palavra por vez; depois diga a frase inteira em um fôlego só.',
                'tip': 'Grave sua voz e compare com o áudio.', 'words': [{'w': w, 'pt': pl.get(w.lower(), '')} for w in wds], 'art': art})
    sl = first(pages, 'soundlab')
    if sl: out.append(stage(sl, 'sounds'))
    # 7 · Prática (lacuna + escolha do PoggloDict, expressões do LWP, tradução)
    items = [{'scene': 'Complete a frase.', 'en': gap[0], 'opts': [gap[1], gap[2]], 'ans': 0, 'pt': gap[3], 'why': gap[4]}]
    for q in quiz:
        if q['t'] == 'c':
            items.append({'scene': 'Escolha a forma certa.', 'en': q['q'], 'opts': q['o'], 'ans': 0, 'pt': q['pt'], 'why': q['why']})
    out.append({'t': 'q1', 'stage': 'practice', 'kind': 'verbplay', 'title': 'Complete e escolha', 'items': items, 'art': art})
    ep = first(pages, 'exprplay')
    if ep: out.append(stage(ep, 'practice'))
    bs = [q for q in quiz if q['t'] == 'b']
    out.append({'t': 'q1', 'stage': 'practice', 'kind': 'exit', 'title': 'Monte a frase em inglês',
                'items': [{'cue': q['pt'], 'target': ' '.join(q['w']).replace(' ,', ',') + ('?' if q['pt'].strip().endswith('?') else '.')} for q in bs], 'art': art})
    # 8 · Perguntas e respostas
    qa = (QA.get(str(n)) or {}).get('items', [])
    for i, q in enumerate(qa):
        out.append({'t': 'q1', 'stage': 'qa', 'kind': 'qa', 'title': 'Perguntas e respostas · %d/%d' % (i + 1, len(qa)), 'q': q['q'], 'pt': q['pt'],
                    'answers': q['a'][:4], 'npc': who[0], 'position': i + 1, 'total': len(qa)})
    # 9 · Cultura (do LWP)
    for k in ('compare',):
        p = first(pages, k)
        if p: out.append(stage(p, 'culture'))
    # 10 · Interação, escrita, revisão
    for k, s in (('role', 'boss'), ('writing', 'write'), ('exit', 'wrap'), ('finish', 'wrap')):
        p = first(pages, k)
        if p: out.append(stage(p, s))
    new = copy.deepcopy(L)
    new.update({'n': n, 'level': 'A1', 'title': plan['title'] + ' · ' + L['title'], 'pt': plan['goal'], 'pages': out,
                'unit': {'n': 1, 'k': n, 'of': 10, 'name': 'Curso unificado · A1'},
                'src': {'pd': 'poglodict A1 #%d' % n, 'lwp': MAP[n]}, 'fmt': 'quest-focus-v1', 'minutes': 25})
    spk = dict(L['dialog']['speakers']); spk.update({who[0]: {'name': who[0]}, who[1]: {'name': who[1]}})
    new['dialog'] = {'speakers': spk, 'lines': [{'who': who[i % 2], 'en': s[0], 'pt': s[1]} for i, s in enumerate(dialogue)]}
    new['plan'] = {m: [{'id': k, 'name': nm, 'min': mn} for k, nm, mn in (('mission', 'Missão', 1), ('words', 'Palavras', 3), ('read', 'Leitura', 3), ('talk', 'Conversa', 4), ('grammar', 'Gramática', 2), ('sounds', 'Pronúncia', 2), ('practice', 'Prática', 3), ('qa', 'Perguntas', 5), ('culture', 'Cultura', 1), ('boss', 'Interação', 2), ('write', 'Escrita', 2), ('wrap', 'Revisão', 1))] for m in ('solo', 'group')}
    json.dump(new, open(OUT / ('%03d.json' % n), 'w'), ensure_ascii=False, separators=(',', ':'))
    INDEX.append({'n': 5000 + n, 'k': n, 'title': plan['title'], 'pt': plan['goal'], 'lwp': MAP[n], 'level': 'A1', 'unit': {'n': 0, 'name': 'Curso unificado · A1 · lições 1 a 10'}})
    from collections import Counter
    print(n, who, plan['title'], '<-', MAP[n], L['title'], '|', len(out), 'páginas', dict(Counter(p['stage'] for p in out)))

json.dump(INDEX, open(OUT / 'index.json', 'w'), ensure_ascii=False, indent=1)
