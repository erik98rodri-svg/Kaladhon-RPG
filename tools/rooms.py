"""Generate half-scale pixel environments for Phaser. Run from repository root."""
from PIL import Image, ImageDraw
import random
from pathlib import Path

for kind in ('posada','archivo','lonja','casa','taberna'):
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
    def barrel(x,y):
        rect(x+1,y+3,16,19,'512e31')
        for k in range(4):rect(x+2+k*4,y+3,3,17,['88422b','b76736','9a492d','613437'][k])
        for h in (6,16):
            rect(x,y+h,18,3,'393141');rect(x+2,y+h,11,1,'9e9790')
        d.ellipse((x,y,x+17,y+6),fill='#613a32',outline='#e6a759')
    def bottle(x,y,col):
        rect(x+2,y,2,7,col);rect(x,y+5,6,8,col)
        rect(x+1,y+6,1,5,'edca80');rect(x+2,y,2,2,'d89e53')
    def bed(x,y,color):
        plank(x,y,25,48)
        rect(x+2,y+4,21,36,'dab694');rect(x+4,y+5,17,8,'ffebce')
        rect(x+2,y+15,21,24,color)
        for dx in (4,8,18):rect(x+dx,y+17,1,22,'542f4c')
        rect(x+2,y+16,21,2,'f6bd75');plank(x-1,y+39,27,7)
    def table(x,y,w):
        rect(x,y+11,w,12,'4a2a2a')
        for i in range(3):plank(x,y+i*6,w,7,'ae6538')
    def hearth(x):
        rect(x,16,32,73,'54404a')
        for j in range(6):
            for k in range(3):
                rect(x+11*k,17+j*7,10,6,rng.choice(['796373','846f70','9a8277']))
        plank(x-4,54,40,7);rect(x+5,63,22,22,'392133')
        for i in range(9):
            h=rng.randint(8,18)
            gem(x+8+i*2,83-h//2,5,'c74428')
            gem(x+8+i*2,80,4,'ff9b35')
        for i in (9,15,21):gem(x+i,80,3,'fff097')
        plank(x-2,85,36,6)
    def mug(x,y):
        rect(x+5,y+2,4,5,'ebc889');rect(x,y,6,9,'ac5725')
        rect(x+1,y,2,8,'ed9c37');rect(x-1,y,8,3,'fff1cb')
    def shelf(x,books=False):
        for j in (28,43):
            rect(x,j,53,14,'4c2b31')
            for i in range(0,49,4 if books else 8):
                col=rng.choice(['a05541','c5a052','467876','6a854d'])
                if books:
                    h=rng.randint(7,12)
                    rect(x+i,j+13-h,3,h,col);rect(x+i,j+10,3,1,'f3bf74')
                else:bottle(x+i,j,col)
            plank(x-1,j+13,55,4)
    if kind=='posada':
        bed(40,47,'854344');bed(69,47,'854344')
        hearth(203);table(177,70,25);book(181,74)
    if kind=='archivo':
        for x in (40,180):shelf(x,True)
        table(38,70,58);book(63,73)
        for x in (181,196,211):
            for i in range(5):rect(x,87-4*i,14,3,rng.choice(['c49253','813c3e','485975']))
        bottle(46,66,'3b3856')
    if kind=='lonja':
        shelf(40);table(36,69,60)
        for x,col in [(41,'a03938'),(56,'eebe4b'),(71,'87ad56')]:
            for i in range(8):gem(x+rng.randrange(11),70+rng.randrange(9),3,col)
        for x in (180,199,217):barrel(x,47)
        for x in (178,198,216):
            plank(x,69,19,23)
            for i in range(15):rect(x+i+2,72+i,2,2,'d69352')
        book(196,74)
    if kind=='casa':
        hearth(42);table(74,70,20);mug(79,72)
        bed(207,45,'40647b');table(177,66,28);book(186,69)
        table(48,127,33);mug(53,130);book(63,133)
        for x in (52,68):plank(x,151,11,9)
    if kind=='taberna':
        shelf(39);table(36,70,60)
        for x in (43,69,80):mug(x,73)
        bottle(55,63,'507e55')
        hearth(178);barrel(212,52);barrel(215,73)
        for x in (48,192):
            for y in (114,151):plank(x+7,y,19,9)
            table(x,126,32);mug(x+5,129);mug(x+22,132)
            d.ellipse((x+11,133,x+21,140),fill='#d4c098')
            gem(x+16,136,3,'ab5037')
    # Ambient occlusion at walls and pools of lamplight.
    from math import hypot
    for y in range(10,177):
        for x in range(25,247):
            light=sum(max(0,1-hypot(x-a,y-b)/50)**2 for a,b in [(104,45),(168,45)]+
                      {'taberna':[(194,80)],'posada':[(219,80)],'casa':[(58,80)]}.get(kind,[]))
            shade=min(1,.63+min(x-25,246-x,177-y)*.018)
            art.putpixel((x,y),tuple(min(255,int(v*shade+light*k)) for v,k in zip(art.getpixel((x,y)),(101,48,9))))
    art.resize((544,416),Image.Resampling.NEAREST).save(Path('assets')/('room_'+kind+'.png'))

# Original people sprites. Coordinates in world pixels.
for guard in (True,False):
    art=Image.new('RGBA',(36,36))
    d=ImageDraw.Draw(art)
    def block(x,y,w,h,c):d.rectangle((x,y,x+w-1,y+h-1),'#'+c)
    d.ellipse((5,30,31,35),fill='#30142780')
    if guard:
        for i in range(12):
            block(21+i,24+i//3,3,6-i//2,'32514b')
            block(21+i,23+i//3,2,2,'70954e')
    for x in (11,20):
        block(x,24,5,9,'412b39');block(x-1,31,7,3,'533539');block(x,28,5,1,'e8a65c')
    block(10,13,16,14,'7d3035' if guard else '325671')
    for x in (7,24):
        block(x,15,5,10,'503541');block(x,22,4,4,'639962' if guard else 'de9056')
        block(x-1,14,7,6,'576276' if guard else '426d8c');block(x,14,6,2,'c7c7bd' if guard else '80a4a8')
    block(11,23,14,3,'5f3630');block(16,23,4,3,'fec157')
    if guard:
        for y in (16,19):
            block(13,y,10,3,'596378');block(14,y,8,1,'9fb2bc')
        gem(18,18,2,'ffce67')
        for i in range(5):gem(13+i*3,5+i,3,'b25d35')
        block(10,5,13,10,'37674f');block(10,5,11,6,'799945')
        block(4,10,15,5,'598655');block(5,14,13,2,'dab46f')
        block(5,13,11,1,'32403c');block(6,10,2,1,'273339')
        block(12,7,5,3,'ffd54a');block(14,7,1,3,'341d27')
        block(24,18,8,12,'b87d36');block(25,19,6,9,'903538');gem(28,23,2,'ffd779')
    else:
        block(12,4,12,12,'ba6845');block(15,6,10,8,'f4b77a')
        block(11,3,13,5,'5d352c');block(13,2,8,2,'975532');block(11,6,4,7,'773d2e')
        block(16,9,2,2,'433044');block(22,9,2,2,'433044')
        block(15,13,9,4,'783f2d');block(18,13,4,1,'ed965d')
        block(14,17,9,2,'e6c6a0');mug(24,16)
    art.save('assets/'+('royal_lizard' if guard else 'tavern_guest')+'.png')
