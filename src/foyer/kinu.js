// Kinu's rig is authored in the portrait's 1024 x 1536 source coordinates.
// Keep the timing shared by both renderers, including keyboard gestures.
import * as T from 'three'
import {peek} from '../assets.js'
import {lightPrint} from '../scene/mint.js'
import {Visor,veil2D,carriage2D} from './visor.js'

const {sin,cos,exp,PI}=Math
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const mix=(a,b,x)=>a+(b-a)*x
function smooth(x,a=0,b=1){
 const k=clamp((x-a)/(b-a))
 return k*k*(3-2*k)
}
const pulse=(x,a,b)=>smooth(x,a,mix(a,b,.35))*(1-smooth(x,mix(a,b,.4),b))
function blink(t,at,down=.086,hold=.028,up=.152){
 const x=t-at
 return smooth(x,0,down)*(1-smooth(x,down+hold,down+hold+up))
}
const blinks=[2.48,7.04,7.43,12.39,16.25]
function lid(t,head,hand,lag){
 let b=Math.max(blink(head,.108+lag,.123,.075,.219),blink(hand,.108+lag,.076,.017,.14))
 for(const at of blinks)b=Math.max(b,blink(t%19.6,at+lag))
 return b
}
export function performKinu(t,look,focus,age={},quiet=false){
 const m=quiet?0:1
 t*=m
 const {head=4,cat=4,hand=4}=age
 const x=m*(look.x??0),y=m*(look.y??0),hx=m*(look.hx??0),hy=m*(look.hy??0)
 const over=m*(look.over??+(focus==='head'))
 const salute=m*pulse(head,0,1.42),deal=m*pulse(hand,.01,.85)
 const rift=m*smooth(look.rift??0,.04,.88)
 const notice=Math.max(rift,m*pulse(cat,.075,1.68))
 const grip=m*(look.grip??0),guard=m*(look.guard??0)
 const armor=Math.max(smooth(look.armor??0,.02,.98),.96*guard)
 const moving=sin(PI*armor)*m
 // Eyes go first. Look down at the opening, then follow the reach across
 // the counter. The neck turns after the saccade, the shoulders last.
 const seek=Math.max(smooth(grip,0,.55),deal,guard)
 const turn=Math.max(smooth(grip,.13,.89),deal,guard)
 const brace=Math.max(smooth(grip,.32,1),guard)
 const yard=pulse(t%15.7,6,7.47)*(1-over)*(1-notice)
 const dart=sin(t*1.7)*.029+sin(t*4.15)*.016
 const aimX=mix(mix(x+dart-.47*yard,-.125,notice),-.935,seek)
 const aimY=mix(mix(y+.053*sin(t*1.31),.96,notice),.57,seek)
 const pan=mix(mix(hx,-.13,notice),-.92,turn)
 const dip=mix(mix(hy,.96,notice),.57,turn)
 const breath=m*(sin(t*1.372)*.86+.16*sin(t*2.744+.62))
 const lids=[m*lid(t,head,hand,0),m*lid(t,head,hand,.009)]
 // Head drag and the gust as the airfoils unlock have different phases.
 const drift=m*(.35*sin(t*1.39)+.17*sin(t*2.71)+.5*pulse(head,.21,.93)+.77*(hx-x))
 const wind=m*(.34*sin(t*1.24+.35)+.25*sin(t*2.1+.69)+.56*pulse(head,.3,1.15)+.88*(hx-x))
 return {
   time:t,armor,guard,brace,
   yaw:.114*pan-.039*yard,
   pitch:.087*dip+.06*salute-.023*yard-.032*guard,
   tilt:-.046*pan-.036*over+.046*salute-.046*notice+.051*turn+.009*sin(.91*t),
   nod:6.2*salute+1.9*notice+1.9*deal-2.4*guard,
   breath,blink:Math.max(...lids),lids,
   glance:[14.8*clamp(aimX,-1,1),7.1*clamp(aimY,-1,1)],
   lean:-.009*pan+.012*brace+.0031*sin(t*1.21),
   lift:11*m*armor+9*moving+7*notice+12*brace,
   ear:drift-.58*moving-.27*rift,
   tail:wind+.85*moving+.41*rift+.15*m*armor,
   forelock:.021*drift-.016*moving-.014*(hy-y),
   scarf:.055*wind+.061*moving+.087*rift+.042*brace
 }
}

