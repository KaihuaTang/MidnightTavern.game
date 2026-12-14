import * as T from 'three'
import {peek} from '../assets.js'
import {lightPrint} from '../scene/mint.js'
import {suctionBank} from './suckers.js'
import {clamp,smooth} from './actors.js'
import {emptyArms,poseArms,kinks} from './reach.js'

const {sin,cos,PI,hypot}=Math
const tau=PI*2
const vertex=`
varying vec3 normalW;
varying vec3 world;
varying vec2 st;
void main(){
 normalW=normal;
 world=position;
 st=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`
const pigment=`
uniform sampler2D mantle;
uniform float time;
uniform float alarm;
varying vec2 st;
varying vec3 world;
varying vec3 normalW;
void main(){
 vec2 uv=vec2(st.x*.0037-time*.008,st.y);
 vec3 skin=texture2D(mantle,uv).rgb;
 float veins=skin.r+skin.g*.7;
 vec3 n=normalize(normalW);
 vec3 v=normalize(cameraPosition-world);
 vec3 l=normalize(vec3(-.48,.87,.35));
 vec3 h=normalize(v+l);
 float wobble=.047*sin(st.x*.064-time*1.96)+.14*veins;
 // Long split fibres break a wet, narrow travelling specular highlight.
 float groove=st.y*56.549+.39*sin(st.x*.069-time*.84)+.092*sin(st.x*.193+st.y*6.9);
 float tendon=sin(groove)+.36*cos(groove*2.);
 float raw=texture2D(mantle,uv*vec2(1.3,1.74)+.034).r;
 n=normalize(n+vec3(.26,1.,.24)*(wobble+.097*tendon)+vec3(.052,-.039,.008)*sin(3.6*groove)+
  vec3(-.185,-.182,.084)*(raw-.35));
 float fall=.125+.875*max(0.,dot(n,l));
 float rim=pow(1.-abs(clamp(dot(v,n),-1.,1.)),2.6);
 float lobe=pow(max(0.,dot(n,h)),42.);
 float crown=pow(max(dot(n,normalize(vec3(.6,.76,-.14))),.0),3.);
 float cold=pow(max(dot(n,normalize(vec3(.67,-.28,.75))),0.),56.);
 float red=pow(max(dot(n,normalize(vec3(-.76,-.44,.5))),0.),6.);
 float lines=.5+.5*cos(6.2831853*st.y*11.+.052*st.x+.9*sin(st.x*.026));
 float squash=smoothstep(.805,.995,sin(6.2831853*st.y));
 vec3 base=skin*vec3(.76,.63,.54)*(.7+.3*raw);
 base=mix(base,base*vec3(1.39,1.96,.61)+vec3(.065,.0085,.006),.79*squash);
 base*=vec3(.88,.8,.81)+.12*tendon;
 vec3 shine=vec3(1.,.73,.58)*lobe*(.46+1.27*veins)*(.72+.65*lines);
 vec3 ash=vec3(.16,.47,.74);
 vec3 wine=vec3(.82,.048,.021);
 float facing=clamp(dot(v,n),0.,1.);
 vec3 col=base*(.91+lines*.13)*(.255+1.46*fall)*(.6+.55*facing);
 col+=shine+(.004+.039*veins)*vec3(.78,.013,.056);
 col+=ash*cold*(.27+.57*veins+.55*alarm)+wine*red*(.05+.21*veins);
 col+=rim*mix(wine,ash,smoothstep(-.3,.65,n.x))*(.33+.43*alarm);
 col+=crown*vec3(.19,.46,.59)*(.15+ .34*alarm);
 float ridge=pow(max(0.,dot(n,normalize(vec3(-.335,.44,.83)))),61.);
 col+=vec3(1.,.49,.42)*ridge*(.26+raw*.76);
 col*=.19+.81*smoothstep(36.,162.,st.x);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}`
// Painted glass with a thick red socket. The tall slit and every fibre in
// the iris follow the glance. The two catchlights belong to the room.
const eyeVertex=`
attribute vec4 regard;
attribute float slant;
varying vec2 p;
varying vec4 alive;
void main(){
 p=(uv-.5)*2.4;
 p=mat2(cos(slant),-sin(slant),sin(slant),cos(slant))*p;
 alive=regard;
 gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}`
