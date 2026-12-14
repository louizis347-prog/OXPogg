"""Troca azul/amarelo da landing por esmeralda/rosa (mesma paleta do Universo). Uso: python3 tools/landing_recolor.py"""
import re, colorsys, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
FILES = ['css/landing-pop.css','css/landing-five.css','css/landing-play.css','css/landing-ld.css','index.html']
HEX = {'14183a':'12352e','2b3160':'1a4239','4a527f':'4d6a62','fff3d6':'ecfaf4','ffc93c':'ff7b9c','ffe08a':'ffc7d9',
 'ffe14d':'ff9bb8','0b7c88':'0c7d6f','0b5f69':'09574d','0e2f3a':'12352e','16212f':'12352e','4a6472':'4d6a62',
 'e8890c':'d43a74','ffb627':'ff7b9c','ffd37a':'ffb3c9','ffc24a':'ff7b9c','ffd24a':'ff9bb8','ffe3a0':'ffd0de','ffd36b':'ffb3c9',
 'fff4d6':'ffeaf1','fff1c2':'ffe0ea','f28a0b':'d43a74','e8ecff':'e3faf0','eef2ff':'e8f7f1','1b1100':'12352e'}
def shift(r,g,b):
    h,l,s=colorsys.rgb_to_hls(r/255,g/255,b/255); hd=h*360
    if colorsys.rgb_to_hsv(r/255,g/255,b/255)[1]<0.12: return None
    if 185<=hd<=262: nh=168/360
    elif 38<=hd<=62: nh=345/360
    else: return None
    a=colorsys.hls_to_rgb(nh,l,s); return tuple(round(x*255) for x in a)
def hexrep(m):
    h=m.group(1).lower()
    if h in HEX: return '#'+HEX[h]
    t=shift(int(h[0:2],16),int(h[2:4],16),int(h[4:6],16)); return '#%02x%02x%02x'%t if t else m.group(0)
def rgbrep(m):
    t=shift(int(m.group(2)),int(m.group(3)),int(m.group(4)))
    return '%s(%d,%d,%d%s'%(m.group(1),*t,m.group(5)) if t else m.group(0)
for f in FILES:
    p=R/f; s=p.read_text(encoding='utf-8')
    s=re.sub(r'#([0-9a-fA-F]{6})\b',hexrep,s)
    s=re.sub(r'(rgba?)\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(\s*[,)])',rgbrep,s)
    # a regra de botão rosa que eu tinha posto no index já usa a paleta nova
    p.write_text(s,encoding='utf-8')
