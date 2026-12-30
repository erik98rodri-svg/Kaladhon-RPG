from PIL import Image,ImageDraw
from pathlib import Path
import math,random,base64,re
random.seed(342)
R=random.randint;C=random.choice
def setup(w,h):
 global im,d
 im=Image.new('RGBA',(w,h));d=ImageDraw.Draw(im)
def rect(x,y,w,h,c):d.rectangle((x,y,x+w-1,y+h-1),'#'+c)
def oval(x,y,w,h,c):d.ellipse((x-w,y-h,x+w,y+h),'#'+c)
def poly(c,*pts):d.polygon(pts,'#'+c)
def line(c,*pts,w=1):d.line(pts,'#'+c,width=w)
maps=[[int(i) for i in re.findall(r'\d+',v)] for v in re.findall(r'data: \[([^\]]+)\]',Path("src/maps.js").read_text())]
tiles=maps[1]
def tile(x,y):return tiles[y*44+x] if 0<=x<44 and 0<=y<34 else 0
setup(1408,1088)
woods=['1b383b','204942','315d43','537541','91a447']
def foliage(x,y,a):
 for i in range(17):
  k=i*2.39;r=(1-i/19)*a
  u=x+round(math.cos(k)*r);v=y+round(math.sin(k)*r*.67)-i//2
  for j in range(4):oval(u,v-2*j,8-j,6-j,woods[j])
  rect(u-4,v-8,5,2,woods[4])
def tree(x,y):
 oval(x,y+9,23,8,'193336')
 poly('302330',(x-15,y+12),(x-7,y+3),(x-9,y-27),(x+8,y-28),(x+6,y),(x+15,y+11),(x+4,y+9),(x,y+14),(x-5,y+9))
 line('83543c',(x-10,y+8),(x-4,y),(x-6,y-21),w=3)
 line('563844',(x+7,y+7),(x+2,y-2),(x+4,y-15),w=3)
 foliage(x,y-20,19)
def rock(x,y):
 # Variable mineral facets, with warm light above and moss at the base.
 r=random.Random(x*1097+y)
 oval(x,y+7,16,6,'344c3e')
 top=y-r.randint(9,15);a=x+r.randint(-6,4)
 poly('586470',(x-15,y+6),(x-11,y-5),(a,top),(x+9,y-8),(x+15,y+5),(x+8,y+10),(x-8,y+10))
 poly('959993',(x-14,y+3),(x-10,y-5),(a,top),(x+3,y-3),(x-2,y+5),(x-9,y+6))
 poly('c7bfa6',(x-11,y-5),(a,top),(x+8,y-8),(x+1,y-5),(x-6,y-3))
 poly('768184',(x+1,y-4),(x+9,y-8),(x+12,y+1),(x+6,y+5),(x-1,y+4))
 line('697378',(a,top+3),(a-2,y-5),(a+1,y-3))
 for i in range(10):
  u=x+r.randint(-12,10);v=y+r.randint(5,9)
  rect(u,v,4,2,'496441');rect(u,v-1,3,1,'92a558')
 for i in range(3):
  u=x+r.randint(-11,9);v=y+r.randint(9,13)
  oval(u,v,3,2,'697878');rect(u-2,v-1,3,1,'b6b594')