const eyeFragment=`
varying vec2 p;
varying vec4 alive;
float ease(float a,float b,float t){return 1.-smoothstep(a,b,t);}
vec3 suckerMouth(vec2 q,float opening){
 // Two offset ranks of soft enamel. When the aperture puckers, the
 // inner row and the glint down the throat vanish before the lip seals.
 float r=length(q);
 float angle=atan(q.y,q.x);
 float fold=.06*cos(18.*angle+3.*r)+.047*sin(29.*angle-1.5*r);
 float h=.27+.73*opening;
 vec2 g=q*vec2(1.,1./h);
 float gullet=length(g)+.013*sin(11.*atan(g.y,g.x));
 float aperture=.526+.158*opening;
 float a=atan(g.y,g.x);
 float throat=gullet/aperture;
 vec3 gum=vec3(.354,.047,.035)*(.6+.36*q.y+fold);
 float roll=.87+.087*sin(angle*6.);
 float rim=pow(max(0.,1.-abs(gullet-aperture-.08)*6.),2.);
 gum+=rim*vec3(.62,.117,.061)*(.71+.24*q.y+fold);
 float cup=pow(max(0.,1.-abs(r-.893)*6.),1.1);
 gum+=cup*vec3(.67,.262,.123)*(roll+.24*q.y+fold);
 gum*=.67+.36*ease(.82,1.12,r);
 vec3 inside=mix(vec3(.002,.0006,.0027),vec3(.115,.003,.007),smoothstep(.19,1.14,throat));
 float tongue=length((g-vec2(-.059,-.361))*vec2(1.1,1.82));
 inside+=ease(.074,.32,tongue)*vec3(.44,.016,.047)*opening;
 float step2=a*12.+.35+.47*cos(5.*a+.25);
 float cusp=abs(fract(step2/6.28318+.5)-.5)*2.;
 float inner=abs(fract(a*1.43239+.58)-.5)*2.;
 float da=.036+min(.16,fwidth(throat))*.27;
 float rear=smoothstep(.46+inner*.29,.48+inner*.29+da,throat)*ease(.731,.81,throat)*opening;
 inside=mix(inside,vec3(.455,.166,.105),rear*.64);
 float cut=.42*pow(cusp,1.4)+.526+.071*sin(7.*a)+.052*cos(2.*a);
 float teeth=smoothstep(cut-da,cut+da,throat)*ease(.931,1.035,throat);
 vec3 enamel=mix(vec3(1.,.85,.576),vec3(.46,.14,.064),smoothstep(.60,1.,throat));
 inside=mix(inside,enamel*(1.-.37*cusp),teeth);
 vec3 col=mix(inside,gum,smoothstep(.925,1.025,throat));
 float wet=pow(max(.0,1.-abs(r-.84)*14.),2.)*max(0.,-.6*q.x+.84*q.y);
 col+=vec3(.98,.74,.62)*wet*(.69+.26*sin(angle*15.));
 col+=vec3(.75,.36,.236)*rim*pow(max(0.,-q.y),3.);
 return col;
}
void main(){
 vec2 d=p*vec2(1.,1.05);
 float r=length(d);
 if(r>1.16)discard;
 float lid=alive.z;
 float gap=(.1+.94*lid)*sqrt(max(0.,.955-d.x*d.x))*(.94-.15*d.x*d.x);
 float edge=abs(d.y)-gap;
 float w=1.-smoothstep(-.017,.023,edge);
 float v=1.-smoothstep(.91,.96,r);
 vec2 eye=(p-alive.xy*.68)*vec2(1.,.948);
 float a=atan(eye.y,eye.x);
 float k=length(eye)*1.26;
 float stria=sin(a*52.+sin(a*32.)+sin(k*13.))*.45+.48*sin(a*97.-k*7.41)+.15*sin(a*154.+k*13.);
 float cone=pow(ease(.27,.996,k),.84);
 float pupil=length(eye*vec2(5.1,1.83))+.43*abs(eye.x*eye.y);
 vec3 green=mix(vec3(.014,.079,.071),vec3(.023,.75,.68),cone+.13);
 vec3 orange=mix(vec3(.38,.021,.0),vec3(1.35,.65,.028),cone+.19);
 vec3 iris=mix(orange,green,alive.w)*(.91+.36*stria+.25*sin(k*31.5));
 iris+=vec3(1.,.57,.12)*pow(max(0.,1.-abs(pupil-1.12)*6.),2.)*.61;
 iris=mix(vec3(.004,.0016,.0028),iris,smoothstep(.94,1.055,pupil));
 iris*=ease(.869,1.,k);
 vec3 white=vec3(.43,.23,.112)*(.55+.23*sin(a*29.+r*11.));
 iris+=white*smoothstep(1.,1.065,k);
 vec3 lens=iris*(.59+.48*ease(.11,.96,r))*(.61+.5*ease(-.49,.93,d.y));
 lens+=vec3(.12,.19,.32)*pow(max(0.,d.y),4.);
 lens+=vec3(1.,.91,.75)*(1.25*ease(.092,.166,length((p-vec2(-.205,.318))*vec2(.86,1.15)))+
     ease(.044,.07,length((p-vec2(.017,.204))))+.84*ease(.011,.049,length(p-vec2(.38,-.41))));
 lens+=vec3(1.,.57,.21)*pow(max(.0,1.-abs(r-.82)*9.),2.)*max(-d.y,0.);
 lens*=smoothstep(.0,.15,-edge);
 float fold=pow(max(.0,1.-abs(edge-.073)*6.),3.);
 vec3 surround=vec3(.054,.003,.009)+vec3(.33,.055,.012)*fold+
    vec3(.21,.014,.02)*(.62+.31*cos(44.*r))*smoothstep(.86,1.06,r);
 surround*=.7+.46*p.y;
 surround+=vec3(.5,.245,.16)*fold*max(0.,d.y);
 float alpha=ease(.974,1.157,r);
 float edgeGlint=pow(max(.0,1.-abs(r-.987)*11.),1.8)*(.55+.45*p.y);
 surround+=vec3(.55,.274,.149)*edgeGlint*(.87+.13*cos(23.*a));
 vec3 outColor=mix(surround,lens,w*v);
 if(alive.w>1.5)outColor=suckerMouth(d,lid);
 gl_FragColor=vec4(outColor,alpha);
 #include <colorspace_fragment>
}`

