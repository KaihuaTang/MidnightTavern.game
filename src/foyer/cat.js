// The station master's rig has two cheeks meeting at a shared, curved cut.
// Coordinates on either side of the cut double as the insertion points for
// the throat and the fine connective tissue. Nothing spawns outside the skin.
import * as T from 'three'
import {peek} from '../assets.js'
import {lightPrint} from '../scene/mint.js'
import {house,clamp,mix,smooth} from './actors.js'
import {Feelers,feelers2D} from './abyss.js'

const {sin,cos,exp,PI,abs,sqrt}=Math
const N=1254,F=house.cat.w
const art=k=>peek('foyer/'+k)
const stamp=(c,r,src=art('waistcoat'))=>c.drawImage(src,...r)
const parts=[
 // source in the tailoring sheet, laid out in camera space
 [5,4,1526,598,1220,576,378,148],
 [556,618,972,395,1412,651,191,77],
 [293,612,260,318,1224,638,74,89],
 [9,616,272,402,1342,629,79,119]
]
const layers=[292,334,368,394]
let mirror=null
export function catReflection(){
 if(mirror)return mirror
 const c=document.createElement('canvas')
 c.width=1536;c.height=1024
 const d=c.getContext('2d')
 d.scale(1536/392,1024/296);d.translate(-1210,-456)
 for(const r of parts)stamp(d,r)
 d.drawImage(art('marmalade'),house.cat.x-F/2,house.cat.y-F/2,F,F)
 mirror=c
 return c
}
function body(q,i,u,v,w){
 const r=parts[i],x=r[4]+u*r[6],y=r[5]+v*r[7],z=layers[i]
 const b=q.breath,t=q.time
 if(i===0){
   const bell=exp(-((x-1319)**2/1260+(y-676)**2/1170))
   const neck=(1-smooth(u,.3,.69))*(1-v)
   w.x=x+neck*(q.x-1336)*.5+bell*5.8*q.bell
   w.y=y+neck*q.nod*.34+b*2.7*(1-v)+bell*(.94*abs(q.bell)+1.6*b)
   w.z=z+9*sin(u*PI)*sin(v*PI)+17*bell
 }else if(i===1){
   // The three tail joints have progressively greater lag towards the tip.
   const a=(1-u),b=a*a
   const flick=sin(t*2.06-3.2*a)*a*5.8+sin(t*3.24-5.6*a)*b*3
   const wave=(12*q.tail-3.2*sin(2*t-2.1*a))*b
   w.x=x+a*(8*q.tail+3*blinkWave(q))+(v-.5)*wave*.32
   w.y=y+flick-wave*1.84+5.1*a*sin(t*1.7-.8)+q.breath*(1-a)
   w.z=z+17*sin(PI*u)+a*24*q.tail
 }else{
   const a=smooth(v,.02,.95),left=i===2
   const flex=(left?.63:1)*q.step
   const shift=left?-3.9*q.brace:7.1*q.brace
   w.x=x+a*(shift+(left?-11.2:16.7)*flex+1.4*b)+.24*(q.x-1336)*(1-a)
   w.y=y+q.nod*.09*(1-a)+1.6*b*(1-a)-a*(left?9.4:19.7)*flex
         +a*(left?1.3:2.5)*q.brace+a*(left?.54:.95)*sin(t*1.88-i)
   w.z=z+8*a+18*flex
 }
 return w
}
const blinkWave=q=>sin(q.time*1.6)*sin(q.time*.92)
const cut=v=>.5+.0042*sin(v*43+.5)+.0022*sin(v*87+3)+.009*sin(v*18+2)
const start=.158,end=.9836
export function cleave(q,v){
 // The cut propagates from the pink nose up the brow, then down the chin.
 // Near the scalp both halves are still tied together.
 const d=(v-.605)/(v<.605?.45:.38)
 const edge=sqrt(Math.max(0,1-d*d))
 const tear=smooth(q.rift-.098*abs(d),.145,.438)
 const roll=(1-.37*abs(d))*(1+.038*sin(v*32+.85)+.026*sin(62*v+1.8))
 return tear*edge*roll*(82.5+2.3*sin(q.time*3.11)+q.pressure*6+q.guard*4.5+q.fx*2)
}
function headLocal(q,w,x,y,z){
 const a=cos(q.tilt),b=sin(q.tilt)
 x+=q.yaw*z;y+=q.pitch*z
 w.x=q.x+x*a-y*b;w.y=q.y+y*a+x*b
 w.z=house.cat.z+z-x*q.yaw-y*q.pitch
 return w
}
function cheek(q,side,u,v,w){
 const seam=cut(v),f=side<0?seam:1-seam
 const x=side*f*u*F+(seam-.5)*F,y=(v-.5)*F
 const open=cleave(q,v)
 const ear=smooth(v,.351,.069)*smooth(u,.21,.55)
 const a=side<0?q.ear:q.otherEar
 const twist=10.7*a+9*q.tension+6*q.open
 const radius=sqrt((x/114)**2+((y-6)/103)**2)
 const muzzle=11*exp(-((x/39)**2+((y-30)/16)**2))
 const cheek=10*exp(-(((abs(x)-47)/39)**2+((y-15)/31)**2))
 const relief=37*Math.max(.04,1-radius*radius)+muzzle+cheek
 const curl=exp(-u*8.5)*q.open
 const shift=side*(open*(1-.47*u)+ear*twist-.39*(1-q.open))
 const dynamic=1+q.breath*.004+.019*q.tension-.023*q.open
 // Fold the inner fur back over the wet lip, keeping short hairs visible.
 return headLocal(q,w,x*dynamic+shift,y*dynamic+ear*(twist*.74-1.9*side*q.fx)
      +q.open*8.3*(.55-v)*smooth(u,.06,.7)+muzzle*.049*q.breath,
      relief+ear*(.7*twist-5)-curl*13)
}
// Bounds in the asymmetric tissue sprite at equal 50 px intervals.
// Sample an extra ring beyond the attachment so there can be no air gap.
const left=[627,594,536,494,430,366,318,277,165,109,57,22,3,98,135,178,216,224,249,332,360,377,456,483,537,627]
const right=[627,702,738,786,832,888,941,957,1072,1147,1202,1245,1187,1151,1119,1071,995,966,966,914,850,817,792,717,647,627]
const sample=(a,v)=>{const x=clamp(v*N/50,0,24.98);return mix(a[x|0],a[1+(x|0)],x%1)}
function throatUV(u,v){
 const y=mix(.056,.924,v)
 return [mix(sample(left,y)+17,sample(right,y)-17,u)/N,y]
}
function throat(q,u,v,w){
 const e=mix(start,end,v),edge=cleave(q,e),dx=2*u-1
 const side=dx<0?-1:1
 const lip=cheek(q,side,0,e,w).z
 headLocal(q,w,(cut(e)-.5)*F+dx*(edge+4.6),(e-.5)*F,18)
 w.z=lip-7-58*(1-dx*dx)*sin(v*PI)
 return w
}
// Anchor all eight shoulders inside the same cavity and let the muscles
// bunch towards the camera before they can change direction.
export function rootOf(q,u,v,w={}){
 const a=.6+v*.185,d=cleave(q,a)
 return headLocal(q,w,(cut(a)-.5)*F+u*d,(a-.5)*F,1+4*q.breath)
}


