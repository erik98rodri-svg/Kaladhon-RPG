"""Arthanys exploration sprites. Four resting poses, twelve walking poses per row."""
from PIL import Image,ImageDraw
from math import sin,cos,pi
# row, tunic, hair, complexion
cast=[
 ('king','922e47','eacda9','d18b62'),('guard','486381','533634','b87450'),
 ('merchant','b06035','683839','b67550'),('warrior','687d95','984928','db9268'),
 ('mage','4b5195','e4c49c','98604b'),('lizard','657d90','b94736','628953'),
 ('guest','366785','603332','d18b5c'),('baker','b45336','704036','d78f60'),
 ('courier','387869','462b36','a2634c'),('weaver','894670','bb673a','df9e6d'),
 ('porter','947037','493134','986049'),('apprentice','436593','754631','c38356')]
sheet=Image.new('RGBA',(16*48,len(cast)*64))
def shade(c,k):
    return tuple(min(255,max(0,int(v*k+b*(1-k)))) for v,b in zip(bytes.fromhex(c),(32,24,44)))
def oval(x,y,w,h,c,k=1):
    d.ellipse((x-w,y-h,x+w,y+h),fill=shade(c,k))
def ball(x,y,w,h,c):
    oval(x,y,w,h,c,.38);oval(x,y-1,w-1,h-1,c)
    oval(x-w//3,y-h//2,max(1,w//3),max(1,h//4),c,1.35)
def poly(c,*pts,k=1):d.polygon(pts,fill=shade(c,k))
def line(c,a,b,width,k=1):d.line([a,b],fill=shade(c,k),width=width)
def limb(a,b,c,width):
    line(c,a,b,width,.48);line(c,(a[0]-1,a[1]),(b[0]-1,b[1]),width-3)
    line(c,(a[0]-2,a[1]),(b[0]-2,b[1]),1,1.35)
gold='edb75c';boot='774436';white='ffebba';dark='413047'
for row,(job,coat,hair,skin) in enumerate(cast):
 for f in range(16):
    im=Image.new('RGBA',(48,64));d=ImageDraw.Draw(im)
    side=f>=4
    phase=(f-4)*pi/6
    step=sin(phase) if side else 0
    lift=round(2*abs(step)) if side else [0,-1,0,0][f]
    y=lift+(0 if job in ('king','warrior','lizard') else 2)
    x=24
    d.ellipse((6,56,42,63),fill='#271a3290')
    if job=='lizard':
        poly(skin,(23,38),(11,51),(2,49),(9,56),(26,54),k=.65)
        line(skin,(10,52),(22,41),3)
    for s in (-1,1):
        a=(24+s*(2 if side else 6),40+y)
        b=(a[0]+round(step*s*7),58-(round(max(0,s*cos(phase))*4) if side else 0))
        knee=(a[0]+(3 if side else 0)+round(step*s*4),48+y)
        limb(a,knee,dark,9);limb(knee,b,boot,8)
        ball(b[0]+(2 if side else 0),b[1],5,3,boot)
    if job in ('mage','weaver','king','baker'):
        poly(coat,(15,33+y),(33,33+y),(39,55),(24,57),(9,55),k=.6)
        poly(coat,(19,37),(29,37),(32,54),(15,54))
        line(gold,(11,54),(37,54),2)
    ball(24,33+y,12,14,coat)
    if job in ('merchant','courier','porter'):
        limb((16,24+y),(32,40+y),boot,6)
    if job=='baker':
        poly(white,(19,28+y),(29,28+y),(33,52),(15,52),k=.89)
    line(boot,(13,39+y),(35,39+y),5,.65)
    ball(25,39+y,3,3,gold)
    for s in (1,-1):
        ax=24+s*(5 if side else 11)
        end=(ax-round(step*s*8),41+y)
        limb((ax,27+y),end,coat,8)
        ball(ax,28+y,6,6,coat)
        ball(*end,4,5,skin)
        line(gold,(end[0]-3,end[1]-4),(end[0]+3,end[1]-4),2)
    ball(24,24+y,10,4,'a33b37' if job in ('guard','lizard','warrior') else white)
    X=24+3*side;Y=15+y
    if job=='lizard':
        for i in range(5):poly(hair,(12+i*4,Y-5),(9+i*4,Y-12),(20+i*4,Y-6))
        ball(23,Y,11,10,skin);ball(33,Y+4,10,5,skin)
        line('d4b568',(26,Y+9),(39,Y+8),3)
        oval(28,Y-1,4,3,gold);oval(29,Y-1,1,3,dark);oval(39,Y+3,1,1,dark)
        line(dark,(28,Y+6),(42,Y+6),1)
        poly(gold,(4,31),(19,31),(18,45),(12,51),(5,45))
        poly('923648',(6,33),(17,33),(16,44),(12,48),(7,44))
        oval(12,39,3,4,gold)
    else:
        ball(24,Y-1,11,11,hair)
        ball(X,Y+1,9,9,skin)
        for k in (-4,4):
            if side and k==-4:continue
            oval(X+k,Y+1,1,1 if f==3 else 2,dark)
            if f!=3:oval(X+k,Y,0,0,white)
        line(hair,(X-2,Y+6),(X+2,Y+6),1,.6)
        if job in ('king','guest','merchant','porter'):
            poly(hair,(X-9,Y+2),(X-4,Y+5),(X+4,Y+5),(X+9,Y+2),(X+6,Y+10),(X,Y+13),(X-7,Y+10),k=.83)
            line(dark,(X-2,Y+7),(X+2,Y+7),1)
        for i in range(4):ball(16+i*5,Y-7+(i==0)*3,5,4,hair)
        if side:oval(18,Y,5,7,hair)
        if job in ('guard','merchant','baker','courier','mage'):
            cap={'baker':white,'merchant':'a53838'}.get(job,coat)
            ball(24,Y-7,12,7,cap)
            line(gold,(12,Y-4),(37,Y-4),2)
            if job=='guard':limb((24,Y-14),(24,Y-1),gold,4)
            if job=='mage':poly(coat,(13,Y-5),(19,0),(34,Y-7))
        if job=='king':
            poly(gold,(13,1),(20,6),(24,0),(29,6),(35,1),(34,11),(14,11))
            oval(24,7,2,3,'b62c3f')
        if job=='guest':
            a=31-(4 if f==1 else 0)
            limb((34,39),(36,a),skin,7);limb((36,a+4),(36,a-4),gold,10)
            oval(36,a-5,5,2,white)
        if job=='weaver':ball(14,Y-6,5,6,hair)
    sheet.paste(im,(f*48,row*64))
sheet.save('assets/people.png')
