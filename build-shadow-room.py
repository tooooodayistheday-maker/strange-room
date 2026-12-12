"""Build identical room pairs, with exactly five authored shadow changes."""
from pathlib import Path
import base64, json
root = Path(__file__).parent
image = base64.b64encode((root/'assets/shadow-room-base.png').read_bytes()).decode()
# Each silhouette occupies a separate rectangle on the clear back wall.
shapes = [
 ('rabbit', 27, 32, '兔子的影子多了一隻耳朵', '看看長耳朵，是不是多出一個？', '<ellipse cx="46" cy="86" rx="27" ry="36"/><circle cx="46" cy="46" r="24"/><ellipse cx="31" cy="13" rx="8" ry="30"/><ellipse cx="60" cy="13" rx="8" ry="30"/>', '<ellipse cx="78" cy="15" rx="8" ry="30"/>'),
 ('house', 40, 30, '小房子的影子多了一根煙囪', '有間小房子，屋頂偷偷長高了。', '<path d="M5 58L48 12 92 58H81V118H17V58Z"/>', '<path d="M66 39V8H79V53Z"/>'),
 ('tree', 53, 29, '樹影上多了一顆蘋果', '樹上的圓圓小東西，剛才就在嗎？', '<path d="M42 120V67H56V120Z"/><circle cx="46" cy="44" r="35"/><circle cx="23" cy="65" r="23"/><circle cx="73" cy="66" r="24"/>', '<circle cx="90" cy="26" r="13"/><path d="M90 17L95 7H99L94 20Z"/>'),
 ('boat', 66, 35, '帆船的影子多了一面小旗', '船桅頂上，有什麼正在飄？', '<path d="M6 100H93L76 122H26Z M47 94V10H52V94Z M42 23L9 87H42Z M58 28V87H92Z"/>', '<path d="M52 10L88 18 52 31Z"/>'),
 ('bird', 78, 30, '小鳥的影子多了一根尾羽', '鳥兒的尾巴，好像有點太熱鬧。', '<ellipse cx="48" cy="77" rx="28" ry="24"/><circle cx="66" cy="49" r="18"/><path d="M79 42L97 50 80 56Z M26 81L3 44 8 88Z M44 97V120H49V97 M60 97V120H65V97Z"/>', '<path d="M25 86L0 71 0 96 32 95Z"/>'),
]
for variant in ('a','b'):
    parts=[f'<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="1024" viewBox="0 0 1536 1024"><image width="1536" height="1024" preserveAspectRatio="none" href="data:image/png;base64,{image}"/>']
    for ident,x,y,answer,hint,shape,extra in shapes:
        parts.append(f'<g transform="translate({x*15.36},{y*10.24}) skewX(-9) scale(1.32,1.48)" fill="#302736" opacity=".83">{shape}{extra if variant=="b" else ""}</g>')
    parts.append('</svg>')
    (root/f'assets/shadow-room-{variant}.svg').write_text(''.join(parts),encoding='utf-8')
diffs=[]
for ident,x,y,answer,hint,*_ in shapes:
    diffs.append(dict(id=ident,x=x+3,y=y+8,w=11,h=22,location='牆上的影子',answer=answer,hint=hint,clip=[int(x*15.36)-40,int(y*10.24)-48,190,260]))
config=dict(width=1536,height=1024,original='assets/shadow-room-a.svg',edited='assets/shadow-room-b.svg',differences=diffs)
(root/'level-005.js').write_text('globalThis.ROOM = '+json.dumps(config,ensure_ascii=False)+';\n',encoding='utf-8')