for y in range(34):
 for x in range(44):
  a,b=x*32,y*32;t=tile(x,y)
  c=math.sin(x*.72)+math.cos(y*.55)+math.sin(.4*x-.82*y)
  grass=['325345','3a6147','436d44','507849','617f48'][max(0,min(4,int(c+2.6)))]
  rect(a,b,32,32,grass)
  if t==4:
   rect(a,b,32,32,'996d4e')
   for k in range(35):rect(a+R(0,29),b+R(0,30),R(2,7),R(1,3),C(['ae8156','bb9060','876048','93694f']))
  elif t in (5,6):
   rect(a,b,32,32,C(['174352','1b4955']))
   for k in range(14):rect(a+R(0,25),b+R(1,30),R(2,8),1,C(['518d87','256375','245568']))
  elif t in (9,10):
   for j in range(4):
    for i in range(2):
     u=a+16*i;v=b+j*8
     rect(u,v,16,8,'343948');rect(u+1,v,14,7,C(['666268','60616a','74716d']))
     rect(u+2,v,11,1,'9b9b86')
     if R(1,4)==1:rect(u+2,v+5,7,2,woods[3])
  else:
   for _ in range(47):
    u=a+R(0,31);v=b+R(0,31)
    rect(u,v,R(2,6),2,C(['365748','466942','547744','688446']))
    if R(1,6)==1:
     line('94a957',(u-2,v-2),(u,v+1),(u+2,v-3))
     if R(1,5)==1:rect(u,v-3,2,2,C(['ffd977','ffb36b','c1c5ff']))
for y in range(34):
 for x in range(44):
  t=tile(x,y);a=x*32;b=y*32
  if t in (4,5,6):
   for dx,dy in [(0,1),(0,-1),(1,0),(-1,0)]:
    if tile(x+dx,y+dy) in (4,5,6,0):continue
    for i in range(0,32,3):
     u=a+(i if dy else 31 if dx>0 else 0);v=b+(i if dx else 31 if dy>0 else 0)
     oval(u,v,R(2,5),R(2,5),'584836' if t==4 else '80b1a1')
     oval(u+dx*3,v+dy*3,4,4,C(woods[2:4]))
     rect(u+dx*2,v+dy*2,3,1,'a2b553')
  if t in (11,8):rock(a+16,b+16)
  if t==7:foliage(a+16,b+20,10)
  if t==12:tree(a+16,b+16)
# Fern beds, fallen leaves and mushroom colonies along the walking route
for _ in range(560):
 x=R(0,43);y=R(0,33)
 if tile(x,y) not in (1,2,3):continue
 a=x*32+R(4,28);b=y*32+R(6,29)
 for j in [-1,1]:
  line('21423b',(a,b),(a+j*6,b-4),w=2);line('8ca34e',(a,b-1),(a+j*4,b-6))
 if R(1,8)==1:
  rect(a,b-5,2,6,'e2c197');oval(a,b-6,4,2,'d14c32');rect(a-2,b-7,2,1,'ffdfa9')
im.save('assets/dongarHD.png')
setup(1152,192)
for y in range(6):
 for x in range(36):
  t=maps[0][(y+24)*36+x];a=x*32;b=y*32
  rect(a,b,32,32,'aa7954' if t==4 else '577742')
  for _ in range(50):
   rect(a+R(0,29),b+R(0,31),R(2,5),R(1,2),C(['bc9264','cba36d','8c654c'] if t==4 else ['46683d','738a43','91a650','648847']))
  if t in [8,11]:rock(a+16,b+16)
  if t==7:foliage(a+16,b+20,10)
im.save('assets/outskirts.png')
def masonry(x,y,w,h):
 rect(x,y,w,h,'565664');rect(x+1,y,w-2,h-2,C(['827c80','928882','706e7d']))
 rect(x+2,y,w-5,1,'beb297')
def arch(x,y,r):
 for k in range(13):
  a=k*math.pi/13;b=(k+1)*math.pi/13
  def pt(t,l):return (x+round(math.cos(t)*l),y-round(math.sin(t)*l))
  poly(C(['938d8b','a59d91','75757e']),pt(a,r),pt(a,r+8),pt(b,r+8),pt(b,r))
  line('c1b292',pt(a,r),pt(a,r+7))
def moss(x,y):
 for _ in range(13):
  a=x+R(-6,4);b=y+R(-3,2)
  rect(a,b,5,3,'43603f');rect(a,b,3,1,'91a755')
