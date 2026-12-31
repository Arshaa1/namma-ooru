# gaps between neighbour fingers, mm: for the middle and end part of each finger the nearest 5 % of skin; and the tips, middle to middle
import sys;import os;D_=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[D_+'/..'];sys.argv=['x']+sys.argv[1:];A=sys.argv[1:];sys.argv=['x']
from guns_solve import *
def even(x):
    P=pose(np.array(x));n=normals(P);o={}
    for a,b in(('index','middle'),('middle','ring'),('ring','pinky')):
        r=[]
        for j in(0,1,2):
            I=np.nonzero(free[a]&(bone==BI[f'{a}_0{j+1}']))[0];J=np.nonzero(free[b])[0]
            if len(I)==0:r.append(None);continue
            d=np.sort(sd(P[I],P[J],n[J]))*1000;r.append(round(float(d[:max(3,len(d)//20)].mean()),1))
        o[a+'-'+b]=r
    return o
if __name__=='__main__':
    for f in A:q=json.load(open(f));print(f.split('/')[-1],even(q['x']),'x',np.round(q['x']).astype(int).tolist(),'gap',q['gap'],q['inside'])