// Keep the painted iris on its own disk. The very top and bottom caps,
// usually hidden under the lids, only show when she looks up or down.
const eyes=[
 {x:311,y:543,r:32.6,outline:'M252 549 Q305 511 358 556 C323 565.4 287 589.7 252 549Z'},
 {x:521,y:506,r:31.8,outline:'M463 534 Q518 469.5 573 493 C536 543.5 500 530.5 463 534Z'}
]
function irises(img){
 const c=drawing(160,80)
 for(const [i,{x,y,r,outline}] of eyes.entries()){
   c.save()
   c.translate(40+80*i-x,40-y)
   const g=c.createRadialGradient(x,y+16,0,x,y,r)
   for(const [u,v] of [[0,'#fff5a6'],[.43,'#ffa431'],[.81,'#ad422c'],[1,'#41191e']])g.addColorStop(u,v)
   c.fillStyle=g;c.fillRect(x-40,y-40,80,80)
   c.fillStyle='#361413';c.fillRect(x-40,y-40,80,30)
   c.clip(new Path2D(outline));c.drawImage(img,0,0,W,H)
   const shade=c.createLinearGradient(x,y-18,x,y-6)
   shade.addColorStop(0,'#361413d0');shade.addColorStop(1,'#36141300')
   c.fillStyle=shade;c.fillRect(x-40,y-40,80,40)
   c.restore()
 }
 return c.canvas
}
// Each lid travels along its own arc while the iris slides behind it.
const expression=`
uniform sampler2D closedEyes,irises;
uniform vec2 toward,lids;
uniform float signal,litSuit;
const vec2 page=vec2(1024.,1536.);
vec2 uvAt(vec2 p){return vec2(p.x,1536.-p.y)/page;}
float spot(vec2 q,vec2 radii){
  q/=radii;
  return max(0.,1.-dot(q,q));
}
vec2 aperture(float u,bool rightEye){
 float corner=rightEye?513.5-20.5*u:552.5+3.5*u;
 vec2 rim=rightEye?vec2(-22.,17.6+10.*u):vec2(-20.8,18.8-10.*u);
 return corner+(1.-u*u)*rim;
}
vec3 animateEyes(vec3 initial,vec2 p){
 bool rightEye=p.x>410.;
 vec2 center=rightEye?vec2(521.,506.):vec2(311.,543.);
 vec2 q=p-center;
 if(abs(q.x)>105.||abs(q.y)>77.)return initial;
 float mid=rightEye?518.:305.,radius=rightEye?55.:53.;
 float u=clamp((p.x-mid)/radius,-1.,1.);
 float arch=1.-u*u;
 vec2 rim=aperture(u,rightEye);
 float closed=rightEye?520.-21.*u+10.*arch:556.-3.*u+9.*arch;
 float b=rightEye?lids.y:lids.x;
 float upper=mix(rim.x,closed,b);
 float mask=smoothstep(rim.x-2.,rim.x+2.,p.y)*(1.-smoothstep(rim.y-1.,rim.y+3.,p.y));
 mask*=smoothstep(.01,.29,arch);
 vec2 g=toward*(1.-.4*b);
 vec2 v=q-g;
 float r=rightEye?31.8:32.6;
 vec2 disk=clamp(v,vec2(-34.),vec2(34.))*vec2(1.,-1.)+vec2(rightEye?120.:40.,40.);
 vec3 iris=texture2D(irises,disk/vec2(160.,80.)).rgb;
 float shade=smoothstep(rim.x-1.,rim.y+2.,p.y);
 vec3 sclera=mix(vec3(.13,.058,.067),vec3(.72,.61,.64),shade)*(1.-.27*u*u);
 vec3 moved=mix(sclera,iris,1.-smoothstep(r-1.8,r+.6,length(v)));
 float travel=smoothstep(0.,6.,length(g));
 vec3 eye=mix(initial,moved,mask*travel);
 // Catch light from the signal processor reflected inside the iris.
 float ring=1.-smoothstep(1.,4.,abs(length(v)-27.));
 float glint=spot(v-vec2(15.,-4.),vec2(7.,3.));
 eye+=vec3(.08,.81,1.)*mask*(litSuit*.48+signal)*(.62*glint+.33*ring);
 if(b<=.0001)return eye;
 float feather=1.-smoothstep(.72,1.,length(q/vec2(103.,76.)));
 vec2 lookup=p;
 lookup.y+=(closed-upper)*smoothstep(-74.,-35.,q.y);
 vec3 skin=texture2D(closedEyes,uvAt(lookup)).rgb;
 float top=1.-smoothstep(upper+1.,upper+7.,p.y);
 float useLid=mix(top*smoothstep(.0,.24,b),1.,smoothstep(.67,.96,b));
 return mix(eye,skin,feather*useLid);
}
vec3 officer(vec3 rgb,vec2 uv){
 vec2 p=vec2(uv.x,1.-uv.y)*page;
 rgb=animateEyes(rgb,p);
 float pilot=spot(p-vec2(536.,924.),vec2(29.,28.));
 float badge=spot(p-vec2(538.,909.),vec2(83.,75.));
 vec2 glass=p-vec2(414.,533.);
 glass.y+=.171*glass.x;
 float beam=spot(glass,vec2(331.,94.));
 rgb+=vec3(.06,.8,1.)*(pilot*pilot*(litSuit+signal)*1.8+badge*.16*litSuit+beam*(.05*litSuit+.09*signal));
 return rgb;
}
`
const W=1024,H=1536
// These pieces have free edges, so they can leave the silhouette. The
// root overlaps its socket by a few pixels to keep antialiasing continuous.
const pieces=[
 {name:'crown',box:[211,0,284,151],pin:[324,147],
  cut:'M211 0 H496 V61 L367 60 Q320 57 305 114 L324 147 L211 103 Z',
  root:'M211 0 H496 V61 L367 60 Q320 57 304 109 L211 98 Z',
  weight:(x,y)=>1-smooth(y,42,100)},
 {name:'locks.R',box:[752,317,272,443],pin:[756,520],
  cut:'M774 317 H1024 V760 H820 L752 714 V618 L784 528 Z',
  root:'M782 317 H1024 V760 H820 L761 711 V618 L793 528 Z',
  weight:(x,y)=>smooth(x,801,975)},
 {name:'scarf.R',box:[606,988,231,202],pin:[612,1005],
  cut:'M630 997 C674 1000 759 1070 819 1170 L820 1179 C788 1143 697 1142 652 1095 Q634 1050 611 1021 Z',
  weight:(x,y)=>smooth(x,641,738)}
]
const atlas=new WeakMap()
function drawing(w,h){
 const sheet=document.createElement('canvas')
 sheet.width=w;sheet.height=h
 return sheet.getContext('2d')
}
function wardrobe(img){
 if(atlas.has(img))return atlas.get(img)
 const c=drawing(W,H)
 c.drawImage(img,0,0,W,H)
 const layers=pieces.map(({box,cut,root})=>{
   const [x,y,w,h]=box,layer=drawing(w,h)
   layer.translate(-x,-y)
   layer.clip(new Path2D(cut));layer.drawImage(img,0,0,W,H)
   c.save()
   if(root){
     c.clip(new Path2D(root));c.clearRect(x,y,w,h)
   }else{
     // Continue the dark fabric beneath the separate scarf end.
     c.clip(new Path2D(cut));c.drawImage(img,439,1105,93,72,x,y,w,h)
   }
   c.restore()
   return layer.canvas
 })
 const out={plate:c.canvas,layers,iris:irises(img)}
 atlas.set(img,out)
 return out
}

