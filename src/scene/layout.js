import {clamp} from '../logic/common.js'
import {shopSize} from '../data/glossary.js'
export const mix=(a,b,k)=>a+(b-a)*k
export const ease=x=>1-(1-clamp(x,0,1))**3
export const smooth=(x,a=0,b=1)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)}
export const arc=x=>Math.sin(clamp(x,0,1)*Math.PI)
export function layout(v,battle=false){
 const {w,h,narrow}=v,cx=w*.5,cy=h*.5
 const k=narrow?Math.min(1.25,w/900):Math.min(1.14,w/1600,h/900)
 const field=narrow?Math.min(w-24,1100):Math.min(w-475,1120*k)
 const step=field/7
 const shopH=narrow?step*1.31:Math.min(step*1.325,232*k)
 const unitH=narrow?step*1.19:step*(battle?1.24:1.19)
 const band=narrow?clamp((h-1000)*.12,50,157):Math.min((h-900)*.17,40)
 const shopY=cy-(narrow?180+band:209*k+band)
 const fieldY=cy+(narrow?26:44*k)
 const handY=narrow?h-264:cy+312*k+band*1.36
 const lineY=cy-(narrow?82+band*.4:81*k)
 const mid=narrow?cy-30:cy+3
 const gap=narrow?150+band*.4:143*k+band*.62
 const handW=narrow?140:135*k
 const handH=handW*1.41
 const dealW=narrow?step*.929:step*.927
 const heroX=narrow?110:cx-708*k
 const heroY=narrow?Math.max(h-505,cy+208):handY+14
 const handX=narrow?cx:cx+48*k
 return {v,w,h,cx,cy,narrow,k,field,step,battle,shopY,fieldY,handY,shopH,unitH,dealW,handW,handH,handX,heroX,heroY,lineY,mid,gap,
   battleY:s=>mid+(s===0?gap:-gap),
   row:(index,len,y,s=step)=>({x:cx+(index-(len-1)/2)*s,y}),
   hand:(i,n)=>{
    const space=Math.min(narrow?128:139*k,(narrow?field-115:738*k)/Math.max(1,n-1))
    const dist=i-(n-1)/2,dx=dist*space,u=dx/field
    return {x:handX+dx,y:handY+(narrow?30:19)*k*u*u*6+Math.min(11,n*1.35),rot:-u*.36}
   },
   cash:{x:narrow?cx+282:cx+667*k,y:narrow?h-87:handY+16},
   hero:{x:narrow?cx:cx,y:narrow?h-188:cy+344*k},
   stageW:narrow?w+160:1160*k,
   stageH:narrow?790+band:758*k+band*2.4,
   figureX:narrow?w-93:cx+682*k,
   figureY:narrow?cy+(battle?Math.min(409,Math.max(352,h/2-364)):Math.min(316,Math.max(227,h/2-498))):cy+70*k,
   scale:narrow?.92:k
 }
}
export function config(v,combat=false){
 const angle=v.narrow?.352:combat?.54:.44
 const fov=32
 const distance=v.h/(2*Math.tan(Math.PI*fov/360))
 return {angle,fov,distance}
}
// Project a design-space pointer onto a horizontal plane. The physical sizes
// compensate perspective at that one point, so text and targets still line up.
export function projection(v,combat=false){
 const {fov,angle,distance:d}=config(v,combat)
 const c=Math.cos(angle),s=Math.sin(angle),cx=v.w/2,cy=v.h/2
 function surface(x,y,z=0){
   const py=cy-y,wy=(py*(d-c*z)-s*d*z)/(c*d-py*s),r=(d+wy*s-z*c)/d
   return {x:(x-cx)*r,y:wy,z,r}
 }
 function screen(x,y,z=0){
   const r=d/(d+y*s-z*c)
   return {x:cx+x*r,y:cy-(y*c+z*s)*r,r}
 }
 return {fov,angle,c,s,d,cx,cy,surface,screen}
}
export const midPoint=(x,y,w,h)=>({x,y,w,h})
const slot=(c,zone,i,p,w,h,z,tilt,rot=0)=>({c,zone,i,x:p.x,y:p.y,w,h,z,tilt,rot,flip:0,alpha:1})
// On a phone the first four offers can use almost twice as much of the
// display as a card in a full row. Keep the width when a card is purchased.
export function offers(a,p){
 const n=Math.max(p.shop.length,shopSize[p.tier]+1||4)
 const fit=Math.min(1.68,7/n,(a.lineY-43-391)/a.shopH)
 const k=a.narrow?Math.max(1,fit):1
 const h=a.shopH*k,w=a.dealW*k
 const y=a.narrow?Math.max(391+h*.5,Math.min(a.shopY,a.lineY-43-h*.5)):a.shopY
 return {h,w,y,k}
}
export function lineScale(l,n){
 if(!l.narrow||n>=7)return 1
 const room=l.battle?Math.min(l.gap*.74,l.battleY(1)-241,l.h-403-l.battleY(0)):
    Math.min(l.fieldY-l.lineY-40,l.heroY-94-l.fieldY)
 return Math.max(1,Math.min(l.battle?1.54:1.47,7/Math.max(1,n),2*room/l.unitH))
}
export function roster(lay,p,ghost){
 const a=lay,all=[]
 const wide=a.narrow?0:28
 const row=offers(a,p)
 for(let i=0;i<p.shop.length;i++){
   const c=p.shop[i],n=p.shop.length
   const spacing=Math.min(a.step*row.k+wide,(a.field-row.w)/(n-1||1))
   const wh=c.kind==='s'?.935:1
   const pt=a.row(i,n,row.y,spacing)
   all.push(slot(c,'shop',i,pt,row.w*wh,row.h*wh,27,.084))
 }
 const create=ghost?.zone==='hand'&&p.board.length<7&&ghost.c.kind==='u'&&ghost.at>=0
 const skip=ghost?.zone==='board'&&ghost.at>=0
 const line=p.board.slice()
 if(create)line.splice(ghost.at,0,null)
 else if(skip){line.splice(ghost.i,1);line.splice(ghost.at,0,null)}
 const k=lineScale(a,line.length)
 for(let i=0;i<line.length;i++){
   const c=line[i]
   if(!c)continue
   const pt=a.row(i,line.length,a.fieldY,a.step*k)
   all.push(slot(c,'board',p.board.indexOf(c),pt,a.step*.888*k,a.unitH*k,29,.118))
 }
 for(let i=0;i<p.hand.length;i++){
    const pt=a.hand(i,p.hand.length)
    all.push(slot(p.hand[i],'hand',i,pt,a.handW,a.handH,141+i*4.2,.235,pt.rot))
 }
 return all
}
export function company(lay,boards){
 const all=[]
 for(const s of [1,0]){
  const row=boards[s]
  for(let i=0;i<row.length;i++){
   const c=row[i],n=row.length
   const f=lay.narrow?lineScale(lay,n):n<=4?1.105:n<=6?1.03:1
   const spacing=Math.min(lay.step*(lay.narrow?f:1.12),(lay.field-lay.step*.91*(lay.narrow?f:1))/(n-1||1))
   const pt=lay.row(i,n,lay.battleY(s),spacing)
   const x=slot(c,'battle',i,pt,lay.step*.912*f,lay.unitH*f,27,.16)
   x.side=s;all.push(x)
  }
 }
 return all
}
export function atPoint(slots,x,y){
 return slots.filter(el=>{
   const dx=x-el.x,dy=y-el.y
   return Math.abs(dx*Math.cos(el.rot)-dy*Math.sin(el.rot))<el.w/2+3&&Math.abs(dx*Math.sin(el.rot)+dy*Math.cos(el.rot))<el.h/2+3
 }).sort((a,b)=>b.z-a.z)[0]
}
export function dropIndex(lay,p,drag,x,y){
 const n=p.board.length-(drag.zone==='board'?1:0)
 const scale=lineScale(lay,n+1)
 if(Math.abs(y-lay.fieldY)>lay.unitH*scale*.73||Math.abs(x-lay.cx)>lay.field*.55)return -1
 return clamp(Math.round((x-lay.cx)/(lay.step*scale)+n/2),0,n)
}
