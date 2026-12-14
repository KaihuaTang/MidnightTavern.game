// Short, deterministic gesture for each printed symbol. The two endpoints are
// projected separately by the live camera so marks still attach in photo mode.
// Prefer the edges of a token. Leave the face and the damage figures legible.
import {hue,drawSymbol} from './symbols.js'
import {breach} from './action/impact.js'
import {swarm} from './action/swarm.js'
import {plume} from './action/pressure.js'
import {ribbon,gradient,shine} from './action/ink.js'
import {mix,ease,arc,smooth} from './layout.js'

const tau=Math.PI*2
const limit=x=>Math.max(0,Math.min(x,1))
function ink(c,x,y,r,col,a=1){
 if(r<.1||a<.01)return
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'#fffeed');g.addColorStop(.2,col);g.addColorStop(1,col+'00')
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=a;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
}
function stroke(c,col,w,core=false){
 c.strokeStyle=col;c.lineWidth=w;c.stroke()
 if(core){c.strokeStyle='#fffede';c.lineWidth=Math.max(1.4,w*.34);c.stroke()}
}
function fill(c,col){c.fillStyle=col;c.fill()}
function sigil(c,op,x,y,r,u,col=hue[op]){
 r*=.88+.2*arc(u*2.6)
 c.save();c.translate(x,y);c.rotate(-.18*(1-ease(u*2)))
 c.globalCompositeOperation='source-over'
 c.shadowColor=col;c.shadowBlur=11
 c.beginPath();c.arc(0,0,r,0,tau);c.fillStyle='#111020';c.fill()
 c.shadowBlur=0;stroke(c,col,r*.082);drawSymbol(c,op,0,0,r*.74,col,2.3)
 c.restore()
}
function sparkle(c,x,y,r,col='#fff8cd'){
 if(r<.4)return
 c.save();c.translate(x,y)
 c.beginPath()
 for(let i=0;i<4;i++){c.lineTo(r,0);c.quadraticCurveTo(r*.17,r*.17,0,r);c.rotate(tau/4)}
 fill(c,col);c.restore()
}
function tracer(c,x,y,u,col,bend){
 // Curved energy thread follows the source. Its head reaches before the
 // number flashes. Shrink from the tail, don't cover a whole row for long.
 const a=limit((u-.27)*2.8),b=limit(u*2.6)
 const at=t=>[x*t,y*t-4*t*(1-t)*bend]
 if(b-a>.002){
  c.beginPath();c.moveTo(...at(a))
  for(let i=1;i<=20;i++)c.lineTo(...at(mix(a,b,i/20)))
  c.shadowColor=col;c.shadowBlur=8;stroke(c,col,4,true);c.shadowBlur=0
  ink(c,...at(b),28,col,.8)
 }
}
function hunt(c,u,col){
 c.save();c.rotate(.52)
 for(let i=-1;i<=1;i++){
   const f=limit((u-.045*(1-i))*3.48),r=1-smooth(u,.58,.95)
   const x=i*39,y=-116+227*f
   if(f===0)continue
   c.save();c.translate(x,0)
   c.beginPath();c.moveTo(15,-114)
   c.quadraticCurveTo(-22*r,y*.24,-15,y);c.quadraticCurveTo(13*r,y*.24,15,-114)
   fill(c,'#531b14d9');stroke(c,'#702311',7*r+.2);stroke(c,col,4*r+.2,true)
   c.beginPath();c.moveTo(10,-104);c.quadraticCurveTo(-20*r,y*.24,-15,y)
   stroke(c,'#ffed97',4.5*r+.2)
   ink(c,-15,y,42,col,1-u);sparkle(c,-15,y,r*14)
   c.restore()
 }
 c.restore()
}
function conductor(c,x,y,u,col,travel=.42){
 const d=Math.hypot(x,y)
 if(d<1)return
 // A narrow incoming rail, bright ceramic couplers and the advancing
 // current. Every leg has its own duration, set by the serial circuit.
 const b=limit(u/travel),a=smooth(u,travel,.94)
 c.save();c.rotate(Math.atan2(y,x))
 const pulse=arc(b)
 const point=(t,j)=>{
    const k=mix(a,b,t)
    return {x:d*k,y:j*9+arc(k)*Math.sin(35*k-u*19)*Math.cos(17*k+u*21)*5}
 }
 for(const side of [-1,1]){
   c.beginPath();c.moveTo(d*a,side*9)
   for(let i=1;i<=20;i++){
     const p=point(i/20,side)
     c.lineTo(p.x,p.y)
   }
   stroke(c,'#061d29b8',4.3)
   stroke(c,col,2.1)
 }
 const rail=gradient(c,point(0,0),point(1,0),[[0,'#24dbfe2e'],[.65,'#18d1ff81'],[1,'#baffff']])
 ribbon(c,23,t=>({...point(t,0),width:13*arc(t)**.67}),rail)
 ribbon(c,23,t=>({...point(t,0),width:1.8*arc(t)**.67}),'#e1ffff')
 for(const [x0,alpha] of [[0,1-a],[d,smooth(b,.67,1)]]){
   if(alpha<.01)continue
   c.save();c.translate(x0,0);c.globalAlpha*=alpha
   c.beginPath();c.roundRect(-10,-14,20,28,4)
   fill(c,'#21435e');stroke(c,col,2.6)
   c.beginPath();c.moveTo(-3,-7);c.lineTo(4,0);c.lineTo(-3,7)
   stroke(c,'#c9ffff',3.7)
   c.restore()
 }
 shine(c,d*b,0,62,29,col,.81*(1-a))
 c.beginPath();c.moveTo(d*b-11,-15);c.lineTo(d*b+7,0);c.lineTo(d*b-11,15)
 stroke(c,'#c1ffff',4.8*pulse+.1)
 c.restore()
}
function harvest(c,x,y,u,col,travel=.48){
 const d=Math.hypot(x,y)
 for(let i=0;i<3;i++){
   const f=limit((u-i*.059)/travel),tail=limit(f-.48+smooth(u,travel+.065,.94)*.48)
   const v=28*(i-1)
   const at=k=>({x:x*k+Math.sin(k*6+v)*31*arc(k),y:y*k-(Math.min(152,58+.13*d)+v)*arc(k)})
   const g=at(f)
   if(f<=tail)continue
   const grad=gradient(c,at(tail),g,[[0,col+'00'],[.53,'#419e6ee0'],[1,'#edffb0']])
   ribbon(c,22,t=>({...at(mix(tail,f,t)),width:(7+3*i)*t**1.87}),grad)
   c.save();c.translate(g.x,g.y);c.scale(.88+.14*i,.88+.14*i)
   c.rotate(.3*Math.sin(i+u*11))
   c.beginPath();c.moveTo(0,-23);c.bezierCurveTo(-25,1,-12,12,0,12);c.bezierCurveTo(15,12,19,-4,0,-23)
   fill(c,'#182342');stroke(c,col,2.7)
   for(const x0 of [-4,4]){
     c.beginPath();c.ellipse(x0,0,1.93,4,0,0,tau);fill(c,'#eeffbd')
   }
   shine(c,0,0,32,43,'#9dfa60',.48)
   c.restore()
 }
}
function fire(c,x,y,u,col){
 const d=Math.hypot(x,y)
 const head=ease(u/.196),tail=ease((u-.19)/.55)
 c.save();c.rotate(Math.atan2(y,x))
 if(d>1&&head>tail){
   const sheet=t=>{
     const p=mix(tail,head,t)
     return {x:d*p,y:arc(p)*(Math.sin(p*8-15*u)*11-23),width:arc(t)**.72*24*(1-u)}
   }
   const dye=gradient(c,sheet(0),sheet(1),[[0,'#a1240c00'],[.26,'#f42c0bcc'],[.75,'#ff823d'],[1,'#fff588']])
   ribbon(c,24,sheet,dye)
   ribbon(c,24,t=>({...sheet(t),offset:sheet(t).width*.44,width:sheet(t).width*.27}),'#ffef8a')
 }
 c.restore()
 if(head<.01)return
 c.save();c.translate(x*head,y*head+28)
 const flare=arc(limit((u-.04)*1.31))
 shine(c,0,-12,102,64,'#ff5b21',.59*flare)
 for(let j=-2;j<=2;j++){
   c.save();c.translate(j*24,0);c.rotate(-Math.PI*.5+j*.13)
   const v=limit((u-.056-.033*(j+2))*1.33)
   const h=(133-26*Math.abs(j))*arc(v)**.82
   plume(c,0,0,h,26*arc(v)**.66,Math.sin(v*9+j)*23,u+j,'#ff4b14','#ffd437')
   c.restore()
 }
 c.restore()
}