const bell=(x,y,a,b,w,h)=>exp(-((x-a)**2/w**2+(y-b)**2/h**2))
const relief=(x,y)=>93*bell(x,y,420,456,366,330)+39*bell(x,y,418,626,95,109)+65*bell(x,y,545,1228,495,537)
function joint(name,parent,x,y,z=0){
 const bone=new T.Bone()
 bone.name=name
 bone.position.set(x-W/2,H/2-y,z)
 if(parent){
   bone.position.sub(parent.getWorldPosition(new T.Vector3()))
   parent.add(bone)
 }
 return bone
}
// Bind all cutouts in the same coordinate system so that the hair roots
// follow the nape, and the knot follows the collar as the torso leans.
function surface(box,weight,offset=0){
 const [x0,y0,w,h]=box
 const skin=new T.PlaneGeometry(w,h,Math.ceil(w/10),Math.ceil(h/10))
 const pos=skin.attributes.position
 const indices=[],weights=[]
 for(let i=0;i<pos.count;i++){
   const x=x0+w*.5+pos.getX(i),y=y0+h*.5-pos.getY(i)
   pos.setXYZ(i,x-W/2,H/2-y,relief(x,y)+offset)
   const [a,b,c,d,u,v,s]=weight(x,y)
   indices.push(a,b,c,d);weights.push(u,v,s,1-u-v-s)
 }
 skin.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4))
 skin.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 return skin
}
function weights(x,y){
 const head=1-smooth(y,748,859),fixed=smooth(y,1168,1518)
 const left=smooth(y,484,718)*(1-smooth(x,124,290))*(1-smooth(y,785,853))
 const bang=bell(x,y,386,403,90,167)*(1-smooth(y,456,562))
 const curl=smooth(y,546,777)*smooth(x,582,721)*(1-smooth(y,787,863))
 const shoulder=smooth(y,808,943)*(1-smooth(y,1174,1489))*(1-smooth(x,121,302)+smooth(x,718,877))
 const tie=smooth(y,993,1169)*(1-smooth(y,1269,1343))*bell(x,y,589,1165,77,272)
 const w=Math.max(left,bang,curl,shoulder,tie)
 const index=w===left?3:w===bang?4:w===curl?5:w===tie?6:x<500?7:8
 const rest=1-w
 return [0,1,index,2,rest*(1-head)*(1-fixed),rest*head,w]
}

