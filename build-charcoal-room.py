"""Export reviewed hotspots; game.js preserves original pixels outside them."""
from pathlib import Path
import json
root = Path(__file__).parent
regions = [
 ('rabbit', [410,550,180,175], '兔子的影子多了一隻耳朵', '長耳朵的影子，好像不只兩隻耳朵。'),
 ('house', [640,610,150,155], '小房子的影子多了一根煙囪', '屋頂上，有什麼偷偷冒出頭？'),
 ('tree', [945,590,145,165], '樹影上多了一顆果實', '看看樹影邊緣，多出了一個圓圓的東西。'),
 ('boat', [1100,580,150,155], '帆船的影子多了一面小旗', '船桅頂上，有什麼正在飄？'),
 ('bird', [1195,710,145,175], '小鳥的影子多了一根尾羽', '鳥兒的影子，尾巴好像長了一點。'),
]
diffs=[]
for ident,clip,answer,hint in regions:
 x,y,w,h=clip
 diffs.append(dict(id=ident,x=(x+w/2)/1536*100,y=(y+h/2)/1024*100,w=w/1536*100,h=h/1024*100,location='玩具投在牆上的影子',answer=answer,hint=hint,clip=clip))
config=dict(width=1536,height=1024,original='assets/shadow-charcoal-a.png',edited='assets/shadow-charcoal-b.png',differences=diffs)
(root/'level-005.js').write_text('globalThis.ROOM = '+json.dumps(config,ensure_ascii=False)+';\n',encoding='utf-8')
import runpy
runpy.run_path(str(root/'optimize-images.py'), run_name='__main__')
