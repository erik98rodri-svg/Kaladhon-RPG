"""Generate half-scale pixel environments for Phaser. Run from repository root."""
from PIL import Image, ImageDraw
import random
from pathlib import Path

for kind, accent, trim in [('posada','963f37','db7953'),('archivo','354e80','648bbb'),('lonja','22635c','4baba0')]:
    rng=random.Random(44)
    art=Image.new('RGB',(272,208),'#161524')
    d=ImageDraw.Draw(art)
    def rect(x,y,w,h,color):
        d.rectangle((x,y,x+w-1,y+h-1),'#'+color)
    def plank(x,y,w,h,c='965839'):
        rect(x,y,w,h,'442736')
        rect(x+1,y+1,w-2,h-3,c)
        rect(x+1,y+1,w-2,1,'cd8951')
        rect(x+2,y+h-2,w-4,1,'66393a')
    def book(x,y):
        rect(x,y,14,9,'794135')
        for k in (0,7):
            rect(x+k,y-1,6,8,'f4d8a0')
            for j in (1,3,5): rect(x+k+1,y+j,4,1,'b68a62')
    def gem(x,y,r,c):
        d.polygon([(x-r,y),(x,y-r),(x+r,y),(x,y+r)],fill='#'+c)
    rect(24,18,224,170,'352638')
    for j in range(14):
        for x in range(28-(j%2)*16,243,32):
            a=max(28,x);w=min(244,x+32)-a
            y=59+j*9
            rect(a,y,w-1,8,rng.choice(['84533f','905f47','99674a','895741']))
            rect(a,y,w-1,1,'ae7956')
            for _ in range(4):rect(a+rng.randrange(w-6),y+rng.randrange(2,8),5,1,'75493e')
    for j in range(6):
        for x in range(24-(j%2)*16,245,32):
            a=max(24,x);w=min(248,x+32)-a
            rect(a,15+8*j,w-1,7,rng.choice(['615468','51495f','655968']))
            rect(a,15+8*j,w-1,1,'877481')
    for x in (24,98,162,236):
        plank(x,12,12,55)
        for y in (18,52):plank(x-2,y,16,6)
    plank(21,8,230,9)
    for x in (24,236):plank(x,66,12,118)
    for x in (21,155):plank(x,176,96,12)
    for x in (118,124,130,136,142,148):plank(x,177,6,15)
    for x in (54,124,194):
        d.ellipse((x,21,x+23,44),fill='#332944')
        rect(x,33,24,21,'332944')
        for k in (3,13):
            rect(x+k,30,8,21,'6796bd')
            rect(x+k,32,8,9,'a0d4dd')
            rect(x+k,39,8,2,'433951')
        plank(x-2,50,28,5)
    for x in (104,168):
        rect(x-2,44,4,8,'492733')
        gem(x,43,5,'ed7c36');gem(x,44,3,'ffeb9c')
    for i,c in [(0,'502f36'),(2,accent),(5,'ecc381'),(6,accent),(9,trim),(10,accent)]:
        rect(108+i,64+i,56-i*2,111-i*2,c)
    for y in range(74,170,9):
        for x in (115,156):gem(x,y,2,'efc278')
    for r,c in [(17,trim),(14,accent),(10,'f4c27a'),(8,accent),(4,trim)]:gem(136,119,r,c)
    for x in (39,178):
        rect(x-2,66,59,32,'51313a')
        if kind=='archivo':
            for j in (27,39,51):
                for a in range(x,x+52,4):
                    h=rng.randint(6,10)
                    rect(a,j+10-h,3,h,rng.choice(['a05541','c5a052','496876','43796a']))
                    rect(a,j+8,3,1,'f3bf74')
                plank(x-2,j+10,56,4)
        if kind=='posada' and x==39:
            for a in (40,69):
                plank(a,44,24,52)
                rect(a+2,49,20,38,'deb98b');rect(a+4,50,16,9,'ffebbd')
                rect(a+2,61,20,26,accent);rect(a+2,63,20,3,trim)
                gem(a+12,75,5,trim);plank(a-1,86,26,7)
        else:
            plank(x,68,55,26)
            for y in (67,74,81):plank(x-2,y,59,7)
            book(x+20,73)
            for a in (x+5,x+43):
                rect(a,68,5,9,'e4b770');gem(a+2,66,3,'fff7ae')
            if kind=='lonja':
                for a in range(x,x+54,18):
                    plank(a,49,17,17)
                    for k in range(12):rect(a+k+2,51+k,2,1,'dda565')
                    rect(a,54,17,2,'57404a')
        gem(x+30,91,4,'ffdd84')
    art.resize((544,416),Image.Resampling.NEAREST).save(Path('assets')/('room_'+kind+'.png'))
