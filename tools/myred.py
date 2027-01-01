"""Original 16 px terrain and animated sprites for the road to Myred."""
from PIL import Image,ImageDraw
from random import Random
from math import sin,cos,pi
from pathlib import Path
out=Path(__file__).resolve().parents[1]/'assets'
rng=Random(72)
r=rng.randint
pick=rng.choice
def canvas(w,h):
    global im,g
    im=Image.new('RGBA',(w,h))
    g=ImageDraw.Draw(im)
def save(name): im.save(out/(name+'.png'))
def box(x,y,w,h,c):g.rectangle((x,y,x+w-1,y+h-1),'#'+c)
def oval(x,y,w,h,c):g.ellipse((x-w,y-h,x+w,y+h),'#'+c)
def poly(c,*a):g.polygon(a,'#'+c)
def line(c,*a):g.line(a,'#'+c)
canvas(576,832)
for y in range(832):
    k=min(1,max(0,(560-y)/430))
    box(0,y,576,1,'%02x%02x%02x'%(int(146-69*k),int(166-54*k),int(74+17*k)))
for i in range(6400):
    x,y=r(0,575),r(0,831)
    c=pick(('819744','a7b855','97ac50') if y>405 else ('527b59','638758','416557'))
    oval(x,y,r(2,9),r(1,3),c)
    line('cbd66b' if y>405 else '88a963',x-1,y,x,y+2,x+2,y-1)
    if i%19==0:
        for j in range(4):box(x+r(-6,6),y+r(-5,5),2,2,pick(['f7db83','f4ecd1','e78865']))
# wheat and borders
for x in range(306,511,8):
    for y in range(625,746,5):
        box(x,y,6,6,'a16c40')
        for j in range(4):
            a=x+r(0,5)
            line('d3a547',a,y+4,a+1,y-4)
            box(a,y-r(2,6),2,3,pick(['ffdc71','ecd36a']))
for y in (619,749):
    box(304,y,211,4,'754833');box(304,y,211,1,'cea060')
    for x in range(304,517,16):
        box(x,y-5,4,12,'573e32');box(x,y-5,3,9,'91603d');box(x,y-5,4,2,'e0b376')
# paved road, mill lane and camp spur
def paving(x,y):
    box(x,y,10,6,'796754' if y>295 else '545354')
    box(x+1,y,9,5,pick(['bbaa89','c8af87','ad997b'] if y>295 else ['90877a','827e71','807b74']))
    box(x+2,y,7,1,'dbc599' if y>295 else 'aba396')
for y in range(0,832,6):
    x=200+min(96,max(0,(665-y)*.57))+min(96,max(0,(345-y)*.55))
    for j in range(-4,4):
        if j in (-4,3) and r(0,2):continue
        paving(int(x)+10*j+y%4*2,y)
    if 642<=y<=666 or 498<=y<=516:
        for a in range(100 if y>600 else 300,200 if y>600 else 457,10):paving(a+y%4*2,y)
for i in range(56):
    x,y=r(40,535),r(91,285)
    oval(x,y,13,4,'454f47');oval(x,y,11,3,'658384');box(x-5,y,9,1,'a2b3a5')
# brook and stone bridge
for x in range(576):
    dy=int(6*sin(x/40))
    for j,c in enumerate(['504f3c','907650','ddbd81','367474','438e8d','569f99']):
        box(x,383+dy+j*2,1,69-4*j,c)
for i in range(400):
    x=r(0,575);box(x,390+r(1,53)+int(6*sin(x/40)),r(1,8),1,pick(['80c2af','b1debd','398183']))