function eyeBank(group){
 const max=28
 const g=new T.BufferGeometry(),indices=[],st=[]
 for(let i=0;i<max;i++){
   const j=i*4
   indices.push(j,j+1,j+2,j+2,j+1,j+3)
   st.push(0,0,1,0,0,1,1,1)
 }
 const attr=(name,n)=>{
   const a=new T.BufferAttribute(new Float32Array(max*4*n),n)
   g.setAttribute(name,a.setUsage(T.DynamicDrawUsage))
   return a
 }
 const p=attr('position',3),regard=attr('regard',4),slant=attr('slant',1)
 g.setIndex(indices);g.setAttribute('uv',new T.Float32BufferAttribute(st,2))
 const mesh=new T.Mesh(g,new T.ShaderMaterial({vertexShader:eyeVertex,fragmentShader:eyeFragment,transparent:true,depthWrite:true}))
 mesh.frustumCulled=false;mesh.renderOrder=12;group.add(mesh)
 return (arms,proj)=>{
    let j=0
    for(const arm of arms)for(const shelf of [arm.eyes,arm.mouths])for(const eye of shelf){
       if(eye.size<.14)continue
       const {x,y,z,size}=eye
       for(let k=0;k<4;k++){
          const u=proj.surface(x+((k%2)*2-1)*size*1.2,y+(1-2*(k>>1))*size*1.2,z)
          p.setXYZ(j,u.x,u.y,z)
          regard.setXYZW(j,eye.dx,-eye.dy,eye.open,eye.mouth?2:+eye.azure)
          slant.setX(j,eye.tilt)
          j++
       }
    }
    p.needsUpdate=regard.needsUpdate=slant.needsUpdate=true
    g.setDrawRange(0,j/4*6)
 }
}
const sides=18
function tubes(group){
 const g=new T.BufferGeometry(),indices=[]
 const count=kinks.reduce((sum,n)=>sum+(n+1)*(sides+1),0)
 for(let k=0,n=kinks.reduce((a,v)=>a+v,0);k<n;k++){
    for(let j=0;j<sides;j++)indices.push(0,0,0,0,0,0)
 }
 const dynamic=(name,n)=>{
   const a=new T.BufferAttribute(new Float32Array(count*n),n)
   g.setAttribute(name,a.setUsage(T.DynamicDrawUsage))
   return a
 }
 const position=dynamic('position',3),normal=dynamic('normal',3),uv=dynamic('uv',2)
 g.setIndex(indices);g.index.setUsage(T.DynamicDrawUsage)
 const mantle=lightPrint(peek('foyer/mantle'))
 mantle.wrapS=mantle.wrapT=T.MirroredRepeatWrapping
 const params={mantle:{value:mantle},time:{value:0},alarm:{value:0}}
 const m=new T.ShaderMaterial({uniforms:params,vertexShader:vertex,fragmentShader:pigment,side:T.DoubleSide})
 const shell=new T.Mesh(g,m)
 shell.frustumCulled=false;group.add(shell)
 const cups=suctionBank(group)
 const B=new T.Vector3(),Tg=new T.Vector3(),N=new T.Vector3(),V=new T.Vector3()
 const F=new T.Vector3()
 const move=(arms,proj,q)=>{
   let k=0,f=0
   params.time.value=q.time;params.alarm.value=q.guard
   for(const arm of arms){
     if(!arm.live)continue
     const {path}=arm,n=path.length-1
     for(const p of path){
        const a=proj.surface(p.x,p.y,p.z)
        p.w??=new T.Vector3()
        p.w.set(a.x,a.y,p.z);p.radius=a.r*p.r
     }
     N.set(1,0,0)
     for(let i=0;i<=n;i++){
        const p=path[i]
        Tg.subVectors(path[Math.min(n,i+1)].w,path[Math.max(0,i-1)].w).normalize()
        // Parallel transport removes Frenet flips at inflections.
        B.crossVectors(Tg,N).normalize()
        N.crossVectors(B,Tg).normalize()
        const wring=p.roll
        for(let j=0;j<=sides;j++){
           const a=j/sides*tau+wring
           V.copy(N).multiplyScalar(cos(a)).addScaledVector(B,sin(a))
           const r=p.radius*(1+.021*sin(8*a+.014*p.dist)+.015*cos(13*a-.019*p.dist))
           F.copy(p.w).addScaledVector(V,r)
           position.setXYZ(k,F.x,F.y,F.z)
           normal.setXYZ(k,V.x,V.y,V.z)
           uv.setXY(k,p.dist,j/sides)
           if(i&&j){
             const b=k-sides-2
             g.index.setXYZ(f,b,b+1,k)
             g.index.setXYZ(f+3,b,k,k-1)
             f+=6
           }
           k++
        }
     }
   }
   cups.stamp(arms)
   g.setDrawRange(0,f)
   g.index.needsUpdate=normal.needsUpdate=position.needsUpdate=uv.needsUpdate=true
 }
 return {move,shell,dispose(){mantle.dispose();cups.mesh.dispose()}}
}
export class Feelers{
 constructor(group){
   this.node=new T.Group();group.add(this.node)
   this.arms=emptyArms()
   this.body=tubes(this.node)
   this.eyes=eyeBank(this.node)
 }
 move(q,proj,slots,rootOf){
    this.node.visible=q.rift>.31&&poseArms(this.arms,q,slots,rootOf)
    if(this.node.visible){
       this.body.move(this.arms,proj,q)
       this.eyes(this.arms,proj)
    }
 }
 dispose(){this.body.dispose()}
}


