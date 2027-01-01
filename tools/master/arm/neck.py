# The neck (owner: simple and soft). 1. one clean even surface from the chest to the jaw, left and right the same, all old dents gone; 2. on it a few broad soft forms.
# Metres, left side (the right one is the mirror). Nothing above y = 1.478 moves (head and face are locked).
import numpy as np,scipy.sparse as sp,scipy.sparse.linalg as sl
from scipy.spatial import cKDTree
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
TOP=(1.462,1.478);LOW=(1.366,1.386);OUT=(.092,.122);STIFF=6e-3      # where the neck is made new, and how stiff the new surface is
# a line of places, width, height (+ out, - in), how it begins and ends (share of the length)
FORMS=dict(muscle=([(.0095,1.3985,-.050),(.0190,1.418,-.053),(.0315,1.440,-.058),(.0430,1.460,-.070),(.0530,1.482,-.090)],.0100,.0040,(.0,.22),(1.1,1.2)),
           collar=([(.0140,1.3930,-.046),(.0330,1.3915,-.043),(.0580,1.3950,-.046),(.0860,1.4030,-.056),(.1150,1.4120,-.066)],.0072,.0100,(.0,.30),(.42,.82)),
           above=([(.0400,1.4130,-.057),(.0600,1.4180,-.064),(.0820,1.4240,-.074)],.0130,.0016,(-.3,.3),(.7,1.3)),
           hollow=([(0,1.4080,-.050),(0,1.4020,-.050)],.0080,-.0036,(-2,-1),(2,3)))
def line(P,L,F,g_=True):                                                   # distance to a smooth line that lies on the front surface F, and how far along
    from scipy.interpolate import PchipInterpolator as C
    L=np.array(L,float);f_=F[np.argsort(np.hypot(F[:,None,0]-L[:,0],F[:,None,1]-L[:,1]),0)[:6]];L[:,2]=f_[...,2].mean(0) if g_ else L[:,2];t=np.linspace(0,1,len(L));q=np.linspace(0,1,120);Q=np.stack([C(t,L[:,k])(q) for k in range(3)],1);d,i=cKDTree(Q).query(P);return d,q[i]
def region(X,n):return sm(*LOW,X[:,1])*(1-sm(*TOP,X[:,1]))*(1-sm(*OUT,np.abs(X[:,0])))*sm(-.55,-.15,n[:,2])
def shape(P,key,T,normals,much=1.,parts=False):
    nk=key.max()+1;X=np.zeros((nk,3));X[key]=P;t=key[T];use=np.unique(t);N=lambda X:normals(X,t);n=N(X);w=region(X,n);z=np.zeros(nk,bool);z[use]=1;w[~z]=0
    e=np.unique(np.sort(np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1),axis=0);e=e[e[:,0]!=e[:,1]];near=(w[e]>0).any(1);f=e[near];ring=np.unique(f);f=e[np.isin(e,ring).any(1)];ix=np.unique(f);m=np.full(nk,-1);m[ix]=np.arange(len(ix));a,b=m[f].T;k=len(ix)
    l=1/np.maximum(np.linalg.norm(X[f[:,0]]-X[f[:,1]],axis=1),1e-4);A=sp.coo_matrix((np.r_[l,l],(np.r_[a,b],np.r_[b,a])),(k,k)).tocsr();dg=np.asarray(A.sum(1)).ravel();L=sp.identity(k)-sp.diags(1/dg)@A;ok=np.isin(ix,ring)*1.;L=sp.diags(ok)@L
    u=w[ix];hold=np.where(u>0,(1-u)**2/np.maximum(u,1e-3)**2*.05+STIFF*(1-u)+1e-5,1e4)
    Y=X[ix].copy();full=sl.spsolve((sp.diags(hold)+L.T@L).tocsc(),hold[:,None]*Y);d=np.zeros((nk,3));d[ix]=full-Y
    # only along the surface normal, left and right the same
    # left and right the same
    M=np.array([-1,1,1]);q_=X[use]+d[use];q,i=cKDTree(q_).query(q_*M,k=4);v=1/(q+1e-4)**2;v/=v.sum(1,keepdims=True);o=((q_[i]*v[...,None]).sum(1)*M-q_);nn=unit(N(X+d))[use];d[use]+=.5*w[use][:,None]*(o*nn).sum(1,keepdims=True)*nn
    u_=np.zeros((nk,1));u_[:]=w[:,None];G=sp.coo_matrix((np.ones(2*len(f)),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,0]])),(nk,nk)).tocsr();g_=np.maximum(np.asarray(G.sum(1)),1);Y=X+d
    for _ in range(8):Y=Y+.5*u_*((G@Y)/g_-Y)
    d=(Y-X)*(w>0)[:,None];Y=X+d;n=N(Y);s=np.zeros(nk);top=1-sm(1.455,TOP[1],Y[:,1]);each={}
    for nm,(Ln,wd,h,a,b) in FORMS.items():
        for g in((1,) if nm=='hollow' else (1,-1)):
            Q=Y*[g,1,1];r,c=line(Q,Ln,Q[z&(n[:,2]>.05)]);k_=np.exp(-.5*(r/wd)**2);k_=np.maximum(k_-.01,0)/.99*sm(*a,c)*(1-sm(*b,c));s+=h*much*k_*top*sm(-.2,.2,n[:,2]+.7*np.abs(n[:,0]))
    Y=Y+s[:,None]*n*(z[:,None]);return (Y-X)[key],w[key]
