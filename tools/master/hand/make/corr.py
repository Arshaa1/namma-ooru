from skin import *
W4=four(W);MAXA={0:90,1:105,2:70};TMAX={0:40,1:55,2:75}
def ideal(P,i,ax,deg,b_=None):
    """the skin turned round the joint like flesh round a bone: no point comes nearer to the joint; in the crease the two sides meet on one plane"""
    w=W[:,DESC[i]].sum(1);c=CJ[i];r=P-c;q=Ro.from_rotvec(np.outer(np.radians(deg)*w,ax)).apply(r)
    return q+c,w
def crease(q,i,ax,deg,w,soft=.0016):
    c=CJ[i];x0=unit(CJ[i+1]-c if (i-1)%3<2 else JR[(FN+('thumb',))[(i-1)//3]][3]-c);t=rv(ax,deg/2)@x0;b=np.cross(ax,t)   # t along, b into the crease
    if (rv(ax,30)@x0)@np.cross(ax,x0)<0:b=-b
    r=q-c;s=r@t;h=r@b;side=np.where(w>.5,1,-1);d=s*side;m=sm(.000,.004,h)*(w>.002)*(w<.998 if False else 1)*(np.linalg.norm(r,axis=1)<.03)
    want=soft*np.logaddexp(0,d/soft);return q+((want-d)*side*m)[:,None]*t,m
if __name__=='__main__':
    import sys
    SHP={}
    # the four knuckles bend as one row: the ideal is worked out for all four together and shared out between the fingers
    wi=np.stack([W[:,DESC[BI[n+'_01']]].sum(1) for n in FN],1);wt=wi.sum(1);sh=wi/np.maximum(wt,1e-6)[:,None];zc=np.array([CJ[BI[n+'_01']] for n in FN]);deg=MAXA[0]
    # where across the hand a point lies decides which joint it turns about
    zz=np.clip(P0[:,2],zc[:,2].min(),zc[:,2].max());o=np.argsort(zc[:,2]);c=np.stack([np.interp(zz,zc[o,2],zc[o,k]) for k in range(3)],1);c[:,2]=P0[:,2]
    # sharper on the back (a knuckle), softer in the palm
    r=P0-c;q=c+Ro.from_rotvec(np.outer(np.radians(deg)*wt,FLEX)).apply(r);t=rv(FLEX,deg/2)@np.array([-1.,0,0]);b=rv(FLEX,deg/2)@np.array([0,-1.,0]);t=np.array([-np.cos(np.radians(45)),-np.sin(np.radians(45)),0]);b=np.array([np.sin(np.radians(45)),-np.cos(np.radians(45)),0])
    x=q-c;s_=x@t;h=x@b;side=np.where(wt>.5,1,-1);m=sm(.001,.006,h)*(wt>.004)*(np.linalg.norm(x,axis=1)<.034);dd=s_*side;soft=.0022;q=q+((soft*np.logaddexp(0,dd/soft)-dd)*side*m)[:,None]*t
    # the round head of each knuckle, and the hollow between two of them
    out=-b;lat=np.min(np.abs(P0[:,2][:,None]-zc[:,2][None]),1);on=sm(.004,.010,-h)*(1-sm(.008,.018,np.abs(s_)));q=q+out*(on*(.0022*np.exp(-(lat/.0052)**2)-.0012*np.exp(-((lat-.0100)/.0035)**2)))[:,None]
    z=((wt>.003)&(wt<.997)).astype(float);z=np.clip(smooth(z[:,None],None,3)[:,0]*1.5,0,1);q=smooth(q,z,5,.4)
    A=lbsA(W4,fk({BI[n+'_01']:rv(FLEX,deg) for n in FN}));d=np.einsum('nij,nj->ni',np.linalg.inv(A[:,:3,:3]),q-A[:,:3,3])-P0;far=np.linalg.norm(P0-c,axis=1);d*=(1-sm(.026,.040,far))[:,None];d[K['arm']>=0]=0
    shs=smooth(sh,None,2);shs/=np.maximum(shs.sum(1,keepdims=True),1e-6)
    for k,n in enumerate(FN):v=d*shs[:,k:k+1];v[np.abs(v).max(1)<2e-5]=0;SHP[n+'_01']=v;print(n,1,'moved',(np.abs(v).max(1)>0).sum(),'most mm %.1f'%(np.linalg.norm(v,axis=1).max()*1000))
    for n in FN+('thumb',):
        for a in range(3):
            if a==0:continue
            i=BI[f'{n}_0{a+1}'];deg=(TMAX if n=='thumb' else MAXA)[a];ax=tax(a) if n=='thumb' else FLEX
            q,w_=ideal(P0,i,ax,deg)
            if not(n=='thumb' and a==0):q,m=crease(q,i,ax,deg,w_)
            z=(w_>.003)&(w_<.997);z=smooth(z.astype(float)[:,None],None,3)[:,0];q=smooth(q,np.clip(z*1.5,0,1),4,.4)
            A=lbsA(W4,fk({i:rv(ax,deg)}));d=ap(np.linalg.inv(A),q)-P0 if False else np.einsum('nij,nj->ni',np.linalg.inv(A[:,:3,:3]),q-A[:,:3,3])-P0
            far=np.linalg.norm(P0-CJ[i],axis=1);d*=(1-sm(.022,.036,far))[:,None];d[K['arm']>=0]=0;d[np.abs(d).max(1)<2e-5]=0;SHP[f'{n}_0{a+1}']=d;print(n,a+1,'moved',(np.abs(d).max(1)>0).sum(),'most mm %.1f'%(np.linalg.norm(d,axis=1).max()*1000))
    np.savez('shp.npz',W4=W4,**SHP)
