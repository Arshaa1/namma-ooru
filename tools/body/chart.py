import json,sys
BACK=len(sys.argv)>1
from PIL import Image,ImageDraw,ImageFont
J=json.load(open('grey.json'));M=J['M'];F=lambda s,b=0:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),s)
RED,BLU,INK='#b3141b','#1d4e9e','#15181d';W=1500;o=Image.new('RGB',(W,2330),'#f4f6f8');d=ImageDraw.Draw(o)
d.text((W/2,42),"HER BODY FROM THE BACK: LEFT vs RIGHT" if BACK else "HER BODY: LEFT vs RIGHT",fill=INK,font=F(38,1),anchor='mm');d.text((W/2,84),"All numbers in inches, measured on the 3D model (medium size, before any change)",fill='#444',font=F(20),anchor='mm')
g=Image.open('tape.png').convert('RGB').crop((2000,0,3000,2000) if BACK else (0,0,1000,2000)).resize((550,1100),Image.LANCZOS);X,Y=475,110;o.paste(g,(X,Y))
inch=lambda v:f'{v/2.54:.2f}'
px=lambda p:(X+275+(-1 if BACK else 1)*p[0]/1.86*1100,Y+550-(p[1]-.87)/1.86*1100)
if BACK:RED,BLU=BLU,RED
d.text((250,140),"HER LEFT" if BACK else "HER RIGHT",fill=RED,font=F(24,1),anchor='mm');d.text((1250,140),"HER RIGHT" if BACK else "HER LEFT",fill=BLU,font=F(24,1),anchor='mm')
for side,col in ((('l',RED),('r',BLU)) if BACK else (('r',RED),('l',BLU))):
    L=[m for m in M if m['g'] in(('leg','back') if BACK else ('arm','leg')) and m[side].get('at') and not(BACK and m['name']=='Palm width')];A=[(px(m[side]['at']),m) for m in L];ys=[];lf=(side=='r')!=BACK;q=-1 if lf else 1
    A.sort(key=lambda t:t[0][1]);last=0
    for (x,y),m in A:
        yy=max(y,last+38);last=yy;ex=X-15 if lf else X+565;d.line([(x,y),(x+q*(30 if m['g']=='arm' else 38),y),(ex,yy)],fill=col,width=2);d.ellipse((x-4,y-4,x+4,y+4),fill=col)
        t=f"{m['name']}  ";v=inch(m[side]['c'])
        if lf:d.text((ex-8,yy),v,fill=col,font=F(21,1),anchor='rm');d.text((ex-85,yy),m['name'],fill=INK,font=F(18),anchor='rm')
        else:d.text((ex+8,yy),v,fill=col,font=F(21,1),anchor='lm');d.text((ex+85,yy),m['name'],fill=INK,font=F(18),anchor='lm')
def table(x,y,w,title,rows):
    d.rectangle((x,y,x+w,y+38),fill='#d9e1ea');d.text((x+12,y+19),title,fill=INK,font=F(19,1),anchor='lm');c=[x+w-245,x+w-145,x+w-45]
    for cx,t,k in zip(c,('RIGHT','LEFT','DIFF'),(RED,BLU,INK)):d.text((cx,y+19),t,fill=k,font=F(15,1),anchor='mm')
    y+=38
    for n,r,l in rows:
        d.rectangle((x,y,x+w,y+31),fill='white',outline='#d5dbe2');d.text((x+12,y+16),n,fill=INK,font=F(17),anchor='lm')
        for cx,t,k in zip(c,(inch(r),inch(l),f'{abs(l-r)/2.54:.2f}'),(RED,BLU,INK)):d.text((cx,y+16),t,fill=k,font=F(17,1),anchor='mm')
        y+=31
    return y+22
G=lambda k:[(m['name'],m['r']['c'],m['l']['c']) for m in M if m['g']==k]

if BACK:
    RED,BLU=BLU,RED;y0=1240;a=table(30,y0,705,'BACK (side line to spine)',[(m['name'],m['r']['c'],m['l']['c']) for m in M if m['g']=='back']);B=J['B'];d.rectangle((765,y0,1470,y0+38),fill='#d9e1ea');d.text((777,y0+19),'BACK, FULL',fill=INK,font=F(19,1),anchor='lm');b=y0+38
    for n,c in [('Shoulder width, across',J['sho']),('Back width under the arms',B['blade']),('Neck to waist, along the spine',B['nape_waist']),('Waist to seat, along the spine',B['waist_seat'])]+[(m['name']+', whole',m['l']['c']+m['r']['c']) for m in M if m['g']=='back' and m['name'][:5] in('Upper','Waist','Seat ')]:
        d.rectangle((765,b,1470,b+31),fill='white',outline='#d5dbe2');d.text((777,b+16),n,fill=INK,font=F(17),anchor='lm');d.text((1425,b+16),inch(c)+' in',fill=INK,font=F(17,1),anchor='rm');b+=31
    o.crop((0,0,W,int(max(a,b))+10)).save('back_chart.png');[print(m['name'],round(m['l']['c'],2),round(m['r']['c'],2)) for m in M if m['g']=='back'];print(B);sys.exit()
y0=1240;a=table(30,y0,705,'TRUNK (half of the tape on each side)',G('torso'));a=table(30,a,705,'FEET',G('foot'));a=table(30,a,705,'LENGTHS',G('torso2')+G('len'))
P={'1':'base','2':'joint','3':'tip','L':'length'};b=table(765,y0,705,'FINGERS (around, and length)',[(f"{n.split()[0].capitalize()}, {P[n.split()[1]]}",r,l) for n,r,l in G('finger')])
R=J['R'];full=[('Height',J['height']),('Neck',R['neck']['c']),('Bust',R['bust']['c']),('Under bust',R['under']['c']),('Waist',R['waist']['c'])]+[(n,r+l) for n,r,l in G('torso')[4:]]+[('Shoulder width',J['sho'])]
d.rectangle((765,b,1470,b+38),fill='#d9e1ea');d.text((777,b+19),'FULL MEASUREMENTS',fill=INK,font=F(19,1),anchor='lm');b+=44
for i,(n,c) in enumerate(full):x=777+(i%3)*232;yy=b+(i//3)*52;d.text((x,yy),n,fill=INK,font=F(16));d.text((x,yy+21),inch(c)+' in',fill='#111',font=F(18,1))
b+=170;o.crop((0,0,W,int(max(a,b))+5)).save('lr_chart.png')
for m in M:
    if m['g'] in('finger','foot'):print(m['name'],round(m['l']['c'],1),end=' | ')
print('\nbiggest difference mm',max(abs(m['l']['c']-m['r']['c'])*10 for m in M))
