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
def throne():
    # Shallow dais, carved high back and a seat projecting beyond the back posts.
    for y,w in [(94,78),(90,68),(86,58)]:
        trim(136-w//2,y,w,7,'857887')
    oval(112,86,48,9,'403144')
    for inset,c in [(0,'462332'),(1,'b87735'),(3,'ffcf74'),(4,'70312e'),(6,'9e2741')]:
        x=136
        w=17-inset
        poly(c,(x-w,85),(x-w,61+inset),(x-9,59+inset),
             (x,51+inset),(x+9,59+inset),(x+w,61+inset),(x+w,85))
    for j in [-1,1]:
        a=136+j*15
        trim(a-2,58,5,28,'95512c')
        poly('f3b44f',(a,51),(a+3,57),(a,61),(a-3,57))
        box(a-1,55,2,3,'ffed98')
    oval(120,79,32,12,'6a2734')
    oval(121,78,30,9,'d4424d')
    box(123,85,26,2,'ffc662')
    for j in [-1,1]:
        a=136+j*17
        trim(a-3,78,7,15,'82402b')
        trim(a-4,89,9,5,'b36c31')
        poly('67332d',(a-4,81),(a+4,81),(a+4-4*j,72),(a-4-4*j,72))
        oval(a-4,76,9,7,'e49d42')
        oval(a-3,76,5,4,'ffdd84')
        box(a-1,81,3,3,'954129')
    poly('ffd675',(136,54),(140,59),(136,64),(132,59))
    box(135,57,3,4,'b32b37')

def side_doors():
    # Cutaway masonry. The corridor floor continues out of view on each side.
    for left in [True,False]:
        def slab(x,y,w,h,c):
            box(x if left else 272-x-w,y,w,h,c)
        for y in range(128,160,8):
            slab(0,y,32,8,'483d50')
            for x in range(0,32,16):
                slab(x,y,15,7,'726579')
                slab(x,y,15,1,'948594')
        for start,end in [(9,128),(160,188)]:
            slab(10,start,22,end-start,'352c40')
            for y in range(start,end-7,8):
                slab(12,y,18,7,'594f65')
                slab(13,y,15,6,'847789')
                slab(14,y,14,1,'b6a49b')
            slab(27,start,3,end-start,'635469')
            slab(14,start,2,end-start,'ac9a94')
            for y in (start,end-6):
                slab(9,y,23,6,'403446')
                slab(10,y,21,3,'b39877')
        # Inner half of the rear column emerges from the wall.
        for y in range(18,65):
            slab(22,y,8,1,'51465a')
            slab(23,y,5,1,'9f9296')
            slab(24,y,2,1,'c6b7a3')
        for y in (16,57,65):
            slab(21,y,13,6,'453749')
            slab(22,y,11,4,'97878a')
            slab(22,y,11,1,'ebbc80')
        slab(0,135,32,18,'582536')
        slab(0,137,32,14,'94283c')
        for y in (138,149):slab(0,y,32,1,'efb762')
        for x in (4,15,26):
            for i in range(-3,4):slab(x+abs(i),144+i,2,1,'f4c778')
        slab(28,128,3,32,'d6b581')
        for y in (127,157):slab(25,y,7,3,'f6cf86')

def ward():
    for x in (48,192):
        trim(x,82,32,49,'6e4535')
        box(x+3,85,26,39,'b89a88')
        trim(x+5,86,22,12,'f1dfbd')
        box(x+3,99,26,26,'366268')
        box(x+4,100,23,20,'49837d')
        box(x+3,100,26,3,'e5cc98')
        for a in (x,x+27):trim(a,119,5,14)
    table(112,66,48)
    for x,c in [(118,'7eaf85'),(127,'e9a43c'),(149,'79a8be')]:
        box(x-1,59,3,7,'ae8973')
        oval(x-4,63,9,10,'473148');oval(x-3,64,7,7,c)
        box(x-2,65,2,3,'fff9da')
    for x in (134,139):oval(x,69,6,6,'f8dfaf')
    for x in (48,208):
        box(x,37,16,6,'fff0bf');box(x+5,32,6,16,'fff0bf')

def garden():
    for x in (56,136,216):
        arch(x,'8acbc0')
        for i in range(24):
            oval(x+rng.randrange(-13,10),rng.randrange(40,59),6,7,rng.choice(['395958','457754','89aa58']))
        trim(x-15,62,31,5,'887879')
    for x in (32,72,101,166,191,232):
        for j in range(4,4+rng.randrange(5,15)):
            a=x+rng.randrange(-3,4)
            oval(a,j*4,5,7,'345553');oval(a+1,j*4,3,4,'8eb357')
    for x,c in [(48,'ffb54b'),(112,'77caff'),(176,'ef829b')]:
        trim(x,96,48,30,'77605b')
        box(x+3,99,42,19,'513536')
        for i in range(65):
            a=x+rng.randrange(3,40);y=rng.randrange(94,115)
            oval(a,y,6,5,rng.choice(['255048','407b48','659647','b0bb52']))
        for i in range(8):
            a=x+6+10*(i%4)+rng.randrange(3);y=92+(i//4)*12+rng.randrange(4)
            box(a,y,1,10,'577836')
            for dx,dy in [(0,-2),(0,2),(-2,0),(2,0)]:oval(a+dx-1,y+dy-1,3,3,c)
            box(a,y,2,2,'fff8be')
    for x in (40,230):
        for i in range(6):oval(x+rng.randrange(-4,5),135+i*4,6,6,'709349')

for room in ['vestibulo','trono','cocina','galeria','consejo','enfermeria','jardin']:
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
        throne()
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
    if room=='vestibulo':side_doors()
    if room=='enfermeria':ward()
    if room=='jardin':garden()
    img.resize((544,416),Image.Resampling.NEAREST).save('assets/room_'+room+'.png')
