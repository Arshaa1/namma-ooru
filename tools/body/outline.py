# python3 outline.py reference.jpg own.png [fit] : compares her outline with a reference picture in millimetres (over.png: red = hers); fit: writes the difference into LINE in js/herfit.js.
# own.png comes from: node shape.js '?v=180,145,90&noarm=1' own.png . The reference shows the same three views (back, corner, side), 2.22 : 1.
from PIL import Image
import numpy as np,sys,json,re
import os;H0=os.path.dirname(os.path.abspath(__file__));REF,OWN=sys.argv[1:3];K=98/1300;V=[(0,666),(667,1333),(1334,2000)]
T=np.array(Image.open(REF).convert('L').resize((2000,900),Image.LANCZOS))<222;N=np.array(Image.open(OWN).convert('L').crop((0,400,2000,1300)))<222
def ends(r,a,b): x=np.where(r[a:b])[0]; return (x[0]+a,x[-1]+a) if len(x)>5 else None
def gap(r): x=np.where(~r[250:420])[0]; return (x[-1]-x[0]+1) if len(x) else 0
D=[]  # stand height cm, front, front corner, side, back corner, back, inner   (mm, + = has to go out)
for y in range(8,896,4):
    t=[ends(T[y],*v) for v in V];n=[ends(N[y],*v) for v in V]
    if None in t or None in n: continue
    D.append((93-(y-250)*K,(n[2][0]-t[2][0]),(n[1][0]-t[1][0]),((n[0][0]-t[0][0])+(t[0][1]-n[0][1]))/2,(t[1][1]-n[1][1]),(t[2][1]-n[2][1]),(gap(N[y])-gap(T[y]))/2))
D=np.array(D);D[:,1:]*=K*10;H=D[:,0]
def rep():
    for h in range(111,44,-3):
        w=np.exp(-((H-h)/1.2)**2);print(h,*[f'{(D[:,c]*w).sum()/w.sum():6.1f}' for c in range(1,7)])
    print('mean / biggest mm:',np.abs(D[:,1:]).mean(0).round(1),np.abs(D[:,1:]).max(0).round(1))
if 'fit' in sys.argv:
    p=os.path.join(H0,'../../js/herfit.js');s=open(p).read();i=s.index('/*LINE*/')+8;j=s.index('/*END*/');A=np.array(json.loads('['+s[i:j].strip().rstrip(',')+']') or np.zeros((26,6)))
    for r in range(26):
        b=45+3*r;h=b-np.interp(b,[50,77,103],[3.4,3.8,4.8]);w=np.exp(-((H-h)/1.7)**2)
        f=1 if 44<=h<=111 else np.exp(-((h-(44 if h<44 else 111))/3.5)**2)
        if w.sum()<1e-3: h2=np.clip(h,H.min(),H.max());w=np.exp(-((H-h2)/1.7)**2)
        d=(D[:,1:]*w[:,None]).sum(0)/w.sum()
        if h>82: d[5]=0
        if 'outside' in sys.argv: d[3:]=0   # leave the seat as it is: only front, front corner and side
        if h<61: d[5]*=np.clip((h-50)/11,0,1)
        if f<1: A[r]=A[r]+0.9*d*0; 
        else: A[r]+=0.9*d
    # the fold under the seat comes from the round form, not from this table: there the back runs straight from seat to thigh
    F=[r for r in range(26) if 76<45+3*r-np.interp(45+3*r,[50,77,103],[3.4,3.8,4.8])<87.5];lo,hi=F[0]-1,F[-1]+1
    for r in F: A[r,4]=A[lo,4]+(A[hi,4]-A[lo,4])*(r-lo)/(hi-lo)
    B=A.copy();B[1:-1]=0.12*A[:-2]+0.76*A[1:-1]+0.12*A[2:];A=B
    # outside the picture the correction runs out to nothing
    for r in range(26):
        h=45+3*r-np.interp(45+3*r,[50,77,103],[3.4,3.8,4.8])
        if h>111: k=max(x for x in range(26) if 45+3*x-4.8<=111);A[r]=A[k]*np.exp(-((r-k)/1.6)**2)
        if h<44: k=min(x for x in range(26) if 45+3*x-3.4>=44);A[r]=A[k]*np.exp(-((r-k)/1.6)**2)
    open(p,'w').write(s[:i]+'\n  '+',\n  '.join('['+', '.join(f'{v:.1f}'.replace('-0.0','0.0') for v in r)+']' for r in A)+',\n  '+s[j:])
rep()
C=np.array(Image.open(REF).convert('RGB').resize((2000,900)));e=N^np.roll(N,2,0)|N^np.roll(N,2,1);C[e]=(255,0,0);Image.fromarray(C).save(os.path.join(H0,'over.png'))
