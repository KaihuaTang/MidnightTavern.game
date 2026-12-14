export const tau=2*Math.PI
export const sat=t=>Math.max(0,Math.min(t,1))
export const seed=(i,s)=>{const n=Math.sin(192.88*i+s*9.31)*31873.72;return n-Math.floor(n)}
export const at=(p,n,x,y=0)=>({x:p.x+n.x*x-n.y*y,y:p.y+n.y*x+n.x*y})
export function gradient(c,a,b,stops){
 const g=c.createLinearGradient(a.x,a.y,b.x,b.y)
 for(const [u,col] of stops)g.addColorStop(u,col)
 return g
}
export function shine(c,x,y,w,h,tint,alpha=.5,angle=0){
 if(alpha<.002||w<.05||h<.05)return
 c.save()
 c.globalCompositeOperation='lighter';c.globalAlpha*=sat(alpha)
 c.translate(x,y);c.rotate(angle);c.scale(w,h)
 const g=c.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,tint);g.addColorStop(.23,tint+'a5');g.addColorStop(.53,tint+'43');g.addColorStop(1,tint+'00')
 c.fillStyle=g;c.fillRect(-1,-1,2,2)
 c.restore()
}
export function fill(c,col,stroke,w=1){
 c.fillStyle=col;c.fill()
 if(stroke&&w>.02){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
export function line(c,col,w){
 if(w<.05)return
 c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
// Fill a variable-width strip along a sampled curve. Both sides use central
// differences so a cusp stays bounded when the camera looks along the stroke.
export function strip(c,points,color){
 if(points.length<2)return
 c.beginPath()
 const n=points.length-1
 for(const side of [1,-1])for(let j=0;j<=n;j++){
    const i=side===1?j:n-j,p=points[i],a=points[Math.max(i-1,0)],b=points[Math.min(i+1,n)]
    const dx=b.x-a.x,dy=b.y-a.y
    const r=(p.width*side+(p.offset||0))/Math.max(.01,Math.hypot(dx,dy))
    c.lineTo(p.x-dy*r,p.y+dx*r)
 }
 c.closePath();fill(c,color)
}
export function ribbon(c,n,sample,color){
 const p=[]
 for(let i=0;i<=n;i++)p.push(sample(i/n))
 strip(c,p,color)
}
export function shard(c,x,y,r,rot,tint){
 if(r<.25)return
 c.save();c.translate(x,y);c.rotate(rot)
 c.beginPath()
 for(let i=0;i<4;i++){
   c.lineTo(i%2?r*.64:r,0)
   c.quadraticCurveTo(r*.115,r*.115,0,i%2?r:r*.64)
   c.rotate(Math.PI/2)
 }
 fill(c,tint);c.restore()
}
