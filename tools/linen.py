"""Generate the optional linen costume with the original 20-frame stride timing."""
import math
from PIL import Image, ImageDraw

def oval(x,y,w,h,c):
    pen.ellipse((x-w,y-h,x+w,y+h),'#'+c)
def box(x,y,w,h,c):
    pen.rectangle((x,y,x+w-1,y+h-1),'#'+c)
def poly(c,*points):
    pen.polygon(points,'#'+c)
def line(c,*points,w=1):
    pen.line(points,'#'+c,width=w)

def stone(x,y,w,h,far=False):
    oval(x,y,w,h,'41425a')
    oval(x,y-1,w-1,h-1,'57596e' if far else '646b80')
    oval(x-1,y-2,w-2,h-2,'737b8e' if far else '8993a3')
    if not far:
        box(x-w//2,y-h+1,max(2,w-1),2,'bac0bf')
        box(x+w-2,y,1,2,'555d76')

def limb(a,b,r,far):
    for width,color in [(2*r+1,'44475e'),(2*r-1,'626b82'),(r,'747d91' if far else '909aaa')]:
        line(color,a,b,w=width)

def head(x,y,side,back):
    # Broad jaw, short temples and a broken edge on the brow.
    oval(x,y,11,11,'444760')
    box(x-9,y,19,10,'454559')
    box(x-8,y+1,17,8,'676d82')
    oval(x,y-2,10,9,'778199')
    oval(x-1,y-4,9,7,'9ba6b3')
    box(x-6,y-10,12,2,'c2c9c8')
    box(x-8,y-8,3,2,'bcc4c4')
    line('727d91',(x-2,y-9),(x,y-6),(x-2,y-4))
    box(x+5,y-7,2,2,'858da0')
    if back:return
    if side:
        oval(x-4,y+1,3,4,'5e667c')
        oval(x-4,y,2,3,'8f9aae')
        box(x+8,y,3,4,'7b8498')
    for j in ([1] if side else [-1,1]):
        a=x+j*(6 if side else 5)
        oval(a,y,3,3,'53536a')
        box(a-2,y,5,2,'39384e')
        box(a-1+side,y,2,2,'ffedc5')
        line('49485d',(a-3*j,y-1),(a+2*j,y-3),w=2)
    if not side:box(x-1,y,3,4,'aab1b7')
    box(x-4+side*7,y+6,9-side*3,1,'3f4056')
    box(x-4+side*7,y+7,7-side*2,1,'9097a7')

def linen(x,y,side,back):
    w=10 if side else 13
    poly('785947',(x-w,y-4),(x,y-9),(x+w,y-4),(x+10,45),(x-10,45))
    poly('b58b63',(x-w+1,y-4),(x,y-8),(x+w-1,y-4),(x+9,43),(x-9,43))
    poly('dfc393',(x-w+1,y-2),(x,y-7),(x+w-2,y-3),(x+8,35),(x,38),(x-9,36))
    poly('f0d9ad',(x-w+2,y-2),(x+5,y-4),(x+8,y+3),(x-4,y+5))
    line('c09a71',(x-8,31),(x-5,37),(x+4,33))
    line('f5dfb6',(x-8,35),(x+5,37))
    if not side and not back:
        poly('96694c',(x-6,y),(x,y+6),(x+6,y))
        poly('535468',(x-4,y),(x,y+4),(x+4,y))
        line('b38660',(x,y+6),(x,y+9))
    # Narrow plain leather girdle, no metal buckle.
    box(x-10,39,21,4,'66443b')
    box(x-9,39,19,2,'976044')
    box(x-9,43,19,2,'d7b786')
    box(x-8,45,17,1,'916849')

def frame(view,index=0,amp=0,pose=0):
    global pen
    img=Image.new('RGBA',(48,64))
    pen=ImageDraw.Draw(img)
    side=view==2
    back=view==1
    a=index*math.tau/20
    lean=round(amp*1.6*math.sin(a)) if not side else 0
    cx=23+lean+{27:-3,28:2,29:-2}.get(pose,0)
    y=25+round(amp*1.45*math.cos(2*a-.85))+int(pose in (8,17,26,27,29))
    for j in [1,-1]:
        p=(index/20+(0 if j==1 else .5))%1
        if p<.4:
            z=15.8-p*79
            height=0
        else:
            t=(p-.4)/.6
            z=-15.8*math.cos(math.pi*t)
            height=math.sin(math.pi*max(0,min(1,(t-.09)/.82)))**2
        f=amp*z+(1-amp)*7*j
        lift=round(amp*height*7)
        fx=round(23+f) if side else 23+9*j
        kx=round(24+f*.52+5*height*amp) if side else 23+9*j+lean
        hip=(23+(j*2 if side else j*6)+lean,43+(y-25))
        depth=0 if side else round(z*.06*amp*(-1 if back else 1))
        knee=(kx,51-lift+depth)
        foot=59-lift+depth
        far=side and j==1
        limb(hip,knee,5,far)
        limb(knee,(fx,foot),4,far)
        stone(*knee,5,5,far)
        stone(fx,foot,7,4,far)
    def arm(j):
        far=side and j==1
        swing=-j*amp*math.cos(a-.26)
        if side:
            shoulder=(cx+(7 if far else -5)+round(swing*2),y)
            elbow=(cx+(7 if far else -8)+round(swing*7),y+9-round(swing**2*2))
            fist=(min(41,cx+(10 if far else -1)+round(swing*11)),y+15-round(4*swing**2+2*swing))
            if not far and pose==27:elbow,fist=(8,30),(10,22)
            if not far and pose==28:elbow,fist=(31,27),(42,26)
            if not far and pose==29:elbow,fist=(10,34),(21,30)
        else:
            reach=swing*(-1 if back else 1)
            shoulder=(cx+13*j,y+round(reach))
            elbow=(cx+17*j,y+9-round(reach*2))
            fist=(cx+j*round(15-2*reach),y+16-round(4*reach))
        limb(shoulder,elbow,4,far)
        limb(elbow,fist,4,far)
        stone(*shoulder,7,7,far)
        stone(*elbow,5,5,far)
        stone(*fist,6,6,far)
        for k in (-2,1):box(fist[0]+k,fist[1]+1,1,3,'55586e')
    if side:arm(1)
    linen(cx,y,side,back)
    if not side:arm(1)
    arm(-1)
    head(cx+int(side),y-10,side,back)
    return img

if __name__=='__main__':
    sheet=Image.new('RGBA',(960,704))
    for i in range(40):
        sheet.paste(frame(min(2,i//9),pose=i),(48*(i%20),64*(i//20)))
    for level in range(3):
        for view in range(3):
            for i in range(20):
                sheet.paste(frame(view,i,(level+1)/3),(i*48,(2+level*3+view)*64))
    sheet.save('assets/roghan_linen.png')
    portrait=Image.new('RGBA',(28,30))
    pen=ImageDraw.Draw(portrait)
    linen(14,26,False,False)
    head(14,13,False,False)
    portrait.save('assets/linen_face.png')
