"""Original 272x208 castle pixel tiles. Run with Pillow from the project root."""
from PIL import Image,ImageDraw
from random import Random

def box(x,y,w,h,c):
    pen.rectangle((x,y,x+w-1,y+h-1),'#'+c)
def oval(x,y,w,h,c):
    pen.ellipse((x,y,x+w-1,y+h-1),'#'+c)
def poly(c,*xy):
    pen.polygon(xy,'#'+c)
def trim(x,y,w,h,c='a16a42'):
    box(x,y,w,h,'36253a')
    box(x+1,y+1,w-2,h-3,c)
    box(x+1,y+1,w-2,1,'ebbb77')
    box(x+2,y+h-2,w-4,1,'643b39')
def pillar(x):
    oval(x-13,68,29,9,'413745')
    for dx,w,c in [(-7,14,'494055'),(-6,10,'8b8290'),(-5,3,'bfb1a5'),(1,2,'726777')]:
        box(x+dx,18,w,48,c)
    for y in [10,16,57,64]:
        trim(x-10,y,20,7,'857887')
def arch(x,c='221f33'):
    oval(x-19,19,39,39,'393148')
    oval(x-18,20,37,37,'b4a195')
    oval(x-14,24,29,30,c)
    box(x-14,38,29,28,c)
    for a in [-19,15]:
        box(x+a,37,5,30,'9f9094')
        for y in [35,60]:trim(x+a-1,y,7,6,'887780')
    trim(x-4,18,8,9)
    trim(x-15,64,31,5,'82727a')
def banner(x):
    poly('482338',x-11,14,x+12,14,x+12,51,x,61,x-11,51)
    poly('922438',x-10,15,x+10,15,x+10,49,x,58,x-10,49)
    for i in [-8,7]:box(x+i,16,1,33,'ffba59')
    trim(x-13,13,26,4)
    poly('ffcd6d',x,22,x+2,31,x+7,34,x+2,36,x,46,x-2,36,x-7,34,x-2,31)
def arms(x,y):
    # Circular gold rim, four elemental medallions and a central flared cross.
    for r,c in [(22,'482330'),(21,'e69541'),(19,'744536'),(18,'f4dab0')]:
        oval(x-r,y-r,2*r+1,2*r+1,c)
    for dx,dy,c in [(0,-11,'21496a'),(-11,0,'aa3823'),(11,0,'255440'),(0,11,'7797ae')]:
        oval(x+dx-6,y+dy-6,13,13,c)
        if dx:
            a=x+dx
            box(a,y-3,1,8,'fff1be')
            for n in [-1,1]:
                poly('ffdf98',a,y+1,a+n*4,y-3,a+n*3,y,a,y+2)
        else:
            a=y+dy
            poly('f58a26',x,a-5,x+3,a+1,x+1,a+4,x-2,a+3,x-3,a,x-1,a-1)
            box(x-1,a,2,3,'ffeb92')
    for v in range(-5,6):
        w=1+(abs(v)==5)
        box(x-w,y+v,w*2+1,1,'db8423');box(x+v,y-w,1,w*2+1,'db8423')
def table(x,y,w):
    for i in [x+3,x+w-8]:trim(i,y+10,6,16)
    trim(x,y,w,20,'754337')
    for j in range(3):box(x+2,y+2+j*5,w-4,4,'a6633e')
def candle(x,y):
    box(x-3,y,7,2,'e6a14c');box(x-1,y-7,3,7,'ffe2a6')
    oval(x-2,y-13,5,7,'ff9229');box(x,y-11,1,4,'fffbd5')