// Shared UV patch for a flexible painted sprite. Position updates are
// projected back into actual world space, so cards and paws can intersect.
function patch(group,mat,n,m,order,uvAt){
 const g=new T.BufferGeometry(),uv=[],index=[]
 const pos=new T.BufferAttribute(new Float32Array((n+1)*(m+1)*3),3)
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const [x,y]=uvAt(i/n,j/m)
    uv.push(x,1-y)
    if(i&&j){
       const a=j*(n+1)+i
       index.push(a-n-2,a-1,a,a-n-2,a,a-n-1)
    }
 }
 g.setIndex(index);g.setAttribute('position',pos.setUsage(T.DynamicDrawUsage))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const mesh=new T.Mesh(g,mat)
 mesh.frustumCulled=false;mesh.renderOrder=order
 group.add(mesh)
 const w={}
 mesh.userData.flex=(proj,fn)=>{
    let p=0
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
       fn(i/n,j/m,w)
       const v=proj.surface(w.x,w.y,w.z)
       pos.setXYZ(p++,v.x,v.y,w.z)
    }
    pos.needsUpdate=true
 }
 return mesh
}
const pupil=`
uniform sampler2D sleepy;
uniform vec4 eyes;
uniform vec3 pulse;
vec4 mastiff(vec2 st){
 // Keep the outer corners fixed. The pupil and catchlights translate on
 // a much smaller arc than the lid. Only the palpebral region changes.
 vec2 p=vec2(st.x,1.-st.y)*1254.;
 bool left=p.x<627.;
 vec2 center=vec2(left?425.:838.,620.);
 vec2 d=p-center;
 float side=left?-1.:1.;
 float corner=d.y+side*.254*d.x;
 float mask=1.-smoothstep(.73,1.13,length(vec2(d.x/137.,corner/91.)));
 float iris=1.-smoothstep(.36,1.07,length(vec2(d.x/105.,corner/80.)));
 float shut=eyes.z;
 vec2 warp=d-eyes.xy*mask;
 warp.x+=iris*(1./eyes.w-1.)*warp.x;
 // Leading edge travels down to the lash of the asleep drawing. No
 // wholesale cross-dissolve, so the iris never appears through the lid.
 float upper=-88.+shut*120.+.0017*d.x*d.x;
 float close=1.-smoothstep(upper-8.,upper+10.,corner);
 float fold=max(smoothstep(.57,.982,shut),close*smoothstep(.0,.16,shut));
 float oval=length(vec2(d.x/162.,corner/117.));
 float gate=fold*(1.-smoothstep(.75,1.08,oval));
 warp.y+=16.*mask*shut;
 vec4 eye=texture2D(map,st+(warp-d)*vec2(1.,-1.)/1254.);
 vec4 skin=texture2D(sleepy,st+vec2(0.,.032*(1.-shut)*mask));
 eye=mix(eye,skin,gate);
 float edge=(1.-smoothstep(.005,.081,abs(st.x-.5)))*pulse.x;
 eye.rgb*=vec3(1.-.25*edge,1.-.63*edge,1.-.70*edge);
 eye.rgb+=vec3(.085,.018,.005)*edge;
 eye.rgb+=vec3(.005,.159,.079)*iris*(1.-gate)*pulse.y*smoothstep(.097,.72,length(d)/97.);
 eye.rgb+=vec3(.004,.073,.105)*max(p.x/1254.-.38,0.)*pulse.z;
 return eye;
}`
function catFace(){
 const kit={sleepy:{value:lightPrint(art('marmalade-lids'))},eyes:{value:new T.Vector4()},pulse:{value:new T.Vector3()}}
 const mat=skin(lightPrint(art('marmalade')))
 mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,kit)
    s.fragmentShader=s.fragmentShader.replace('void main() {',pupil+'\nvoid main() {')
       .replace('#include <map_fragment>','diffuseColor *= mastiff(vMapUv);')
 }
 mat.userData.kit=kit
 return mat
}
const skin=map=>new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,alphaTest:.035,forceSinglePass:true})
// Narrow strands stretch against the two jaws before the arms unfold.
function threads(group){
 const part=new T.MeshBasicMaterial({transparent:true,color:0xff9e81,opacity:.46,side:T.DoubleSide,depthWrite:false})
 return [.28,.319,.36,.67,.786,.813,.913].map((h,i)=>{
    const mesh=patch(group,part,18,1,8,()=>[0,0])
    mesh.userData.move=(q,proj)=>{
       const f=sin(i*23+q.time*2.24)*.014,h2=h+cos(i*13.18)*.079+f
       const a=throat(q,.045,h,{}),b=throat(q,.957,h2,{})
       mesh.visible=b.x-a.x>5
       if(!mesh.visible)return
       const slack=2+3*sin(i*4.1)**2+2*cos(q.time*1.86+i)
       mesh.userData.flex(proj,(u,v,w)=>{
          const k=u*(1-u)
          const width=.36+2.33*exp(-k*28)
          w.x=mix(a.x,b.x,u)
          w.y=mix(a.y,b.y,u)+k*slack*5+width*(v-.5)
          w.z=mix(a.z,b.z,u)+7+3*sin(u*PI)
       })
    }
    return mesh
 })
}
export class BossCat{
 constructor(){
   const group=this.mesh=new T.Group()
   const shirt=skin(lightPrint(art('waistcoat')))
   // The spread of the collar shadow follows the chin, the nearer
   // foreleg casts onto the breast and the raised tail lets more light in.
   const shade=this.shade={value:new T.Vector4()}
   shirt.onBeforeCompile=s=>{
      s.uniforms.coat=shade
      s.fragmentShader='uniform vec4 coat;\n'+s.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 px=vec2(vMapUv.x,1.-vMapUv.y)*vec2(1536.,1024.);
        float contact=.0;
        if(px.y<610.){
           vec2 p=vec2(1220.,576.)+(px-vec2(5.,4.))*vec2(.2477,.2475);
           vec2 chin=(p-coat.xy-vec2(5.,53.))/vec2(81.,33.);
           vec2 paw=(p-vec2(1385.+coat.w*9.,697.-coat.w*7.))/vec2(37.,64.);
           vec2 tail=(p-vec2(1494.,708.-coat.z*8.))/vec2(88.,23.);
           vec2 left=(p-vec2(1269.,693.))/vec2(33.,61.);
           contact=.64*exp(-dot(chin,chin))+.79*exp(-dot(paw,paw))+
               .64*exp(-dot(tail,tail))+.6*exp(-dot(left,left));
        }else if(px.x<555.){
           float v=(px.y-611.)/(px.x<290.?402.:318.);
           contact=.42*(1.-smoothstep(.01,.27,v))+.3*smoothstep(.86,.99,v);
        }
        diffuseColor.rgb*=1.-clamp(contact,0.,.84)*vec3(.86,.96,1.);
      `)
   }
   this.body=parts.map(([x,y,w,h],i)=>patch(group,shirt,i===0?42:22,20,1+i,
     (u,v)=>[(x+u*w)/1536,(y+v*h)/1024]))
   this.material=catFace()
   this.halves=[-1,1].map(side=>patch(group,this.material,29,53,7,(u,v)=>{
      const seam=cut(v)
      return [mix(seam,side<0?0:1,u),v]
   }))
   this.inside=patch(group,skin(lightPrint(art('gullet'))),32,48,5,throatUV)
   this.silk=threads(group)
   this.arms=new Feelers(group)
   this.proxy=new T.Object3D()
   this.proxy.material={map:lightPrint(catReflection())}
 }
 pose(q,proj,slots){
   const k=this.material.userData.kit
   k.eyes.value.set(...q.glance,q.blink,q.pupil)
   k.pulse.value.set(q.open,q.brace,q.guard)
   this.shade.value.set(q.x,q.y,q.tail,q.step)
   this.body.forEach((m,i)=>m.userData.flex(proj,(u,v,w)=>body(q,i,u,v,w)))
   this.halves.forEach((m,i)=>m.userData.flex(proj,(u,v,w)=>cheek(q,i*2-1,u,v,w)))
   this.inside.visible=q.open>.0002
   if(this.inside.visible)this.inside.userData.flex(proj,(u,v,w)=>throat(q,u,v,w))
   for(const s of this.silk){
      if(q.open>.035)s.userData.move(q,proj)
      else s.visible=false
   }
   this.arms.move(q,proj,slots,rootOf)
   const z=282,p=proj.surface(1406+q.breath,604+q.breath*1.5,z)
   this.proxy.position.set(p.x,p.y,z)
   this.proxy.scale.set(392/1536*p.r,296/1024*p.r,1)
   this.proxy.rotation.z=-.007*q.tail
 }
 dispose(){
   const mats=new Set()
   this.mesh.traverse(m=>{m.geometry?.dispose();if(m.material)mats.add(m.material)})
   for(const m of mats){m.map?.dispose();m.dispose()}
   this.material.userData.kit.sleepy.value.dispose()
   this.proxy.material.map.dispose()
   this.arms.dispose()
 }
}


// Software renderer. Use the same timing, jaw displacements and anchored
// limbs. A small local canvas keeps all the eyelid operations off the table.
let portrait
function expression(q){
 const scale=.52
 if(!portrait){
   portrait=document.createElement('canvas')
   portrait.width=portrait.height=Math.round(N*scale)
 }
 const c=portrait.getContext('2d')
 c.setTransform(portrait.width/N,0,0,portrait.width/N,0,0)
 c.clearRect(0,0,N,N)
 const img=art('marmalade')
 c.drawImage(img,0,0,N,N)
 for(const [x,y] of house.cat.eyes){
   const s=x>600?1:-1
   c.save();c.translate(x,y);c.rotate(-.28*s)
   c.beginPath();c.ellipse(0,-2,95,62,0,0,PI*2);c.clip()
   c.rotate(.28*s)
   c.translate(q.glance[0]*.78,q.glance[1]*.84);c.scale(.95+.05*q.pupil,1)
   c.drawImage(img,-x,-y,N,N);c.restore()
   if(q.blink>.002){
     c.save();c.translate(x,y);c.rotate(-.245*s)
     c.beginPath();c.ellipse(0,0,168,111,0,0,PI*2);c.clip()
     c.beginPath();c.rect(-182,-142,364,67+192*q.blink);c.clip()
     c.rotate(.245*s);c.globalAlpha=smooth(q.blink,0,.32)
     c.drawImage(art('marmalade-lids'),-x,-y,N,N);c.restore()
   }
 }
 return portrait
}
function suit2D(c,q){
 const img=art('waistcoat')
 for(const [i,r] of parts.entries()){
    const [x,y,w,h]=r
    const a=body(q,i,0,0,{}),b=body(q,i,1,1,{})
    if(i===1){
       const steps=56
       for(let j=0;j<steps;j++){
          const s=body(q,i,j/steps,0,{}),e=body(q,i,(j+1)/steps,1,{})
          c.drawImage(img,x+j*w/steps,y,w/steps,h,s.x,s.y,e.x-s.x+.7,e.y-s.y)
       }
    }else{
       c.save()
       const bl=body(q,i,0,1,{})
       c.transform(1,0,(bl.x-a.x)/r[7],1,a.x,a.y)
       c.drawImage(img,x,y,w,h,0,0,b.x-bl.x,b.y-a.y)
       c.restore()
    }
 }
}
export function drawCat2D(c,q,slots){
 c.save()
 const profile=expression(q)
 c.save()
 const shadow=c.createRadialGradient(0,0,0,0,0,1)
 shadow.addColorStop(0,'#000');shadow.addColorStop(1,'#0000')
 c.fillStyle=shadow;c.translate(1400,708);c.scale(224,33);c.fillRect(-1,-1,2,2)
 c.restore();suit2D(c,q)
 c.save()
 c.translate(q.x+36*q.yaw,q.y+36*q.pitch);c.rotate(q.tilt)
 const n=121,f=profile.width,h=F/n
 for(let i=0;i<n;i++){
    const v=i/n,y=v*F-F/2,a=cut(v),x=(a-.5)*F,d=cleave(q,v)
    if(d>.07){
       const g=(v-start)/(end-start)
       const [l,top]=throatUV(0,g),[r]=throatUV(1,g)
       c.drawImage(art('gullet'),l*N,top*N,(r-l)*N,N/n*1.1,x-d-3,y,2*d+6,h+.62)
    }
    for(const s of [-1,1]){
       const ear=smooth(v,.375,.055)*((s<0?q.ear:q.otherEar)*12+8*q.tension)
       const left=s<0?-F/2-.53*d-ear:x+d-.41
       const right=s<0?x-d+.41:F/2+.53*d+ear
       const l=s<0?0:a,r=s<0?a:1
       c.drawImage(profile,l*f,f*v,(r-l)*f,f/n,left,y,right-left,h+.59)
    }
 }
 c.restore()
 feelers2D(c,q,slots,rootOf)
 c.restore()
}