setup(96,64)
for x,y in [(17,32),(74,33),(21,19),(66,19),(44,16),(15,47),(79,49)]:rock(x,y)
poly('525566',(6,62),(14,26),(48,7),(79,19),(93,63))
oval(48,49,22,25,'29263b');rect(26,46,45,18,'29263b')
arch(48,45,22)
for x in [18,70]:
 for y in [45,54]:masonry(x,y,9,10)
for x,y in [(14,36),(74,32),(42,11),(20,21),(11,58),(82,56),(34,22)]:moss(x,y)
for y in range(3):rect(30-y*3,55+y*3,36+y*6,2,'635761')
im.save('assets/cave.png')
setup(96,144)
for y in range(27,144,9):
 for x in range(12,84,12):masonry(x,y,12,9)
for x in [12,74]:rect(x,27,10,117,'33304555')
for x in range(4,92,11):
 masonry(x,14,11,14)
 if x%22==4:masonry(x,1,11,14)
rect(4,26,88,4,'b7aa94');rect(9,30,78,4,'48465c')
for x in [32,64]:
 oval(x,52,5,7,'382e3d');rect(x-5,52,11,14,'382e3d')
 rect(x-2,52,4,13,'ee944a');rect(x-7,65,15,3,'aea291')
oval(48,115,17,17,'392537');rect(31,115,35,29,'392537')
arch(48,115,17)
for x in range(33,65,5):
 y=int(115-math.sqrt(256-(x-48)**2));rect(x,y,4,144-y,'84473a');rect(x,y,1,144-y,'bd7146')
for y in (119,135):rect(32,y,33,3,'4c4551')
for x in [43,53]:oval(x,127,2,2,'ffc96e')
for i in range(18):moss(C([19,77]),R(69,139))
for x in [12,84]:rock(x,132)
im.save('assets/tower.png')
setup(64,64)
for x in range(4,64,9):
 rect(x-2,0,6,56,'4d4350');rect(x-1,0,2,55,'a89985')
 poly('706570',(x-3,54),(x+3,54),(x,63))
for y in [3,26,45]:
 rect(0,y,64,7,'674337');rect(0,y,64,2,'ca8e54')
 for x in range(4,64,9):oval(x,y+3,1,1,'efb460')
rect(25,23,14,14,'d79642');oval(32,29,3,3,'654338');rect(31,30,3,5,'654338')
im.save('assets/gate.png')
for guard in [True,False]:
 setup(32,44)
 for x in [10,21]:
  rect(x-3,32,7,10,'58363a');rect(x-4,40,9,4,'743f31')
 main='3f5773' if guard else '843e37'
 poly(main,(5,36),(8,17),(24,17),(27,36))
 for x in [6,25]:
  rect(x-3,20,7,11,main);oval(x,31,3,3,'d88858')
  oval(x,21,5,4,'929797' if guard else 'cf7144')
  rect(x-3,18,6,1,'e8c79b')
 rect(7,28,18,4,'6d4031');rect(13,28,6,4,'efb654')
 oval(16,12,9,9,'713539');oval(16,13,7,7,'efaa72')
 for x in (12,19):rect(x,12,2,3,'543444')
 poly('814231',(10,15),(16,17),(22,15),(19,21),(15,23),(11,20))
 if guard:
  oval(16,6,9,5,'8796a8');rect(5,8,22,3,'50516a');rect(6,8,20,1,'cfdbd6')
  rect(15,1,2,12,'f1b553');rect(8,21,16,5,'8495a4');rect(9,21,13,1,'e2dace')
  line('764c36',(28,12),(28,43),w=2);poly('cbd1c0',(25,12),(28,3),(31,12))
 else:
  oval(15,6,10,5,'a03536');rect(4,8,22,3,'efa840')
  line('ecb765',(10,20),(16,26),(22,20),w=2)
  rect(20,29,7,6,'cd8243');rect(23,30,2,2,'ffe0a2')
 im.save('assets/temp_npc_'+('guard' if guard else 'trader')+'.png')
