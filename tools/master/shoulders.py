# The shoulder. A real shoulder is two joints: the collarbone carries the shoulder joint and the shoulder blade, the arm turns in that joint. The rule
# below moves the collarbone bone (the skin over the shoulder blade hangs on it too) by the direction of the arm. What the bones then leave behind, a
# notch on top, corners in the armpit, a thin root of the arm, is mended in key directions of the arm: the ring of skin between body and arm is laid
# as smooth as it can lie between the good skin on both sides (cloth, hips.py) and filled softly from inside, so that the shoulder stays round.
import numpy as np,scipy.sparse as sp,scipy.sparse.linalg as sl
from scipy.spatial.transform import Rotation as Q
from scipy.spatial import cKDTree
from hips import sm,unit
# degrees. lift: 0 the arm hangs, 90 level, 180 straight up. plane: 0 to the side, 90 to the front, more = across the chest, less than 0 = to the back
RAISE=[[20,0],[90,10],[180,32]];FORWARD=[[-75,-12],[0,0],[90,12],[135,20]];FADE=[[20,0],[75,1],[105,1],[180,0]]
# the shapes: name -> the arm's direction there, keys over lift, keys over plane, filling in mm (all round, extra on the outside)
KEYS={'side45':((45,0),[[20,0],[45,1],[90,0]],[[-75,0],[0,1],[90,0]],(0,4)),
 'side90':((90,0),[[45,0],[90,1],[135,0]],[[0,1],[90,0]],(0,5)),
 'side135':((135,0),[[90,0],[135,1],[180,0]],[[0,1],[90,0]],(0,5)),
 'front45':((45,90),[[20,0],[45,1],[90,0]],[[0,0],[90,1],[135,0]],(0,6)),
 'across45':((45,135),[[20,0],[45,1],[90,0]],[[90,0],[135,1]],(0,6)),
 'front90':((90,90),[[45,0],[90,1],[135,0]],[[0,0],[90,1],[135,0]],(0,9)),
 'across90':((90,135),[[45,0],[90,1],[135,0]],[[90,0],[135,1]],(1,9)),
 'front135':((135,90),[[90,0],[135,1],[180,0]],[[0,0],[90,1],[135,0]],(0,8)),
 'across135':((135,135),[[90,0],[135,1],[180,0]],[[90,0],[135,1]],(0,8)),
 'back45':((45,-75),[[20,0],[45,1],[90,0]],[[-75,1],[0,0]],(3,6)),
 'up180':((180,0),[[135,0],[180,1]],None,(0,6))}
WIDE=(.06,.24,.10,1.22);WIDE_BIG=(.08,.24,.11,1.24)            # the ring for arms that are level, higher or behind; the second one for the biggest size with the arm straight ahead
K=lambda k,x:float(np.interp(x,*zip(*k)))
def look(d):                                                     # direction of a left arm in the space of the chest (x out, y up, z front) -> lift, plane
    d=np.array(d,float)/np.linalg.norm(d);p=np.degrees(np.arctan2(d[2],d[0]));return float(np.degrees(np.arccos(np.clip(-d[1],-1,1)))),float(p+360 if p<-160 else p)
def way(lift,plane):a,b=np.radians([lift,plane]);return np.array([np.sin(a)*np.cos(b),-np.cos(a),np.sin(a)*np.sin(b)])
def collar(lift,plane):return Q.from_euler('ZY',[K(RAISE,lift),-K(FORWARD,plane)*K(FADE,lift)],degrees=True)     # left: first the reach to the front about the upright line, then the lift about the line to the front
def short(a,b):                                                  # the shortest turn from a to b
    a,b=unit(np.array(a,float)),unit(np.array(b,float));c=np.cross(a,b);n=np.linalg.norm(c);return Q.from_rotvec(c/max(n,1e-12)*np.arctan2(n,a@b))
TWIST=[[-110,1.7],[-90,1],[-60,.39],[-30,.09],[0,0],[30,.09],[60,.39],[90,1],[110,1.7]]       # how much of fix_arm_twist: what a blend of two turned bones loses in thickness
def turns(bone,lift,plane,sd=1,roll=(0,0,0)):                                 # bone: the resting line of the left upper arm -> turns of collarbone and upper arm (rotation vectors in degrees, in the space of the chest), side sd. roll: how the left collarbone lies when she stands
    c=collar(lift,plane)*Q.from_rotvec(roll,degrees=True);a=short(c.apply(bone),way(lift,plane));f=np.array([1,sd,sd]);return c.as_rotvec(True)*f,(c.inv()*a*c).as_rotvec(True)*f
def weight(name,lift,plane):_,l,p,_=KEYS[name];return K(l,lift)*(K(p,plane) if p else 1)
class Shoulders:
    def __init__(s,H):s.H=H
    def ring(s,sd,x0=.10,x1=.24,low=.13,y0=1.24):               # from here on the body (x0 on top, low below) to there on the arm
        x,y,z=s.H.p.T;x=x*sd;return (x>x0+(low-x0)*sm(1.41,1.33,y))&(x<x1)&(y>y0)&(y<(1.475 if x0<.09 else 1.46))&s.H.used
    def lay(s,q,sd,fill,high=None):                                        # q: where the bones bring the skin -> where it should lie. high: the arm is level or higher, or goes back: then the ring begins nearer to the neck (WIDE)
        H=s.H;m=s.ring(sd,*high) if high else s.ring(sd);o=H.cloth(q,m,0);F=np.nonzero(m)[0];S=sl.splu((H.K.tocsc()[F][:,F]+sp.eye(len(F))*1e-12).tocsc());n=unit(H.soft(H.normals(o),np.full(len(q),.02)));out=sm(.13,.19,H.p[:,0]*sd)
        for mm,w in zip(fill,(np.ones(len(q)),out)):
            if mm:u=np.zeros(len(q));u[F]=S.solve((H.ar*w)[F]);o=o+n*u[:,None]*mm/1000/u.max()
        return s.mend(o,sd,.04 if high else .06)
    def mend(s,o,sd,xi=.06,lim=26,V=3e5):                               # small pieces round every fold that is still sharp and can be seen are laid again; they may smooth, not cut away
        H=s.H;x,y,z=H.p.T;zone=(x*sd>xi)&(x*sd<.30)&(y>1.19)&(y<1.465)&H.used;tr=cKDTree(H.p);A=np.cross(o[H.t[:,1]]-o[H.t[:,0]],o[H.t[:,2]]-o[H.t[:,0]])/2;o0=o
        def left(q):
            a=H.bends(q);e=np.nonzero((a>lim)&zone[H.e].all(1))[0];e=e[H.seen(q,e)];return (np.linalg.norm(q[H.e[e,0]]-q[H.e[e,1]],axis=1)*(a[e]-lim)**1.5).sum()+V*max(0,(((o0-q)[H.t]).mean(1)*A).sum()-2e-5),e
        c,e=left(o)
        for w in(.012,.018,.026,.036,.012,.02,.03):
            if not len(e):break
            k=np.zeros(len(o),bool);k[np.unique(np.concatenate(tr.query_ball_point(H.p[np.unique(H.e[e])],w)).astype(int))]=1;q=H.cloth(o,k&zone,0);c2,e2=left(q)
            if c2<c*.98:c,o,e=c2,q,e2
        return o