export class SignalOfficer{
 constructor(desc){
   this.desc=desc
   const {plate,layers,iris}=wardrobe(peek('foyer/'+desc.key))
   const torso=joint('sternum',null,...desc.root)
   const head=joint('nape',torso,...desc.head)
   const bones=this.bones=[torso,head,joint('fixed',null,0,0),
     joint('locks.L',head,209,558,42),joint('bangs',head,331,155,92),
     joint('curl.R',head,642,488,71),joint('scarf.L',torso,589,1003,63),
     joint('shoulder.L',torso,195,1036,38),joint('shoulder.R',torso,834,1036,38)]
   for(const part of pieces)bones.push(joint(part.name,part.root?head:torso,...part.pin,relief(...part.pin)))
   const eye=this.eye={
     closedEyes:{value:lightPrint(peek('foyer/'+desc.key+'-lids'))},irises:{value:lightPrint(iris)},
     toward:{value:new T.Vector2()},lids:{value:new T.Vector2()},signal:{value:0},litSuit:{value:0}
   }
   const material=img=>new T.MeshBasicMaterial({map:lightPrint(img),transparent:true,alphaTest:.045})
   const mat=material(plate)
   mat.onBeforeCompile=shader=>{
     Object.assign(shader.uniforms,eye)
     shader.fragmentShader=shader.fragmentShader.replace('void main() {',expression+'\nvoid main() {')
       .replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=officer(diffuseColor.rgb,vMapUv);')
   }
   mat.customProgramCacheKey=()=> 'kinu-signal'
   const mesh=this.mesh=new T.SkinnedMesh(surface([0,0,W,H],weights),mat)
   mesh.renderOrder=-7;mesh.frustumCulled=false
   mesh.add(torso,bones[2]);mesh.bind(new T.Skeleton(bones))
   this.layers=pieces.map((part,i)=>{
     const geo=surface(part.box,(x,y)=>{
       const amount=part.weight(x,y)
       return [9+i,part.root?1:0,0,0,amount,1-amount,0]
     },2)
     const layer=new T.SkinnedMesh(geo,material(layers[i]))
     layer.renderOrder=-6;layer.frustumCulled=false
     mesh.add(layer);layer.bind(mesh.skeleton,mesh.bindMatrix)
     return layer
   })
   this.action=new Visor(head,torso,desc)
 }
 pose(s,proj){
   const [body,head,,left,bangs,curl,tie,shoulderL,shoulderR,crown,locks,ribbon]=this.bones
   const d=this.desc
   const p=proj.surface(d.x,d.y+d.h*.5+s.nod,d.z)
   this.mesh.position.set(p.x,p.y,d.z)
   this.mesh.scale.setScalar(d.h/H*p.r)
   body.rotation.set(.004*s.breath,.18*s.yaw,s.lean)
   body.scale.set(1+s.breath*.002,1+s.breath*.004,1)
   head.rotation.set(s.pitch,s.yaw,s.tilt,'ZXY')
   left.rotation.set(.029*s.ear,.05*s.ear,.079*s.ear)
   bangs.rotation.set(.018*s.forelock,.71*s.forelock,s.forelock)
   curl.rotation.set(.016*s.tail,.053*s.tail,.054*s.tail)
   crown.rotation.set(.065*s.tail,.118*s.tail,.16*s.ear)
   locks.rotation.set(.043*s.ear,.103*s.tail,.127*s.tail)
   for(const [i,part] of [shoulderL,shoulderR].entries()){
     const sign=i?1:-1
     part.position.y=d.root[1]-1036+s.lift*(1-sign*.32*s.brace)
     part.rotation.set(.018*s.breath,sign*.042*s.armor,sign*(s.lift*.002+.008*s.breath))
   }
   tie.rotation.set(-.41*s.scarf,0,.57*s.scarf)
   ribbon.rotation.set(-.76*s.scarf,.49*s.scarf,s.scarf)
   this.eye.lids.value.set(...s.lids)
   this.eye.toward.value.set(...s.glance)
   this.eye.litSuit.value=s.armor
   this.eye.signal.value=s.guard
   this.action.update(s)
 }
 dispose(){
   this.mesh.skeleton.dispose()
   this.eye.closedEyes.value.dispose()
   this.eye.irises.value.dispose()
   for(const item of [this.mesh,...this.layers]){
     item.material.map.dispose()
     item.material.dispose()
     item.geometry.dispose()
   }
   this.action.dispose()
 }
}

