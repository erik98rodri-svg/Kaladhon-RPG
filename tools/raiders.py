"""Generate the ragged road raider, facing left, with four battle actions."""
from PIL import Image, ImageDraw
from math import sin,pi
sheet=Image.new("RGBA",(640,216))
for i in range(24):
    frame=Image.new('RGBA',(80,72))
    draw=ImageDraw.Draw(frame)
    pulse=round(2*sin(pi*i/4)) if i<8 else 0
    arm=[-2,-4,1,7,10,7,3,0][i%8] if 8<=i<16 else 0
    lean=-arm//2+([5,4,2,0][i%4] if 16<=i<20 else 0)
    def shape(c,*points):
        draw.polygon([(x+lean,y+pulse) for x,y in points],fill='#'+c)
    for x in [30,48]:
        draw.polygon([(37,38),(46,39),(x+6,64),(x+4,68),(x-9,68),(x-8,65),(x-3,62),(x-4,51)],'#392934')
        draw.polygon([(x,52),(x+4,53),(x+2,61),(x-3,62)],'#835038')
        draw.line((x-3,56,x+4,54),'#c78c53',2)
    shape('582e2c',(33,22),(50,20),(60,35),(65,53),(57,49),(55,55),(48,48),(42,52),(30,40))
    shape('a5492c',(45,24),(51,25),(59,42),(57,40),(60,48),(52,43))
    shape('433740',(30,21),(48,21),(50,34),(55,48),(47,46),(44,50),(39,46),(33,49),(30,45),(25,48),(29,36))
    shape('827052',(31,24),(44,27),(44,39),(32,38),(29,30))
    shape('b59165',(32,28),(42,31),(32,33))
    shape('492830',(28,37),(49,35),(49,39),(28,41))
    shape('e8aa53',(32,37),(37,37),(37,40),(32,41))
    shape('6f342b',(24,17),(31,6),(44,4),(51,11),(54,24),(47,30),(32,26))
    shape('bb5831',(24,17),(31,7),(43,5),(48,11),(39,9),(33,13),(45,24),(31,22))
    shape('ea9252',(26,15),(32,8),(42,6),(34,10))
    shape('302734',(26,16),(34,12),(40,20),(33,24),(27,21))
    shape('ffcb75',(28,17),(32,17),(31,18),(28,18))
    shape('784333',(27,20),(39,18),(43,23),(33,25))
    shape('d37b43',(28,23),(45,22),(35,27))
    shape('66514a',(44,24),(52,26),(54,38),(43-arm,45),(39-arm,39),(46,34))
    shape('ac9065',(45,25),(51,27),(51,33),(47,30))
    shape('9c5e40',(50,34),(53,38),(43-arm,44),(40-arm,40))
    shape('e9ae73',(37-arm,39),(43-arm,39),(44-arm,44),(38-arm,45))
    shape('473041',(35-arm,36),(38-arm,35),(39-arm,47),(36-arm,47))
    shape('899198',(16-arm,34),(36-arm,38),(36-arm,43),(23-arm,40))
    shape('fff4cd',(16-arm,34),(26-arm,39),(36-arm,42),(25-arm,41))
    if i>=20:frame=frame.rotate(-22*(i-19),center=(40,40)).transform(frame.size,Image.Transform.AFFINE,(1,0,0,0,1,-5*(i-19)))
    sheet.paste(frame,(80*(i%8),72*(i//8)))
    if not i:frame.save('assets/bandido.png')
sheet.save('assets/hd_bandido.png')
