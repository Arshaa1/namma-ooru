// what can be seen of the hand from one side: nearest face for every pixel, and nearest face that looks at the viewer (the room draws only those)
#include <math.h>
void see(const float*p,const int*t,int nt,int W,int H,int*any,int*front,float*za,float*zf){
 for(int i=0;i<W*H;i++){any[i]=front[i]=-1;za[i]=zf[i]=-1e9f;}
 for(int k=0;k<nt;k++){const float*a=p+3*t[3*k],*b=p+3*t[3*k+1],*c=p+3*t[3*k+2];float A=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(fabsf(A)<1e-9f)continue;
  int x0=ceilf(fminf(a[0],fminf(b[0],c[0]))),x1=floorf(fmaxf(a[0],fmaxf(b[0],c[0]))),y0=ceilf(fminf(a[1],fminf(b[1],c[1]))),y1=floorf(fmaxf(a[1],fmaxf(b[1],c[1])));if(x0<0)x0=0;if(y0<0)y0=0;if(x1>=W)x1=W-1;if(y1>=H)y1=H-1;
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float u=((b[0]-x)*(c[1]-y)-(b[1]-y)*(c[0]-x))/A,v=((c[0]-x)*(a[1]-y)-(c[1]-y)*(a[0]-x))/A,w=1-u-v;if(u<0||v<0||w<0)continue;float z=u*a[2]+v*b[2]+w*c[2];int i=y*W+x;if(z>za[i]){za[i]=z;any[i]=k;}if(A>0&&z>zf[i]){zf[i]=z;front[i]=k;}}}}