function venom(c,u,col){
 // Two curved fangs and one bead sinking between them. Keep the center
 // clear for the keyword plaque, especially on small portrait layouts.
 const f=ease(u*4.3),fade=1-smooth(u,.45,.92)
 for(const s of [-1,1]){
   c.save();c.translate(s*48,-117+(1-f)*-37);c.scale(s,1)
   c.globalAlpha*=fade
   const g=c.createLinearGradient(0,0,0,109)
   g.addColorStop(0,'#32632c00');g.addColorStop(.46,'#143c24');g.addColorStop(1,'#99ff35')
   c.beginPath();c.moveTo(-11,13);c.bezierCurveTo(-2,67,-16,97,-35,122)
   c.bezierCurveTo(-9,109,28,62,19,5);c.closePath()
   fill(c,g);stroke(c,col,2.4)
   c.beginPath();c.moveTo(10,33);c.quadraticCurveTo(8,84,-26,110);stroke(c,'#edff9d',3)
   const v=limit((u-.177)/.49),r=8*arc(v)
   c.beginPath();c.ellipse(-31,119+v*v*79,r,r*1.46,0,0,tau)
   fill(c,col);ink(c,-31,119+v*v*79,31,col,arc(v)*.89)
   c.restore()
 }
}
function slip(c,x,y,u,col){
 const k=ease(2.45*u)
 for(let i=0;i<2;i++){
   const f=i?1-k:k
   c.save();c.translate(f*x,f*y+arc(k)*(i?-42:42));c.rotate((i?-1:1)*.22*arc(k))
   c.beginPath();c.roundRect(-68,-79,136,158,9)
   c.setLineDash([39,8]);c.lineDashOffset=55*u
   stroke(c,'#330e1a',9);stroke(c,i?'#ffeded':col,4,true);c.setLineDash([])
   for(let j=0;j<9;j++){
     const h=Math.sin(j+u*26)*30
     c.fillStyle=j%2?col:'#fff0dc'
     c.fillRect((j%2?-1:1)*70+h,-72+17*j,Math.sin(32*u+j)*36,2+(j%3)*3)
   }
   c.restore()
 }
 c.save();c.translate(x*.5,y*.5)
 c.beginPath();c.moveTo(4,-120);c.lineTo(-18,-5);c.lineTo(14,-13);c.lineTo(-4,121)
 stroke(c,'#73140c',11);stroke(c,col,7,true)
 ink(c,0,0,64,col,arc(u));c.restore()
}
function shell(c,u,col){
 const apart=ease((u-.27)*2.2)
 c.save();c.scale(.73+.27*ease(u*4),.73+.27*ease(u*4));c.rotate(.12*Math.sin(Math.min(.26,u)*72)*(1-apart))
 for(const j of [-1,1]){
   c.save();c.translate(j*apart*63,j*apart*86+apart*apart*62);c.rotate(j*apart*1.48);c.globalAlpha*=1-apart*.71
   c.beginPath();c.moveTo(-52,2)
   for(let i=-4;i<=4;i++)c.lineTo(i*11,i%2?-9:10)
   c.lineTo(52,2)
   if(j<0)c.bezierCurveTo(37,-103,-37,-103,-52,2)
   else c.bezierCurveTo(63,85,-63,85,-52,2)
   const g=c.createRadialGradient(-21,-24,4,-18,-16,83)
   for(const [f,a] of [[0,'#fff3ff'],[.27,'#eab7ff'],[.59,'#bb79e5'],[.86,'#652999'],[1,'#de8cf5']])g.addColorStop(f,a)
   fill(c,g);stroke(c,'#fae4ff',3)
   c.clip()
   c.beginPath();c.ellipse(-23,-33,7,17,.58,0,tau);fill(c,'#fff8ffcc')
   c.beginPath();c.arc(-32,-13,4,0,tau);fill(c,'#fff9ffb5')
   for(let i=0;i<9;i++){
     c.beginPath();c.arc(Math.cos(2*i)*39,j*(15+Math.sin(i*5)*42),i%2?6:4,0,tau);fill(c,'#611784a3')
   }
   c.restore()
 }
 ink(c,0,0,43+62*apart,col,arc(apart)*.79)
 c.restore()
}
function rally(c,x,y,u,col,minor,travel=.48){
 const d=Math.hypot(x,y)
 c.save();c.rotate(Math.atan2(y,x))
 // A tapered, striped breath carries each supporter's call. Show the
 // recipient's pulse only once, even when several allies answer together.
 if(d>70){
   const a=smooth(u,travel*.52,.81),b=limit(u/travel)
   const path=t=>{
     const k=mix(a,b,t)
     return {x:d*k,y:0,width:(21+55*k)*arc(t)**.63}
   }
   const g=gradient(c,path(0),path(1),[[0,col+'00'],[.59,col+'41'],[1,col+'a3']])
   ribbon(c,19,path,g)
   for(let j=0;j<3;j++){
     const k=(u-j*.058)/travel
     if(k<=0||k>=1)continue
     const r=(22+43*k)*arc(k)**.46
     c.beginPath();c.moveTo(k*d-r*.61,-r)
     c.lineTo(k*d-r*.26,-r*.53);c.lineTo(k*d,0)
     c.lineTo(k*d-r*.26,r*.53);c.lineTo(k*d-r*.61,r)
     stroke(c,'#1a290f',12);stroke(c,col,7,true)
   }
 }
 c.restore()
 if(minor)return
 const f=limit((u-travel*.59)/(1-travel*.59))
 if(f===0)return
 c.save();c.translate(x,y)
 const push=ease(f)
 for(const j of [-1,1]){
   c.save();c.scale(j,1)
   for(let i=-1;i<=1;i++){
     c.save();c.rotate(i*.54)
     const r=60+push*(27+12*(1-Math.abs(i))),h=30*arc(f)
     c.beginPath();c.moveTo(r,0);c.lineTo(r+h*.83,-9);c.lineTo(r+h,-1)
     c.lineTo(r+h*.82,9);c.closePath()
     fill(c,col);stroke(c,'#283d16',2.7)
     shine(c,r,0,33,16,col,arc(f)*.81)
     c.restore()
   }
   c.restore()
 }
 c.restore()
}

