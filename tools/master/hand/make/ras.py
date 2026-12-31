import numpy as np
def raster(uv,T,A,S):
    """attributes A of the points, laid out in the picture; returns (S,S,k), mask"""
    out=np.zeros((S,S,A.shape[1]),'f4');mk=np.zeros((S,S),bool);U=uv*S-.5
    for t in T:
        a,b,c=U[t];x0,y0=np.floor(np.minimum(np.minimum(a,b),c)).astype(int);x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,S-1),min(y1,S-1);d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if abs(d)<1e-12 or x1<x0 or y1<y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));w1=((X-a[0])*(c[1]-a[1])-(Y-a[1])*(c[0]-a[0]))/d;w2=((b[0]-a[0])*(Y-a[1])-(b[1]-a[1])*(X-a[0]))/d;w0=1-w1-w2;m=(w0>=-.02)&(w1>=-.02)&(w2>=-.02)
        if m.any():yy,xx=Y[m],X[m];out[yy,xx]=w0[m][:,None]*A[t[0]]+w1[m][:,None]*A[t[1]]+w2[m][:,None]*A[t[2]];mk[yy,xx]=True
    return out,mk
