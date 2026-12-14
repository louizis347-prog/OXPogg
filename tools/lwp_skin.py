#!/usr/bin/env python3
"""Gera professor/css/lwp-skin.css: a identidade visual do Learning with Poggie (modo aluno).

Lê os CSS do player (professor/css/*.css e css/stage.css), troca as cores azul e amarelo por uma paleta
esmeralda, rosa e lilás e emite só as declarações que mudaram, com o prefixo `body.lwp` e !important.
Rode de novo sempre que os CSS do player mudarem:  python3 tools/lwp_skin.py
"""
import re, pathlib, colorsys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ['css/stage.css', 'professor/css/oxford.css', 'professor/css/rl.css', 'professor/css/quest.css', 'professor/css/qme.css',
       'professor/css/pv.css', 'professor/css/vivid.css', 'professor/css/lesson1.css', 'professor/css/lesson1_vis.css',
       'professor/css/lesson1_vis2.css', 'professor/css/lesson1_vis3.css', 'professor/css/lesson1_vis4.css',
       'professor/css/lesson1_vis5.css', 'professor/css/lesson1_vis6.css']
OUT = ROOT / 'professor/css/lwp-skin.css'

HEX = {
    # azuis -> verde-esmeralda
    '2f6fe0': '0c7d6f', '2f6fed': '0c7d6f', '2b6fe6': '0c7d6f', '1b4fb8': '09574d',
    # azuis-marinho do texto -> tinta verde-floresta
    '12315a': '12352e', '14354a': '12352e', '16324a': '12352e', '1b2a4a': '12352e', '25405a': '1a4239',
    # cinzas azulados
    '5b6b86': '4d6a62', '587785': '4d6a62',
    # azuis claros -> menta
    'dce7fb': 'd6f1e8', 'e6f0ff': 'e2f6ef', 'e1eafb': 'dff3ea', 'cfe8f4': 'c9eadf', 'cfe0f2': 'c4e6d9', 'f6f9ff': 'f3fbf8',
    # amarelos e dourados -> coral e pêssego
    'f2b01e': 'ff7b5c', 'ffe08a': 'ffc7b0', 'ffc83d': 'ff9677', 'fff8e1': 'fff0ea', 'f1d9a6': 'f6d3c4', '4a3b00': '5a2412',
    'e0891a': 'e8643c', 'f08a2b': 'e8643c',
}
RGB = {}
for a, b in HEX.items():
    RGB[tuple(int(a[i:i + 2], 16) for i in (0, 2, 4))] = tuple(int(b[i:i + 2], 16) for i in (0, 2, 4))


def shift(r, g, b):
    """Rede de segurança: qualquer azul/ciano vira verde-esmeralda e qualquer amarelo vira coral, mantendo brilho e saturação."""
    h, l, sat = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    hd = h * 360
    s_hsv = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)[1]
    if s_hsv < 0.12:
        return None
    if 185 <= hd <= 262:
        nh = 168 / 360
    elif 38 <= hd <= 62:
        nh = 11 / 360
    else:
        return None
    nr, ng, nb = colorsys.hls_to_rgb(nh, l, sat)
    return round(nr * 255), round(ng * 255), round(nb * 255)


def recolor(v):
    def hexrep(m):
        h = m.group(1).lower()
        if h in HEX:
            return '#' + HEX[h]
        t = shift(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))
        return '#%02x%02x%02x' % t if t else m.group(0)
    v = re.sub(r'#([0-9a-fA-F]{6})\b', hexrep, v)

    def rgbrep(m):
        t = (int(m.group(2)), int(m.group(3)), int(m.group(4)))
        n = RGB.get(t) or shift(*t)
        if n:
            return '%s(%d,%d,%d%s' % (m.group(1), n[0], n[1], n[2], m.group(5))
        return m.group(0)
    return re.sub(r'(rgba?)\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(\s*[,)])', rgbrep, v)


def split_decls(body):
    out, cur, depth, q = [], '', 0, ''
    for ch in body:
        if q:
            cur += ch
            if ch == q:
                q = ''
            continue
        if ch in '"\'':
            q = ch; cur += ch; continue
        if ch == '(':
            depth += 1
        elif ch == ')':
            depth -= 1
        if ch == ';' and depth == 0:
            out.append(cur); cur = ''
        else:
            cur += ch
    if cur.strip():
        out.append(cur)
    return out


def blocks(css):
    """Devolve [(prelude, body)] no nível atual, respeitando chaves aninhadas."""
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    res, i, n = [], 0, len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0:
            break
        prelude = css[i:j].strip()
        depth, k, q = 1, j + 1, ''
        while k < n and depth:
            c = css[k]
            if q:
                if c == q:
                    q = ''
            elif c in '"\'':
                q = c
            elif c == '{':
                depth += 1
            elif c == '}':
                depth -= 1
            k += 1
        res.append((prelude, css[j + 1:k - 1]))
        i = k
    return res


def prefix(sel):
    sel = sel.strip()
    if not sel:
        return ''
    if sel.startswith(('html', ':root')):
        return 'html body.lwp.lwp'
    if sel.startswith('body.rlx'):
        return 'html body.lwp.lwp.rlx' + sel[len('body.rlx'):]
    if sel.startswith('body'):
        return 'html body.lwp.lwp' + sel[4:]
    return 'html body.lwp.lwp ' + sel


def emit(rules, wrap=None):
    out = []
    for prelude, body in rules:
        if prelude.startswith('@media') or prelude.startswith('@supports'):
            inner = emit(blocks(body))
            if inner:
                out.append(prelude + '{' + inner + '}')
            continue
        if prelude.startswith('@'):
            continue
        ch = []
        for d in split_decls(body):
            if ':' not in d:
                continue
            p, v = d.split(':', 1)
            nv = recolor(v)
            if nv != v:
                ch.append(p.strip() + ':' + nv.strip().replace('!important', '').strip() + '!important')
        if ch:
            sels = ','.join(prefix(s) for s in prelude.split(',') if prefix(s))
            out.append(sels + '{' + ';'.join(ch) + '}')
    return '\n'.join(out)


def main():
    parts = []
    for f in SRC:
        p = ROOT / f
        if not p.exists():
            continue
        parts.append('/* ' + f + ' */\n' + emit(blocks(p.read_text(encoding='utf-8'))))
    head = '/* GERADO por tools/lwp_skin.py. Não edite à mão: edite o script e rode de novo. */\n'
    extra = (ROOT / 'professor/css/lwp-skin.extra.css').read_text(encoding='utf-8') if (ROOT / 'professor/css/lwp-skin.extra.css').exists() else ''
    OUT.write_text(head + '\n'.join(parts) + '\n/* extras escritos à mão (lwp-skin.extra.css) */\n' + extra, encoding='utf-8')
    print('escrito', OUT, OUT.stat().st_size, 'bytes')


if __name__ == '__main__':
    main()