function graft(c,x,y,u,col){
 const b=limit(2.28*u),n=Math.min(17,Math.max(6,Math.round(Math.hypot(x,y)/37)))
 const at=i=>[x*i,y*i-(33+21*Math.sin(13*i))*arc(i)+14]
 c.beginPath()
 for(let i=0;i<=45;i++)c.lineTo(...at(i*b/45))
 stroke(c,'#185332',9);stroke(c,col,5,true)
 for(let i=0;i<n;i++){
  const f=i/(n-1),r=ease((b-f+.01)*4+.25*u)
  if(r<.01)continue
  c.save();c.translate(...at(f));c.rotate((i%2?-1:1)*(.48+.24*Math.cos(3*u+4*i))-.19)
  c.scale(r,r)
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(18,-35,50,-19);c.quadraticCurveTo(31,12,0,0)
  fill(c,i%3===0?'#e4fa83':'#45d689');stroke(c,'#155438',2)
  c.beginPath();c.moveTo(0,0);c.lineTo(36,-16);stroke(c,'#f8ffbd',2)
  c.restore()
 }
 if(u>.29){
  const g=ease((u-.29)*4.2)
  c.save();c.translate(x,y-23);c.rotate(g)
  for(let i=0;i<7;i++){
   c.rotate(tau/7);c.beginPath();c.ellipse(26*g,0,27*g,13*g,0,0,tau)
   fill(c,i%2?'#fff2be':'#ffd1c8');stroke(c,'#ffab6c',1.5)
  }
  ink(c,0,0,32*g,'#ffb22c',1);c.restore()
 }
}
function stamp(c,u,col,welcome){
 const r=1-smooth(u,.08,.34)
 c.save();c.scale(1+r*.65,1+r*.65);c.rotate(-.33+r*.49)
 if(welcome){
   c.translate(0,-20-60*r)
   c.beginPath();c.roundRect(-83,-42,166,84,8)
   fill(c,'#493120');stroke(c,col,5)
   drawSymbol(c,'welcome',0,0,57,col,1.4)
   stroke(c,'#fff0c8',2)
 }else{
   c.beginPath();c.arc(0,0,62,0,tau);fill(c,'#5a061abb');stroke(c,col,7,true)
   c.beginPath();c.arc(0,0,51,0,tau);stroke(c,'#ff9eae',2)
   drawSymbol(c,'dues',0,0,37,'#fff4d7',2.5)
 }
 c.restore()
 if(u<.32)return
 for(let i=0;i<18;i++){
   const b=(u-.32)/.68,x=Math.cos(i*3.82),y=Math.sin(i*3.82)
   const d=50+ease(b)*47+(i%4)*15
   c.save();c.translate(d*x,d*y+b*b*86);c.rotate(x+u*7)
   c.fillStyle=i%2?col:'#fff3ac'
   if(welcome)c.fillRect(-4,-9,11,19)
   else sparkle(c,0,0,14*arc(b),i%3?col:'#fff4ca')
   c.restore()
 }
}
function facets(c,u,col){
 for(let j=-3;j<=3;j++){
   const g=ease((u-.077*Math.abs(j))*4)
   if(g<.01)continue
   c.save();c.translate(j*20,73-9*Math.abs(j));c.rotate(j*.36);c.scale(g,g)
   const r=13+4*Math.sin(j*5),h=69-14*Math.cos(j*3)+12*Math.cos(4*j)
   c.beginPath();c.moveTo(0,17);c.lineTo(-r,-h*.68);c.lineTo(3,-h);c.lineTo(r,-h*.65);c.closePath()
   fill(c,j%2?'#1575daec':'#9ef3ffef');stroke(c,'#dcffff',2)
   c.beginPath();c.moveTo(0,17);c.lineTo(3,-h);c.lineTo(r,-h*.65);c.closePath();fill(c,'#7265c6b8')
   sparkle(c,3,-h,(.63+.37*Math.sin(4*j+u*9))*17)
   c.restore()
 }
 ink(c,0,57,125,col,arc(u)*.8)
}
function surf(c,x,y,u,col){
 const b=ease(1.64*u),g=arc(u)
 c.save();c.translate(x*b,y*b-47*g);c.scale(x<0?-1:1,1)
 const wave=12*Math.sin(u*10)
 c.beginPath();c.moveTo(-137,34);c.bezierCurveTo(-62,39,-82,-82,10,-61+wave)
 c.quadraticCurveTo(55,-55+wave,41,-16);c.bezierCurveTo(27,-48,-27,-16,7,8)
 c.quadraticCurveTo(36,35,102,-5);c.quadraticCurveTo(68,73,-137,34)
 const gl=c.createLinearGradient(0,-55,0,45)
 gl.addColorStop(0,'#e9fff4');gl.addColorStop(.33,'#02f4c7');gl.addColorStop(1,'#0a4daf')
 fill(c,gl);stroke(c,'#9cfff9',2.5)
 for(let j=0;j<13;j++){
   const a=limit((u-j*.019)*1.4)
   const dx=Math.cos(j*4)*142,dy=-arc(a)*(90+40*Math.sin(j*3))
   c.beginPath();c.arc(dx*a,dy+29,Math.abs(3+5*Math.sin(j*4)),0,tau);fill(c,j%2?col:'#f5fffd')
 }
 ink(c,-20,0,91,col,g*.64);c.restore()
}
function feathers(c,u,col){
 const open=ease(u*2)
 for(const s of [-1,1]){
  c.save();c.scale(s,1);c.rotate(.64-1.1*open)
  for(let j=0;j<6;j++){
    c.rotate(.115)
    const l=158-j*14
    c.beginPath();c.moveTo(0,9);c.bezierCurveTo(39,-49,l*.72,-10,l,-62)
    c.quadraticCurveTo(l*.95,2,l*.5,6);c.quadraticCurveTo(24,6,0,9)
    fill(c,j%2?'#ad6ddbce':'#fffaffdb');stroke(c,col,1.8)
  }
  c.restore()
 }
 c.beginPath();c.ellipse(0,-54-58*open,62,16,.08,0,tau)
 stroke(c,'#8a60f8',8);stroke(c,'#fff1d7',3);ink(c,0,-90,84,col,.68*open)
}
function specter(c,u,col){
 const rise=ease(u*.85)
 c.save();c.translate(0,-rise*84);c.rotate(.17*Math.cos(u*6))
 for(let i=0;i<5;i++){
  const x=(i-2)*16
  c.beginPath();c.moveTo(x-15,0);c.quadraticCurveTo(x+22,54,x+23*Math.sin(3*u+i),106+18*Math.cos(i+u*9));c.quadraticCurveTo(x+27,44,x+19,0);fill(c,'#a361f57b')
 }
 c.beginPath();c.arc(0,0,52,0,tau);fill(c,'#38174c');stroke(c,col,4,true)
 drawSymbol(c,'death',0,0,46,'#fff8ff',2)
 ink(c,-12,-5,14,col,.9);ink(c,12,-5,14,col,.9)
 c.restore()
}
// Also used by the miniature interactive lessons. No time or random reads.
export function ritual(c,from,to,op,u,scale=1,quiet=false,minor=false,{angle=0,physical=false,travel}={}){
 const col=hue[op]
 if(!col)return
 c.save();c.globalCompositeOperation='source-over'
 c.lineJoin=c.lineCap='round'
 c.translate(from.x,from.y);c.scale(scale,scale)
 const x=(to.x-from.x)/scale,y=(to.y-from.y)/scale
 c.globalAlpha*=smooth(u,0,.075)*(1-smooth(u,.52,.99))
 if(!quiet){
   switch(op){
     case 'hunt':hunt(c,u,col);break
     case 'circuit':conductor(c,x,y,u,col,travel);break
     case 'soul':harvest(c,x,y,u,col,travel);break
     case 'trail':fire(c,x,y,u,col);break
     case 'slip':slip(c,x,y,u,col);break
     case 'hatch':
       shell(c,u,col)
       swarm(c,{x:0,y:0},{x:0,y:0},u*.72-.122,.171,.91,83,true)
       break
     case 'rally':rally(c,x,y,u,col,minor,travel);break
     case 'graft':graft(c,x,y,u,col);break
     case 'dues':case 'welcome':
       if(x||y)tracer(c,x,y,u,col,75)
       c.save();c.translate(x,y);stamp(c,u,col,op==='welcome');c.restore();break
     case 'crystal':
       tracer(c,x,y,u,col,42)
       c.save();c.translate(x,y);facets(c,u,col);c.restore();break
     case 'tide':surf(c,x,y,u,col);break
     case 'death':specter(c,u,col);break
     case 'S':breach(c,u,col,angle,physical);break
     case 'R':feathers(c,u,col);break
     case 'V':venom(c,u,col);break
   }
 }
 if(!minor&&op!=='death'&&op!=='S'&&(op!=='V'||quiet)){
  const height=op==='circuit'||op==='rally'?58:76
  sigil(c,op,x-46,y-height-(quiet?0:13*u),24,quiet?.5:u)
 }
 c.restore()
}

