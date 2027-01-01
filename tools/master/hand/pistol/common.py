# The hands on the pistol, found in four steps (work files w_*.json land in OUT/pistol). OUT=<work folder>/out, then in this folder:
#   TY=64 TZ=18 HX=.15 HY=.25 UY=12 python right.py q0 10                     the right hand: web high on the back of the grip, thumb on her left side
#   TY=47 YAW=30 HX=.4 HY=.2 U=.2 DY=-5 SZ=35 SY=-10 python left.py r1 q0      the left hand over it
#   ST=r1 TY=47 HX=.4 HY=.1 U=.05 DY=-3 AW=.3 RD=1.5 CW_=1.6 PW=1.5 python left.py s2 q0     closer, then
#   ST=s2 TY=48 TZ=50 HX=.35 HY=.05 U=.05 DY=-4 AW=.25 RD=.5 XW=8 CW_=1.3 PW=1.2 PG=2 python left.py t1 q0
#   ST=t1 TY=48 TZ=48 HX=.35 HY=.05 U=.05 DY=-3 AW=.1 RD=1.5 XW=5 CW_=2.5 PW=1.2 PG=1.5 HD_=14 python left.py u0 q0
#   ST=u0 TY=48 TZ=48 HX=.35 HY=.05 U=.05 DY=-3 AW=.06 RD=1 XW=8 CW_=1.8 PW=1 PG=1.2 HD_=60 python left.py v0 q0
#   python touch.py y0 v0 q0      the fingertips to what they hold
#   python finger.py q0           the trigger finger alone: straight, pressing
#   python save.py q0 y0          into ../make/grip_*.json; then ../guns_solve.py pack
# This file: the parts of the pistol and helpers
import sys,os,json;HF=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,HF);ARGS=sys.argv[1:];sys.argv=['x']
import guns_solve as S;from guns_solve import *
E=lambda k,v:float(os.environ.get(k,v))
PG=[GU.PISTOL_GRIP]
GUARD=[GU.HANDLE[1]];TR=[GU.HANDLE[2]];FR=GU.FRAME;SL=[GU.HANDGUN[len(GU.HANDLE)+1]]
PTS=PG+GUARD+TR+FR+SL
loc=lambda p,M:(p-M[:3,3])@M[:3,:3]
low=lambda v,n:np.sort(v)[:n].mean()
CW=CJ[0];CM=CJ[BI['middle_01']]
hdir=lambda M:unit((CM-CW)@M[:3,:3])
SCR=OUT+'/pistol/w_';os.makedirs(OUT+'/pistol',exist_ok=True)
WEB=np.nonzero(np.linalg.norm(P0[SUB]-(CJ[BI['index_01']]*.5+CJ[BI['thumb_02']]*.5),axis=1)<.019)[0]