def king():
    for y,w in [(93,84),(87,76),(81,68)]:trim(136-w//2,y,w,9,'978697')
    trim(119,49,34,41,'bd8138');trim(122,51,28,36,'812037')
    for x in [118,150]:
        trim(x,47,5,40);oval(x-1,45,7,7,'ffc957')
    poly('4c162d',120,89,123,69,136,62,149,69,152,89)
    box(128,70,16,18,'392445')
    for dx in [-1,1]:
        x=136+dx*10
        oval(x-5,67,10,10,'f3e7d4');box(x-3,75,7,10,'bc3045')
        box(x-2,79,5,4,'e0a16c');box(x-2,68,2,3,'65536a')
        trim(x-5,83,10,8)
        box(133+dx*4,85,6,5,'322238')
    oval(128,57,17,17,'e4aa74')
    box(130,62,13,2,'783a33')
    for x in [131,139]:box(x,64,3,2,'302034')
    poly('beb0a1',128,63,131,67,136,69,142,67,144,63,143,72,136,78,129,72)
    box(134,68,5,1,'612e32')
    poly('ffd366',128,60,126,51,132,55,136,49,140,55,146,51,144,60)
    box(128,58,17,2,'d38a35');box(135,55,3,4,'ca2740')
    oval(134,77,5,5,'ffc84c');box(136,78,2,2,'3c90a1')

for room in ['vestibulo','trono','cocina','galeria','consejo']:
    rng=Random(81)
    img=Image.new('RGB',(272,208),'#151523')
    pen=ImageDraw.Draw(img)
    box(16,12,240,180,'3a3042')
    for j in range(15):
        for x in range(17-(j%2)*12,255,24):
            a=max(17,x);w=min(255,x+24)-a
            y=61+j*8
            box(a,y,w-1,7,rng.choice(['71667a','817381','72697b','786879']))
            box(a,y,w-1,1,'a6979a')
            box(a+3,y+3,4,1,'897d8b')
    for j in range(7):
        for x in range(16-j%2*14,256,28):
            a=max(x,16)
            box(a,10+j*8,min(x+28,256)-a-1,7,rng.choice(['494056','554e64','60556a']))
            box(a,10+j*8,min(x+28,256)-a-1,1,'756b7d')
    for x in [16,240]:trim(x,55,16,128,'665971')
    for x in [16,154]:trim(x,176,102,12,'65566a')
    trim(118,178,36,7,'83758b')
    trim(13,6,246,9,'594e64')
    for x in [24,248]:pillar(x)
    if room in ('trono','vestibulo'):
        box(113,64,46,114,'4b2439')
        box(115,64,42,114,'982339')
        for x in [117,121,150,154]:box(x,65,1,112,'e4a654')
        for y in range(74,175,16):
            poly('b73441',136,y-6,142,y,136,y+6,130,y)
            box(135,y-1,3,3,'d9874b')
    for x in [56,136,216]:
        if room=='vestibulo' or (room=='galeria' and x==136):arch(x)
        elif room=='cocina':
            arch(x,'392438')
            for a in range(x-11,x+12,5):
                oval(a-2,44+rng.randrange(7),6,14,'fd7c2d')
                oval(a-1,53,4,7,'ffdd66')
            trim(x-16,59,32,6,'635262')
        elif x!=136:
            arch(x,'375372')
            for a in [-9,-3,3,9]:
                box(x+a,32+abs(a)//2,3,21,'84bfcd')
                box(x+a,39,3,3,'ffdb8c')
            box(x-14,45,29,2,'c29458')
        else:arms(x,33)
    for x in [91,181]:
        banner(x)
        candle(x,68)
    if room=='trono':
        king()
        for x in [48,208]:
            table(x,125,16);candle(x+8,127)
    if room=='cocina':
        for x in [48,176]:
            table(x,110,48)
            for a in range(x+6,x+43,10):
                oval(a-4,111,10,8,'5b302c')
                oval(a-4,109,9,7,rng.choice(['fcac4c','de5340','91aa58']))
                box(a,108,3,2,'dfefa0')
        oval(121,53,31,17,'302838');oval(122,51,29,9,'898098');oval(124,53,25,6,'cd6632')
    if room=='galeria':
        for x in [56,216]:
            trim(x-9,118,18,15,'887787')
            poly('c8aa77',x-9,92,x+9,92,x+8,110,x,119,x-8,110)
            poly('334968',x-7,94,x+7,94,x+6,109,x,116,x-6,109)
            box(x-1,96,3,15,'f4c578');box(x-6,101,13,2,'f4c578')
    if room=='consejo':
        table(79,98,114)
        trim(101,94,70,22,'e4bd7d')
        poly('738154',105,99,124,96,132,101,153,97,167,106,141,111,125,107,117,112)
        for x in [91,180]:candle(x,102)
        for x in [117,125,152]:box(x,100,2,5,'9f2c30')
    img.resize((544,416),Image.Resampling.NEAREST).save('assets/room_'+room+'.png')