for y in range(366,469,6):
    for x in range(261,326,10):paving(x+(y//6%2)*5,y)
for x in (259,325):
    for y in range(362,470,9):
        box(x,y,8,11,'514b50');box(x,y,8,8,'91877a');box(x,y,8,2,'d7c6a5')
    for y in (360,459):
        box(x-2,y,12,16,'5b5048');box(x-2,y,12,9,'baa685');box(x-1,y,10,2,'ebd3a8')
# toll arch
for x in range(0,576,16):
    if 368<=x<416:continue
    for y in range(0,64,8):
        box(x,y,16,8,'3f4146');box(x,y,15,7,pick(['595961','67646a','585a5c']));box(x,y,15,1,'858381')
    box(x,0,12,10,'887f77')
# Open gate with the roadway visible between the two towers.
for y in range(0,64,6):
    for x in range(363,421,10):
        box(x,y,10,6,'504f56');box(x+1,y,9,5,'787678' if y<36 else '948a7b')
        box(x+1,y,7,1,'a39a8b')
for x in (332,418):
    for y in range(0,64,8):
        box(x,y,34,8,'444352')
        for k in (0,17):box(x+k,y,16,7,'716e75');box(x+k,y,16,1,'948a89')
    box(x-3,0,40,7,'514e5a');box(x-3,1,40,2,'ab9983')
    box(x+10,8,14,30,'792f3d')
    poly('792f3d',x+10,37,x+23,37,x+17,45)
    box(x+16,13,2,19,'ffc76a');box(x+12,20,10,2,'ffc76a')
    box(x+13,49,8,10,'5a3a35');box(x+14,46,6,8,'f7a444');box(x+16,47,2,5,'fff09a')
for i in range(9):r(8,16)  # preserve sprite seed
# canvas tent and flour sacks
poly('644733',424,493,444,454,485,458,505,493)
poly('c07a50',444,454,485,458,505,491,464,487)
poly('e0ae79',424,491,444,454,464,491)
poly('49363a',433,491,444,467,454,491)
# Keep the old 52 rows at their original coordinates for existing saves.
old=im
canvas(576,1248)
im.paste(old,(0,0))
state=rng.getstate()
box(0,832,576,416,'92a64a')
for i in range(3300):
    x,y=r(0,575),r(835,1247)
    oval(x,y,r(2,9),r(1,3),pick(['819744','a7b855','97ac50']))
    line('cbd66b',x-1,y,x,y+2,x+2,y-1)
    if i%10==0:box(x,y,2,2,pick(['f7db83','f4ecd1','e78865']))
# Winding eastern footpath along the reed beds
for y in range(848,1170):
    x=int(206+min(1,(y-848)/77)*255-max(0,(y-1080)*1.85)+sin(y/25)*10)
    box(x-12-r(0,3),y,26+r(0,4),1,'b69c61')
    for j in range(4):box(x+r(-12,10),y,r(1,3),1,pick(['e0c47e','a28b52']))
# The old paved road hugs the west shore.
for y in range(834,1248,6):
    x=200-min(65,(y-834)*.9)+min(160,max(0,(y-1085)*1.6))
    for j in range(-3,3):
        if j in (-3,2) and r(0,5)==0:continue
        paving(int(x)+10*j+y%4*2,y)
for j,c in enumerate(['596338','846f47','dcc383','376a63','407f80','519799']):
    oval(303,1007,112-j*3,96-j*3,c)
for i in range(220):
    x,y=r(-92,92),r(-78,78)
    if (x/92)**2+(y/78)**2<1:box(303+x,1007+y,r(2,10),1,pick(['78b8ac','94c7b5','478788']))
for i in range(90):
    a=r(0,628)/100
    x,y=int(303+105*cos(a)),int(1007+89*sin(a))
    if i%4==0:
        oval(x-int(17*cos(a)),y-int(16*sin(a)),5,2,'73974e')
        if i%8==0:box(x-int(17*cos(a)),y-int(16*sin(a))-2,3,2,'fbc6bb')
    else:
        for j in range(6):line(pick(['526c39','809945','b2bb63']),x,y,x+r(-5,5),y-r(4,16))
        box(x,y-15,2,6,'845331')
# Eastern wooden footbridge, outside the camp.
for y in [*range(303,374),*range(462,505)]:
    x=int(416-max(0,366-y)*.84)
    box(x-11-r(0,2),y,23+r(0,3),1,"96885c" if y<400 else "b69c61")
    for i in range(3):box(x+r(-10,9),y,2,1,"cfb783")
for y in range(368,466,6):
    box(399,y,34,6,'593f36');box(399,y,34,5,pick(['af7849','995835','946a49']))
    box(400,y,32,1,'d9a565')
for x in [396,432]:
    box(x,364,4,94,'5e4734')
    for y in range(364,465,23):
        box(x-1,y,6,12,'6a4536');oval(x+2,y,3,2,'dfa365')
rng.setstate(state)
save("myred")
canvas(32,32)
for x,y in [(444,499),(455,495),(457,502)]:
    x-=432;y-=480
    oval(x,y,6,7,'967047');oval(x-1,y-2,5,5,'e6c794');box(x-3,y-9,6,2,'795033');box(x-4,y,8,2,'b45a41')
save('myred_sacks')
canvas(64,80)
oval(32,74,25,5,'374e39')
poly('503c32',19,75,27,64,25,30,41,31,37,62,46,74,33,71)
poly('90603a',24,73,30,59,27,39,34,41,32,65)
for x,y in [(31,49),(15,42),(47,40),(31,31),(16,27),(44,23),(30,14)]:
    for j,c in enumerate(['234438','365737','507535','719038','a2b846']):
        for a in range(12):
            dx=r(-9,9)
            oval(x+dx,y-j*4+5+r(-2,2),r(3,6),r(2,5),c)
    for i in range(24):box(x+r(-10,10),y-r(4,13),2,1,'c3c960')
save('myred_oak')
canvas(80,100)
poly('735346',8,99,19,32,62,32,72,99)
poly('dcc791',10,94,20,34,55,34,60,94)
for y in [40,69,92]:
    box(13,y,53,5,'765039');box(13,y,53,1,'b8834f')
for x in (24,46):box(x,52,7,12,'46383a');box(x,57,7,1,'bc905f')
box(31,76,15,24,'533b31')
for x in range(32,46,3):box(x,78,2,21,'855238')
for y in range(36):
    h=int(y*.98)
    box(40-h,y,2*h+1,1,'753937' if y%5==0 else 'ac5040')
    box(40-h,y,h+1,1,'cf6445' if y%5 else '924338')
box(3,36,74,5,'553734')
save('myred_mill')
canvas(104,104)
for j in range(4):
    box(50,1,4,52,'704932')
    for y in range(3,39,4):box(39,y,13,3,'f3dfaa')
    box(38,1,2,38,'996643')
    im=im.transpose(Image.Transpose.ROTATE_90);g=ImageDraw.Draw(im)
oval(52,52,6,6,'59392f');oval(51,51,4,4,'bd8752')
save('myred_sails')
for beast in ['zorak','darnak']:
    wolf=beast=='zorak'
    dark,mid,lit,fair=('303144','515971','8998a1','d3d1ba') if wolf else ('402c35','764539','ac6841','e39b54')
    sheet=Image.new('RGBA',(640,216))
    for frame in range(24):
        canvas(80,72)
        a=sin(pi*(frame%8)/4)
        lunge=round(9*sin(pi*(frame-8)/7)) if 8<=frame<16 else 0
        y=(40 if wolf else 39)+round(a)-lunge//3
        for x in [32,57,26,51]:
            shift=(3 if x in (32,57) else -2)+(lunge if x>40 else -lunge)
            poly(dark,x-5,y,x+5,y,x+shift+2,64,x+shift-6,64,x+shift-2,59)
            if x in (26,51):poly(mid,x-5,y,x+5,y,x+shift,60,x+shift-2,58)
        if wolf:
            poly(mid,55,y-7,71,y-4,78,y+10+round(a*3),65,y+7,53,y)
            poly(fair,70,y+1,78,y+10+round(a*3),67,y+7)
        else:line(dark,59,y,71,y-8,68,y-13,66,y-10)
        h=12 if wolf else 18
        oval(42,y,23,h,dark);oval(42,y-3,22,h-4,mid)
        poly(lit,22,y-6,35,y-h,54,y-h+2,62,y-6,49,y-10,32,y-4)
        for x in range(26,52,4):poly(mid,x,y-h+4,x+4,y-h-r(0,4),x+6,y-h+6)
        b=y-6+(lunge//2 if wolf else 8)
        poly(dark,10,b,14,b-10,26,b-14,38,b-7,31,b+14,21,b+8,8,b+7,3,b+1)
        poly(mid,5,b,17,b-11,28,b-12,35,b-4,25,b+5,9,b+5)
        poly(lit,9,b,18,b-10,30,b-9,19,b-4)
        poly(dark,18,b-8,26,b-(22 if wolf else 15),27,b-6)
        poly(lit,20,b-9,25,b-(19 if wolf else 13),24,b-9)
        poly(fair,7,b+3,18,b+2,30,b-3,25,b+4,33,b+3,25,b+11,21,b+6,10,b+6)
        box(14,b-5,6,3,dark);box(15,b-4,3,1,'ffca50')
        box(3,b-1,6,4,dark)
        if not wolf:
            box(2,b-2,6,7,'b16a55')
            poly('fff0bd',17,b+5,11,b+6,7,b+2,7,b-6,11,b+1)
        if frame==0:save(beast)
        if frame>=20:
            im=im.rotate((frame-19)*12,center=(40,46))
            im=im.resize((80,72-(frame-19)*7),Image.Resampling.NEAREST)
        sheet.alpha_composite(im,(frame%8*80-lunge+(4 if frame in (16,17) else 0),frame//8*72+72-im.height))
    sheet.save(out/('hd_'+beast+'.png'))
