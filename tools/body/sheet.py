import json
from PIL import Image,ImageDraw,ImageFont
J=json.load(open('grey.json'));R=J['R'];hip=max((h.split('/') for h in J['hp']),key=lambda q:float(q[2]) if float(q[1])>.87 else 0)
F=lambda s,b=0:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),s)
g=Image.open('grey.png').convert('RGB').resize((1500,1000),Image.LANCZOS);X0=290;o=Image.new('RGB',(1500+X0,1560),'white');o.paste(g,(X0,60));d=ImageDraw.Draw(o)
d.text((30,14),'HER BODY NOW, with the new inners  (medium size)',fill='#111',font=F(28,1))
for i,t in enumerate(['Front','Side','Back']):d.text((X0+i*500+215,1030),t,fill='#444',font=F(22,1))
row=lambda n,c:f'{c:.0f} cm  ({c/2.54:.1f} in)'
yp=lambda w:60+500-(w-.87)/1.86*1000
L=[('Neck',R['neck']['c'],R['neck']['wy'],252),('Bust',R['bust']['c'],R['bust']['wy'],168),('Under bust',R['under']['c'],R['under']['wy'],178),('Waist',R['waist']['c'],R['waist']['wy'],196),('Hips',float(hip[2]),float(hip[1]),166),('Thigh (middle)',R['thigh']['c'],R['thigh']['wy'],165),('Knee',R['knee']['c'],R['knee']['wy'],168),('Calf',R['calf']['c'],R['calf']['wy'],164),('Ankle',R['ankle']['c'],R['ankle']['wy'],178)]
for n,c,w,x in L:
    y=yp(w);d.line((X0-10,y,X0+x+25,y),fill='#d02020',width=2);d.text((14,y-26),n,fill='#111',font=F(19,1));d.text((14,y-2),row(n,c),fill='#b01010',font=F(18,1))
T=[('Height',J['height']),('Shoulder width (outside)',J['sho']),('Upper arm, around',R['uarm']['c']),('Forearm, around',R['fore']['c']),('Wrist, around',R['wrist']['c']),('Upper arm, length',J['uarmL']),('Forearm, length',J['foreL']),('Hand, length',J['handL']),('Inside leg, length',J['crotchW']),('Knee height',R['knee']['wy']*100),('Foot, length',J['foot3'])]
d.text((30,1085),'OTHER MEASUREMENTS',fill='#111',font=F(24,1))
for i,(n,c) in enumerate(T):
    x=30+(i//4)*590;y=1135+(i%4)*62;d.text((x,y),n,fill='#111',font=F(21));d.text((x+290,y),row(n,c),fill='#b01010',font=F(20,1))
d.text((30,1400),'Red numbers on the left are measured around the body, like with a tape. Taken from the 3D model itself.',fill='#444',font=F(20))
o=o.crop((0,0,o.width,1445));o.save('body_measure.png')
for n,c,*_ in L+T:print(n,round(c,1))
