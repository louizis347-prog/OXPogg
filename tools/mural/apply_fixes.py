#!/usr/bin/env python3
"""Aplica as correções de tools/mural/fixes/*.json em professor/mural/data/{NÍVEL}.json.
  --check ARQ...   só confere (não grava)
  ARQ...           aplica (idempotente: reaplicar não muda nada)
Correções são no lugar: não mudam a quantidade de falas nem de palavras."""
import json, sys, re, os, glob
args = [a for a in sys.argv[1:] if not a.startswith('--')]
check = '--check' in sys.argv
files = []
for a in args or glob.glob('tools/mural/fixes/*.json'):
    files.append(a)
data = {}
def load(L):
    if L not in data:
        data[L] = json.load(open(f'professor/mural/data/{L}.json', encoding='utf-8'))
    return data[L]
bad = 0; applied = 0; same = 0
for f in sorted(files):
    m = re.match(r'([A-C][12])_', os.path.basename(f))
    if not m: print('nome inesperado:', f); bad += 1; continue
    L = m.group(1); d = load(L)
    try: j = json.load(open(f, encoding='utf-8'))
    except Exception as e: print(f, 'JSON inválido:', e); bad += 1; continue
    for x in j.get('fixes', []):
        n, w, i = x.get('n'), x.get('where'), x.get('i')
        les = next((l for l in d if l['n'] == n), None)
        if not les: print(f, n, 'aula inexistente'); bad += 1; continue
        if w == 'd':
            if not isinstance(i, int) or not 0 <= i < len(les['dialogue']): print(f, n, 'd', i, 'índice inválido'); bad += 1; continue
            tgt = les['dialogue'][i]
        elif w == 'w':
            if not isinstance(i, int) or not 0 <= i < len(les['words']) or not les['words'][i].get('ex'): print(f, n, 'w', i, 'índice inválido'); bad += 1; continue
            tgt = les['words'][i]['ex']
        else: print(f, n, 'where inválido'); bad += 1; continue
        for k, pos in (('en', 0), ('pt', 1)):
            if k in x:
                v = x[k]
                if not isinstance(v, str) or not v.strip(): print(f, n, w, i, k, 'vazio'); bad += 1; continue
                if tgt[pos] == v: same += 1
                else:
                    applied += 1
                    if not check: tgt[pos] = v
if not check and not bad:
    for L, d in data.items():
        json.dump(d, open(f'professor/mural/data/{L}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f"{'conferido' if check else 'aplicado'}: {applied} trechos a mudar, {same} já iguais, {bad} problemas")
sys.exit(1 if bad else 0)
