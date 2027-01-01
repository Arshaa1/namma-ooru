# python sheet.py <out.png> <title|folder|a-b|side> ... : one row of pictures for each
import sys,glob
from PIL import Image,ImageDraw,ImageFont
rows=[a.split('|') for a in sys.argv[2:]];F=ImageFont.load_default(18);S=[[Image.open(f) for f in sorted(glob.glob(f'{d}/{k}_{s}_*.png'))] for _,d,k,s in rows];N=[[f[-7:-4] for f in sorted(glob.glob(f'{d}/{k}_{s}_*.png'))] for _,d,k,s in rows];w,h=S[0][0].size;n=max(map(len,S));o=Image.new('RGB',(n*w,len(S)*(h+26)),'white');D=ImageDraw.Draw(o)
for r,(row,im,nm) in enumerate(zip(rows,S,N)):
    for c,(i,t) in enumerate(zip(im,nm)):o.paste(i,(c*w,r*(h+26)+26));D.text((c*w+4,r*(h+26)+3),(row[0]+'  ' if c==0 else '')+f'{int(t)} %',fill='black',font=F)
o.save(sys.argv[1])
