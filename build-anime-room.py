"""Create the five verified edit regions for the original anime hobby bedroom."""
from pathlib import Path
import json
regions=[
 ('clock',[701,85,140,150],'時鐘少了一根短指針','上方的時鐘，是不是少說了一點時間？','後方牆面'),
 ('robot',[1210,160,300,270],'右側機器人的裝甲顏色不同','最高大的那位收藏品，換了一身裝甲。','右側展示架'),
 ('mug',[710,505,90,80],'桌上的杯子變色了','模型還沒完成，喝水的杯子先變了。','電腦桌'),
 ('cushion',[1100,630,280,215],'床上的靠墊顏色不同','從桌前轉身，看看休息的地方。','右下方床鋪'),
 ('ornament',[309,258,107,124],'展示櫃旁的星星變成月亮','玻璃櫃前，懸著哪一片夜空？','左側玻璃展示櫃'),
]
diffs=[]
for ident,clip,answer,hint,location in regions:
 x,y,w,h=clip
 diffs.append(dict(id=ident,x=(x+w/2)/1536*100,y=(y+h/2)/1024*100,w=w/1536*100,h=h/1024*100,clip=clip,answer=answer,hint=hint,location=location))
config=dict(width=1536,height=1024,original='assets/anime-room-a.png',edited='assets/anime-room-b.png',differences=diffs)
(Path(__file__).parent/'level-006.js').write_text('globalThis.ROOM = '+json.dumps(config,ensure_ascii=False)+';\n',encoding='utf-8')
import runpy
runpy.run_path(str(Path(__file__).parent/'optimize-images.py'), run_name='__main__')