function eye2D(c,iris,closed,q,i){
 const {x,y,r,outline}=eyes[i]
 const [dx,dy]=q.glance,b=q.lids[i]
 c.save()
 c.clip(new Path2D(outline))
 c.globalAlpha=smooth(Math.hypot(dx,dy),0,6)
 const g=c.createLinearGradient(x,y-16,x+(i?15:0),y+27)
 g.addColorStop(0,'#664449');g.addColorStop(1,'#dfd1d4')
 c.fillStyle=g;c.fillRect(x-70,y-45,140,90)
 c.beginPath();c.arc(x+dx,y+dy,r,0,2*PI);c.clip()
 c.drawImage(iris,80*i,0,80,80,x+dx-40,y+dy-40,80,80)
 c.restore()
 if(b>.001){
   c.save()
   c.beginPath();c.ellipse(x,y,92,62,i?-.36:.05,0,2*PI)
   c.clip()
   c.globalAlpha=b
   c.drawImage(closed,0,0,W,H)
   c.restore()
 }
}
function layer2D(c,layer,i,angle){
 const {box:[x,y],pin:[a,b]}=pieces[i]
 c.save()
 c.translate(a,b)
 if(i===1)c.transform(1,-angle,angle*.21,1,0,0)
 else c.rotate(-angle)
 c.drawImage(layer,x-a,y-b);c.restore()
}
// Approximate the neck weights in the fallback with sixteen short strips.
// Their upper edges follow the head and their lower edges meet the collar.
function collar2D(c,plate,q,x,y){
 const lift=q.lift*.34
 function row(h){
   const k=smooth(h,736,864),a=-q.tilt*(1-k)
   const dx=97*q.yaw*(1-k),dy=h-y+93*q.pitch*(1-k)-lift*k
   return {x:x+dx*cos(a)-dy*sin(a),y:y+dx*sin(a)+dy*cos(a),a}
 }
 c.drawImage(plate,0,864,W,H-864,0,864-lift,W,H-864+lift)
 let next=row(864)
 for(let h=856;h>=736;h-=8){
   const p=row(h)
   c.save()
   c.transform(cos(p.a),sin(p.a),(next.x-p.x)/8,(next.y-p.y)/8,p.x,p.y)
   c.drawImage(plate,0,h,W,10,-x,0,W,10)
   c.restore()
   next=p
 }
}
export function drawKinu2D(c,d,q){
 const img=peek('foyer/'+d.key),closed=peek('foyer/'+d.key+'-lids')
 const {plate,layers,iris}=wardrobe(img)
 const [x,y]=d.head,[u,v]=d.root
 c.save();c.translate(d.x-d.w*.5,d.y+q.nod)
 c.scale(d.w/W,d.h/H)
 c.translate(u,v);c.rotate(-q.lean)
 c.scale(1+q.breath*.002,1+q.breath*.004);c.translate(-u,-v)
 veil2D(c,q,true)
 collar2D(c,plate,q,x,y)
 carriage2D(c,q)
 layer2D(c,layers[2],2,q.scarf)
 c.translate(x,y);c.rotate(-q.tilt)
 c.translate(-x+97*q.yaw,-y+93*q.pitch)
 c.drawImage(plate,0,0,W,738,0,0,W,738)
 layer2D(c,layers[0],0,.12*q.ear)
 layer2D(c,layers[1],1,.072*q.tail)
 eye2D(c,iris,closed,q,0);eye2D(c,iris,closed,q,1)
 veil2D(c,q)
 c.restore()
}