export const drawings=emptyArms()
// The light renderer uses the same joint samples. Keeping the skin,
// sucker bell and special organs separate also preserves their overlaps.
let ribbon
function illuminated(){
 if(ribbon)return ribbon
 ribbon=document.createElement('canvas')
 ribbon.width=1152;ribbon.height=160
 const ctx=ribbon.getContext('2d')
 ctx.drawImage(peek('foyer/mantle'),0,0,1536,1024,0,0,1024,160)
 const g=ctx.createLinearGradient(0,0,0,160)
 for(const [pos,color] of [[0,'#ffd396ed'],[.035,'#3f152366'],[.14,'#991c324c'],[.245,'#ffbd968e'],
   [.277,'#ffe6cfc7'],[.31,'#ffa08f80'],[.38,'#dc573117'],[.51,'#64060b48'],[.75,'#220318b9'],
   [.92,'#343650a5'],[1,'#91e7ffab']])g.addColorStop(pos,color)
 ctx.fillStyle=g;ctx.fillRect(0,0,1024,160)
 // Tendon highlights split into fine, uneven strands along the muscle.
 for(let i=0;i<44;i++){
   const v=i*3.65
   ctx.strokeStyle=i%2?'#ffc39f26':'#46051b33';ctx.lineWidth=.8+sin(i)*.31
   ctx.beginPath()
   for(let j=0;j<=64;j++)ctx.lineTo(j*16,v+sin(j*tau/32+i*7)*1.94+cos(j*tau/16+i*3))
   ctx.stroke()
 }
 ctx.drawImage(ribbon,0,0,128,160,1024,0,128,160)
 return ribbon
}
let bellStamp
function pad2D(c,e){
 if(!bellStamp){
   bellStamp=document.createElement('canvas')
   bellStamp.width=bellStamp.height=72
   const b=bellStamp.getContext('2d')
   b.translate(36,36)
   const lip=b.createRadialGradient(0,0,0,0,0,36)
   for(const [f,tint] of [[0,'#280612'],[.2,'#4f0b0b'],[.38,'#c35738'],[.64,'#ffc285'],[.71,'#ffe2bd'],[.8,'#c87556'],[.9,'#5a1711'],[1,'#28031500']])lip.addColorStop(f,tint)
   b.fillStyle=lip;b.fillRect(-36,-36,72,72)
   for(let i=0;i<19;i++){
     const w=i/19*tau
     b.beginPath();b.moveTo(cos(w)*15,sin(w)*15);b.lineTo(cos(w)*25,sin(w)*25)
     b.strokeStyle='#4910194f';b.lineWidth=1.7;b.stroke()
   }
   b.strokeStyle='#ffead4';b.lineWidth=2.7
   b.beginPath();b.arc(0,0,24,-2.92,-1.63);b.stroke()
 }
 c.save();c.translate(e.x,e.y);c.rotate(e.angle)
 const r=e.size*1.27
 c.scale(1,e.foreshorten)
 c.drawImage(bellStamp,-r,-r,2*r,2*r)
 c.restore()
}
function maw2D(c,e){
 c.save()
 c.translate(e.x,e.y);c.scale(e.size,e.size);c.rotate(e.tilt)
 const lip=c.createRadialGradient(0,0,0,0,0,1.1)
 for(const [s,col] of [[0,'#28020b'],[.56,'#9f1f21'],[.72,'#671419'],[.815,'#f7a774'],[.982,'#671925'],[1,'#52172400']])lip.addColorStop(s,col)
 c.fillStyle=lip;c.fillRect(-1.1,-1.1,2.2,2.2)
 c.scale(1,.27+.73*e.open)
 const w=.526+.158*e.open
 c.beginPath();c.arc(0,0,w,0,tau);c.fillStyle='#19030c';c.fill()
 c.strokeStyle='#e25731';c.lineWidth=.074;c.stroke()
 c.fillStyle='#ffe1ae'
 for(let i=0;i<12;i++){
    const a=i*tau/12,u=a-.2,v=a+.2,r=.37+.067*sin(i*3.121+.74)
    c.beginPath();c.moveTo(cos(u)*w,sin(u)*w);c.lineTo(cos(a)*r,sin(a)*r);c.lineTo(cos(v)*w,sin(v)*w);c.fill()
 }
 c.restore()
}
function eye2D(c,e){
 c.save()
 c.translate(e.x,e.y);c.scale(e.size,e.size);c.rotate(e.tilt)
 c.beginPath();c.arc(0,0,1.054,0,tau);c.fillStyle='#580b16';c.fill()
 c.beginPath();c.arc(0,0,.98,0,tau);c.strokeStyle='#c67749';c.lineWidth=.07;c.stroke()
 c.beginPath();c.ellipse(0,0,.93,.87*e.open,0,0,tau);c.fillStyle='#dd9155';c.fill()
 c.lineWidth=.065;c.strokeStyle='#bc3a2b';c.stroke();c.clip()
 const x=e.dx*.8,y=e.dy*.8
 const g=c.createRadialGradient(x,y,.12,x,y,.89)
 g.addColorStop(0,'#fffcd8');g.addColorStop(.35,e.azure?'#2bdbb1':'#ffc037')
 g.addColorStop(.81,e.azure?'#093b50':'#c63510');g.addColorStop(1,'#13000b')
 c.fillStyle=g;c.fillRect(-1,-1,2,2)
 c.lineWidth=.025;c.strokeStyle='#2d020644'
 for(let j=0;j<39;j++){
   const a=j/39*tau
   c.beginPath();c.moveTo(x+cos(a)*.29,y+sin(a)*.34);c.lineTo(x+cos(a)*.83,y+sin(a)*.88);c.stroke()
 }
 c.fillStyle='#09040b';c.beginPath();c.ellipse(x,y,.196,.59,0,0,tau);c.fill()
 c.fillStyle='#fff7da';c.beginPath();c.arc(-.21,-.34,.139,0,tau);c.fill()
 c.beginPath();c.arc(.1,-.2,.049,0,tau);c.fill()
 c.restore()
}
export function feelers2D(c,q,slots,rootOf){
 if(q.rift<=.31||!poseArms(drawings,q,slots,rootOf))return
 const segments=[],card=slots[2]
 for(const arm of drawings){
    if(!arm.live)continue
    const {path}=arm
    for(let i=1;i<path.length;i++){
       const a=path[i-1],b=path[i]
       if(b.dist<16)continue
       const z=(a.z+b.z)*.5
       // Extend the two ends along the tangent by the amount lost on
       // the outside of a bend. Keep the lighting continuous round loops.
       const x=b.x-a.x,y=b.y-a.y,d=hypot(x,y)
       if(d<.065)continue
       const bend=(u,v,r)=>{
         const dx=v.x-u.x,dy=v.y-u.y
         const k=(x*dx+y*dy)/Math.max(.001,d*hypot(dx,dy))
         return .83+r*Math.sqrt(clamp((1-k)/Math.max(.001,1+k),0,.16))
       }
       const head=i>1?bend(path[i-2],a,a.r):1
       const tail=i+1<path.length?bend(b,path[i+1],b.r):.72
       segments.push({a,b,z,head,tail,up:[1,3,7].includes(arm.i)?-1:1})
    }
    for(const e of arm.cups){
       const turn=e.turn+e.seal*.5,foreshorten=cos(turn)
       if(foreshorten<.017)continue
       const slide=sin(turn)*e.r
       segments.push({pad:true,x:e.x-sin(e.angle)*slide,y:e.y+cos(e.angle)*slide,
        z:e.z+foreshorten*e.r*1.12,angle:e.angle,foreshorten:.24+.76*foreshorten,size:e.size})
    }
    for(const row of [arm.eyes,arm.mouths])for(const e of row)if(e.size>.27)segments.push(e)
 }
 segments.sort((a,b)=>a.z-b.z)
 let behind=false
 for(const e of segments){
   if(e.z<card.z&&!behind){
      c.save();behind=true
      c.beginPath();c.rect(0,0,1800,1040)
      c.save();c.translate(card.x,card.y);c.rotate(-card.rot)
      c.rect(-card.w/2,-card.h/2,card.w,card.h);c.restore()
      c.clip('evenodd')
   }
   if(behind&&e.z>=card.z){c.restore();behind=false}
   if(e.size){
      if(e.pad)pad2D(c,e)
      else if(e.mouth)maw2D(c,e)
      else eye2D(c,e)
      continue
   }
   const {a,b}=e
   const x=b.x-a.x,y=b.y-a.y,d=hypot(x,y)
   if(d<.06)continue
   c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(y,x))
   const r=.5*(a.r+b.r)
   const {head,tail,up}=e
   const rate=clamp((b.dist-a.dist)/d,.6,1.6)*3.03
   const sx=(1024+a.dist*3.03-rate*head)%1024,w=d+head+tail
   c.scale(1,up)
   c.drawImage(illuminated(),sx,0,Math.min(124,w*rate),160,-head,-r,w,2*r)
   const shade=1-smooth(a.dist,22,147)
   if(shade>.004){
      c.fillStyle='rgba(32,0,10,'+(.62*shade)+')'
      c.fillRect(-head,-r,w,2*r)
   }
   c.restore()
 }
 if(behind)c.restore()
}

