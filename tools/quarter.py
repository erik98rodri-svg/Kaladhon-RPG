"""Generate Myred's street, tavern and matching solid rectangles."""
from pathlib import Path
from random import Random
from PIL import Image,ImageDraw
import json
root=Path(__file__).resolve().parents[1]
rng=Random(81)
pick,r=rng.choice,rng.randint
rooms={}
def start(name,w,h):
    global img,d,blocks
    img=Image.new("RGB",(w*16,h*16),"#302d39")
    d=ImageDraw.Draw(img)
    blocks=[]
    rooms[name]=dict(width=w,height=h,blocks=blocks)
def rect(x,y,w,h,c):d.rectangle((x,y,x+w-1,y+h-1),'#'+c)
def line(c,*pts):d.line(pts,'#'+c)
def oval(x,y,w,h,c):d.ellipse((x-w,y-h,x+w,y+h),'#'+c)
def save(name):img.save(root/'assets'/(name+'.png'))
def lamp(x,y):
    rect(x-4,y-6,9,14,'423035')
    rect(x-3,y-4,7,10,'bd6b39')
    rect(x-2,y-3,5,7,'ffd275')
    rect(x-1,y-2,2,5,'fff3b0')
    rect(x-5,y-6,11,2,'906044')
def house(a,b,w,h,inn=False):
    blocks.append([a,b,w,h])
    x,y=a*16,b*16
    w,h=w*16,h*16
    base=y+h
    rect(x,base,w,5,'444452')
    rect(x,y,w,h,'473c42')
    rect(x+3,y+3,w-6,h-7,pick(['88736b','807373','776971','74717a']))
    for i in range(w):
        rect(x+r(4,w-8),base-r(8,38),4,2,pick(['716267','928075']))
    for j in [3,w-7,w//2-14,w//2+10]:
        rect(x+j,base-40,4,38,'49383b')
        rect(x+j,base-40,1,37,'a07a57')
    for j in (14,w-26):
        rect(x+j-2,base-30,16,21,'41363b')
        for k in range(2):
            for m in range(2):rect(x+j+7*k,base-28+8*m,5,6,pick(['eeb367','ffda88','a96240','56515b']))
        rect(x+j-4,base-11,20,3,'b48863')
    roof=pick([['394457','465367','59647a'],['483d4b','5b4b5c','756070'],['354650','455960','617377']])
    for j in range(0,h-37,5):
        edge=max(0,10-j//2)
        rect(x+edge,y+j,w-edge*2,6,'302d3b')
        for k in range(edge+1,w-edge-6,7):
            rect(x+k,y+j,6,4,pick(roof))
            rect(x+k,y+j,5,1,roof[2])
    rect(x,base-39,w,4,'392f39')
    cx=x+w//2
    oval(cx,base-20,10,10,'352e36')
    rect(cx-10,base-20,21,20,'352e36')
    for k in range(-8,9,4):rect(cx+k,base-22,3,21,'744c3c')
    for k in [6,18]:rect(cx-8,base-k,18,2,'443238')
    rect(cx+5,base-12,2,2,'e6b064')
    lamp(cx-17,base-18)
    if inn:
        rect(cx-10,base-21,21,21,'34232d')
        rect(cx-13,base-2,27,3,'c29268')
        rect(cx+13,base-40,29,3,'bf9969')
        rect(cx+19,base-37,20,22,'523133')
        rect(cx+21,base-35,16,18,'923f36')
        oval(cx+33,base-26,3,4,'ffd488')
        rect(cx+24,base-30,8,10,'dda342')
        rect(cx+23,base-31,10,3,'ffebc1')
    # Dormers, chimney stacks, closed shutters and ivy.
    if (a+b)%3 or inn:
        j=x+18 if a%2 else x+w-30
        rect(j,y+5,12,22,'403b43')
        for k in range(5):rect(j+1,y+6+k*4,9,3,pick(['926858','795e55']))
        rect(j-2,y+3,16,5,'615560');rect(j-2,y+3,16,1,'b5a38c')
    if h>68 and (a+b)%4!=0 or inn:
        for j in ([cx-24,cx+24] if inn else [cx]):
            rect(j-10,y+18,21,17,'463741')
            for k in range(13):
                rect(j-k,y+6+k,k*2+1,1,'8d6252')
                rect(j-k,y+5+k,2,2,'be8d63')
            for u in (-6,1):rect(j+u,y+20,5,11,'e6a668')
            rect(j-12,y+33,25,2,'ba8c67')
    if not inn and a%3:
        for k in range(5):
            rect(x+12+k*4,base-31,3,21,'475556')
        line('ac9371',x+11,base-12,x+31,base-30)
    if a%2 or b==22:
        for k in range(70):
            j=r(0,22)
            rect(x+w-4-r(0,25-j),base-39+j,3,3,pick(['415348','52694e','768553']))
    if inn or (a+b)%5==0:
        for k in range(6):
            rect(x+8+k*5,base-12,5,10,'7d5039')
            rect(x+7+k*5,base-14,6,3,'b67b50')
            oval(x+10+k*5,base-15,4,3,'566844')
            rect(x+10+k*5,base-17,2,2,'eb9064')
def stall(a,b,c):
    blocks.append([a,b,4,2])
    x,y=a*16,b*16
    rect(x+2,y,60,32,'533939')
    rect(x+4,y+17,56,11,'99623e')
    for j in range(8):
        col=c if j%2 else 'debf93'
        rect(x+j*8,y,8,12,col)
        oval(x+j*8+4,y+12,4,3,col)
        oval(x+6+j*7,y+22,3,3,pick(['c87541','7e984e','a73e38','dbb15f']))
    rect(x,y+27,64,3,'bd8d5b')
start('map_quarter',36,30)
for y in range(0,480,7):
    for x in range(-7 if y%2 else 0,576,14):
        road=243<x<334
        rect(x,y,13,6,pick(['827a77','797578','756e71'] if road else ['525360','62616b','595b66','595b62']))
        rect(x+1,y,11,1,'97908a' if road else '71727b')
for i in range(125):
    x,y=r(12,565),r(20,461)
    oval(x,y,13,4,'414855');oval(x,y,11,3,'536471')
    rect(x-7,y,9,1,'91a2a3')
for x,w in [(0,7),(7,8),(15,6),(21,8),(29,7)]:house(x,0,w,5)
for x in [0,8,21,29]:
    house(x,22,7,6)
    if x<15:house(x,8,7,5)
house(21,8,8,6,True)
house(30,8,6,6)
house(21,16,6,4);house(29,16,7,4)
for x,c in [(2,'984844'),(10,'407673')]:stall(x,15,c)
stall(6,19,'ae7937')
for x,y in [(100,136),(407,360),(434,263)]:
    line('393541',x-24,y,x,y+6,x+35,y)
    for i in range(5):rect(x-19+10*i,y+4,7,r(7,14),pick(['8b5254','c6b8a1','608280']))
for x in [0,21]:
    blocks.append([x,29,15,1]);rect(x*16,464,240,16,'403d49')
    for i in range(15):rect(x*16+i*16,464,15,6,'817881')
for x in [0,35]:blocks.append([x,5,1,24])
# Chipped white jug on the tavern's eastern corner
# Worn gutters, iron drains and reflected window light.
for x in [241,333]:
    rect(x,80,2,382,'494651')
    for y in range(95,460,55):
        rect(x-3,y,9,12,'353641')
        for k in range(4):rect(x-2,y+3*k,7,1,'898389')
for x,y in [(81,211),(170,211),(377,229),(140,91),(388,456),(53,449)]:
    for k in range(14):rect(x+r(-6,4),y+k,r(2,7),1,pick(['a78968','7f7268','c49258']))
for j in range(7):
    x=35+j*8
    rect(x,258,7,8,'493334')
    rect(x,258,6,6,pick(['634a39','46736b','954d40']))
    rect(x+1,263,5,2,'d7b783')
for j in range(7):
    x=164+j*8
    rect(x,260,5,6,'4e383b');rect(x+1,255,3,6,'bc8e65')
    rect(x+1,260,4,5,pick(['7ba388','b8524a','637ea0']))
rect(454,181,7,9,'ded3b6')
rect(453,179,9,2,'ded3b6')
line('55434a',458,179,456,184,459,186,457,190)
save('map_quarter')
start('map_inn',22,16)
for y in range(0,256,7):
    for x in range(-18 if y%2 else 0,352,36):
        rect(x,y,35,6,pick(['755041','68433b','784939','855343']))
        rect(x,y,34,1,'9e6d50')
for x,y,w,h in [(0,0,22,4),(0,4,1,12),(21,4,1,12),(1,15,20,1)]:
    blocks.append([x,y,w,h]);rect(x*16,y*16,w*16,h*16,'443039')
for x in range(20,338,44):
    rect(x,6,7,58,'795343');lamp(x+3,42)
    for k in range(4):
        rect(x+8,15+12*k,35,2,'95634b')
        for j in range(5):
            a,b=x+10+j*6,10+12*k
            rect(a,b,4,5,pick(['886358','4c8280','8e4538','bb8753']))
            rect(a+1,b-3,2,3,'b19a65')
for x,y,w in [(3,5,16),(3,9,4),(15,9,4),(3,12,4),(15,12,4)]:
    blocks.append([x,y,w,2])
    a,b=x*16,y*16
    rect(a,b,16*w,32,'472e30')
    for j in range(4):rect(a+1,b+1+6*j,16*w-2,5,'a76943')
    for j in range(0,w,2):
        oval(a+12+j*16,b+13,7,4,'dbb47b');oval(a+12+j*16,b+12,5,3,'904b32')
        rect(a+23+j*16,b+7,5,8,'d89043');rect(a+23+j*16,b+7,5,2,'ffedc5')
    lamp(a+16*w-6,b+8)
rect(160,240,48,16,'876047')
# Scuffed floorboards, nails, worn cloth and stools.
for x in range(20,334,18):
    for y in range(67,238,7):
        rect(x,y,1,1,'523c37')
        rect(x+r(0,6),y+1,r(3,9),1,'89573e')
for x in (110,239):
    for y in (144,192):
        oval(x,y+12,9,5,'432e30')
        oval(x,y+9,8,5,'b37548')
        oval(x,y+8,7,4,'8b573b')
for x in (16,320):
    blocks.append([x//16,5,1,9])
    for y in (87,109,132,155,178,201):
        rect(x,y,16,19,'422934');oval(x+7,y,8,5,'c4854a')
        oval(x+7,y,6,3,'795036')
        for k in (3,12):rect(x,y+k,16,3,'52464a')
for x in (48,240):
    for y in (144,192):
        rect(x+18,y,20,27,'903e34')
        for k in (20,34):rect(x+k,y,2,27,'d29752')
        for k in range(4):rect(x+19+5*k,y+27,2,3,'d29752')
        oval(x+28,y+13,5,4,'573b36')
        oval(x+28,y+12,4,3,'d39856')
        oval(x+28,y+11,3,2,'6b3f2a')
        rect(x+32,y+9,2,5,'edc283')
save('map_inn')
(root/'src/quarter_layout.js').write_text('const quarterLayout='+json.dumps(rooms)+';\n')
