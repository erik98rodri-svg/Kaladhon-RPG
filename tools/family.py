"""Generate two original Rogavor sprites. Run from the repository root."""
from PIL import Image,ImageDraw
for child in [False, True]:
    img=Image.new("RGBA",(48,64))
    d=ImageDraw.Draw(img)
    rock=['#363747','#656579','#9894a0','#cec1b2'] if child else ['#37394b','#536379','#8291a3','#bac5c3']
    cloth=['#6c322f','#bb582f','#f3ac4e'] if child else ['#1d3d50','#267576','#59abab']
    def stone(x,y,w,h):
        d.polygon([(x-w,y-h+4),(x-w+5,y-h),(x+w-4,y-h),(x+w,y-3),(x+w-1,y+h-3),(x+3,y+h),(x-w+2,y+h-1)],rock[0])
        d.polygon([(x-w+1,y),(x-w+4,y-h+2),(x+w-4,y-h+1),(x+w-2,y+2),(x+3,y+h-2),(x-w+4,y+h-3)],rock[1])
        d.polygon([(x-w+2,y),(x-w+5,y-h+1),(x+2,y-h+1),(x+1,y+1),(x-w+4,y+3)],rock[2])
        d.line([(x-w+2,y-2),(x-w+5,y-h+1),(x+1,y-h+1)],rock[3],1)
    d.ellipse((4,56,44,63),'#33223377')
    for s in (-1,1):
        stone(24+s*7,52,6,8);stone(24+s*8,59,7,4)
        stone(24+s*14,31,7,8);stone(24+s*16,40,6,7)
        stone(24+s*16,46,5,5)
    bottom=45 if child else 55
    d.polygon([(11,24),(36,24),(33,38),(38,bottom),(10,bottom),(15,39)],cloth[0])
    d.polygon([(13,25),(33,27),(29,37),(34,bottom-3),(13,bottom-2),(16,37)],cloth[1])
    d.line([(14,26),(22,35),(30,28)],cloth[2],3)
    d.rectangle((14,38,33,41),'#743c31');d.rectangle((22,38,26,41),'#f8bf56')
    if not child:
        d.polygon([(19,33),(28,33),(32,51),(15,51)],'#e5c798')
        d.line([(17,48),(29,48)],'#a36545',2)
    stone(24,16,13 if child else 12,12)
    for x in (18,28):
        d.rectangle((x,15,x+3,18),rock[0]);d.point((x+1,16),'#f5cb6b')
    d.line([(22,22),(25,22),(27,21)],rock[0])
    if not child:
        d.polygon([(10,13),(13,5),(21,1),(32,3),(37,10),(33,12),(21,8)],cloth[0])
        d.line([(12,10),(22,5),(34,8)],cloth[2],2)
        d.ellipse((34,17,37,21),'#f7b755')
    img.save('assets/'+('taren' if child else 'mara')+'.png')
