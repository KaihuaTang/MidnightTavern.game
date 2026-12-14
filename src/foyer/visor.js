// Kinu's train signal rig. Each carbon spar pivots in a bearing on the
// shoulder carriage. The enameled feather slides out of it. Headphones,
// signal flags and a curved transparent route display follow the head.
import * as T from 'three'
const {sin,cos,PI}=Math
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
const ink=0x161622,oil=0x383444,ti=0x756e7c,al=0xb5b4c4,ivory=0xfff6e9,red=0xc81221,hot=0xff3423,brass=0xe4aa58,ice=0xb4ffff,teal=0x00bcca
const varnish=power=>{
 const mat=new T.MeshPhongMaterial({vertexColors:true,specular:0x898397,shininess:48})
 mat.onBeforeCompile=s=>{
    s.uniforms.current=power
    s.vertexShader='attribute float lit;\nvarying float fil;\nvarying float deskLift;\n'+s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\nfil=lit;\ndeskLift=(modelMatrix*vec4(position,1.)).y+237.;')
    s.fragmentShader='uniform vec2 current;\nvarying float fil;\nvarying float deskLift;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=fil*vColor.xyz;')
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 ldir=normalize(vViewPosition);
    vec3 r=reflect(-ldir,normal);
    r.xy+=.155*vec2(sin(.028*vViewPosition.x+.005*vViewPosition.y),cos(.016*vViewPosition.y+.003*vViewPosition.x));
    float nl=clamp(dot(ldir,normal),.0,1.);
    float top=smoothstep(.22,.57,r.y+.19*r.x);
    float rail=exp(-pow(abs(r.x-.27+.31*r.y)*7.2,2.));
    float neon=exp(-pow(abs(r.x+.54+.1*r.y)*4.5,2.));
    float spec=pow(1.-nl,2.);
    float grit=fract(65.319*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));
    float box=exp(-pow(abs(sin(.019*vViewPosition.y-.012*vViewPosition.x)+.09)*6.1,2.));
    float band=sin(.042*vViewPosition.y-.023*vViewPosition.x);
    outgoingLight=outgoingLight*(.88+.27*top+.135*grit+.21*band);
    outgoingLight+=vColor.xyz*(.13+.33*box)+.064*vec3(.88,.9,1.)*box;
    outgoingLight+=vec3(.27,.45,1.)*(.052*top+.014*(1.-nl)+.103*rail);
    outgoingLight+=vec3(1.,.24,.087)*(.012*grit+.09*neon+.073*spec);
    // A rising pulse travels up the silver edges as the locks engage.
    float wave=1.-smoothstep(0.,90.,abs(deskLift-665.*current.x));
    float blue=step(vColor.r,vColor.b)*step(.25,fil);
    float edgeLight=blue*(.72*current.x+1.74*current.y)+(.35*wave+.13*current.y)*current.x;
    outgoingLight+=vec3(.044,.77,1.25)*edgeLight;
    outgoingLight*=.065+.935*smoothstep(-1.,25.,deskLift);
    #include <opaque_fragment>
    `)
 }
 return mat
}
// A single vertex-colored mesh per rigid part, including the bevels,
// frames and chrome inlay. Geometry is authored once in millimeters.
function forge(mat,draw){
 const p=[],n=[],c=[],l=[]
 const tint=new T.Color()
 function add(g,color,shine){
    tint.setHex(color)
    const pos=g.attributes.position,norm=g.attributes.normal,ind=g.index
    const len=ind?ind.count:pos.count
    for(let i=0;i<len;i++){
       const k=ind?ind.getX(i):i
       const z=norm.getZ(k),a=z>.98?.73:z<.05?.29:.61
       p.push(pos.getX(k),pos.getY(k),pos.getZ(k));n.push(norm.getX(k),norm.getY(k),z)
       c.push(tint.r*a,tint.g*a,tint.b*a);l.push(shine)
    }
    g.dispose()
 }
 const panel=(color,z,d,points,bevel=1,light=0)=>{
   const sh=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
   const g=new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:bevel>0,bevelSegments:1,bevelSize:bevel,bevelThickness:bevel,steps:1,curveSegments:1})
   add(g.translate(0,0,z-d),color,light)
 }
 const peg=(x,y,z,rs,colors)=>{
   for(let i=0;i<rs.length;i++){
     const h=i?3:9
     const g=new T.CylinderGeometry(rs[i]*.98,rs[i],h,rs[i]<10?8:24)
     add(g.rotateX(PI/2).translate(x,y,z+i*3-h*.5),colors[i]||ink,i===rs.length-1?.41:0)
   }
 }
 draw(panel,peg)
 const geo=new T.BufferGeometry()
 for(const [k,a,len] of [['position',p,3],['normal',n,3],['color',c,3],['lit',l,1]])geo.setAttribute(k,new T.Float32BufferAttribute(a,len))
 return new T.Mesh(geo,mat)
}
const blade=(L=862)=>[
   [-38,-38],[27,-35],[56,61],[44,L*.64],[20,L-28],[-6,L],[-52,L*.57],[-68,L*.21]
]
function airfoil(plate,bolt){
 plate(ink,4,38,blade(),6)
 plate(ti,11,21,[[48,110],[37,552],[15,838],[-4,855],[-55,447],[-60,251],[-43,152]],3)
 plate(ivory,17,10,[[-8,856],[16,837],[29,662],[31,534],[11,441],[-35,372],[-42,524]],3)
 plate(red,23,8,[[-8,854],[17,834],[26,705],[-16,755]],1.5)
 plate(oil,19,4,[[-41,511],[-6,565],[25,686],[9,521],[-24,401],[-31,403]],1.2)
 plate(red,22,5,[[-39,513],[-19,542],[10,572],[-25,448],[-37,446]],2)
 plate(teal,23,2,[[-39,411],[-32,419],[-13,500],[-25,482]],1,1.13)
 plate(ink,24,5,[[-35,510],[-5,563],[20,657],[10,641]],1)
 plate(ice,27,3,[[-31,520],[-8,564],[15,644],[6,625]],.7,.47)
 plate(teal,24,3,[[-6,831],[7,812],[5,779],[-10,789]],.7,.82)
 plate(al,18,6,[[21,439],[33,479],[47,242],[33,188],[25,233]],2)
 plate(ivory,20,11,[[-58,392],[-41,423],[-31,352],[5,314],[16,212],[-21,84],[-59,139]],3)
 plate(red,22,8,[[-57,381],[-31,345],[-5,228],[-9,199],[-41,253],[-61,318]],2)
 plate(ink,24,3,[[-49,212],[-25,197],[-30,124],[-48,142]],1)
 for(let i=0;i<3;i++)plate(brass,27,3,[[-45,151+i*17],[-30,144+i*17],[-30,152+i*17],[-45,159+i*17]],.5)
 bolt(9,439,22,[8,5,3],[ink,al,ink]);bolt(15,622,22,[6,3],[ti,ink])
 bolt(-17,301,25,[6,3],[al,ink])
 plate(ink,26,7,[[-48,82],[5,203],[29,141],[24,59],[-6,-16],[-54,-1]],2)
 plate(ti,29,6,[[-41,77],[-6,153],[20,123],[21,66],[-9,6],[-43,13]],1)
 plate(oil,32,4,[[-31,69],[-8,115],[9,96],[-4,47],[-27,39]],1)
 bolt(0,0,33,[54,45,33,29,22,14],[ink,al,ink,red,ink,ice])
}
function casework(plate,bolt){
 plate(ink,0,63,[[-152,-368],[-144,-42],[-84,85],[3,109],[102,21],[86,-341],[25,-540],[-62,-543]],6)
 plate(ti,8,31,[[-41,-352],[-73,-41],[-8,81],[86,11],[71,-328],[13,-461]],3)
 plate(oil,12,10,[[-41,-366],[-46,-77],[63,-4],[53,-187],[12,-396]],3)
 plate(red,17,6,[[46,-322],[58,-104],[41,-114],[-4,-314],[-8,-366]],1)
 plate(ivory,17,8,[[-37,-391],[18,-406],[41,-266],[72,-401],[20,-565],[-54,-563]],4)
 plate(ink,22,12,[[-35,-32],[62,-74],[42,-203],[-33,-142],[-61,-81]],3)
 for(let i=0;i<4;i++){
    const v=-79-i*19
    plate(i===0?hot:ti,25,4,[[-25,v],[37,v-40],[33,v-52],[-29,v-11]],1,i?0:.91)
 }
 plate(ivory,36,20,[[-87,83],[-3,113],[94,21],[61,-51],[26,-82],[-73,-17]],5)
 plate(red,42,5,[[-54,92],[-6,109],[82,22],[69,-4]],1)
 bolt(0,10,45,[44,38,34,23,19,11],[oil,brass,ink,al,oil,ice])
 plate(ink,22,14,[[-139,18],[-81,69],[-38,23],[-42,-154],[-81,-242],[-141,-186]],2)
 plate(ti,34,9,[[-137,6],[-71,51],[-46,-43],[-78,-167],[-134,-124]],3)
 plate(ivory,35,5,[[-130,-12],[-89,22],[-45,-47],[-65,-83],[-115,-104],[-134,-68]],3)
 plate(red,40,5,[[-125,-56],[-79,-8],[-49,-41],[-62,-64],[-106,-91]],2)
 plate(al,30,10,[[-137,-174],[-103,-148],[-41,-194],[-26,-379],[-119,-405]],3)
 plate(oil,35,6,[[-129,-187],[-98,-164],[-50,-199],[-63,-327],[-74,-364],[-116,-348]],2)
 plate(hot,38,5,[[-116,-215],[-100,-195],[-91,-207],[-95,-277],[-119,-242]],1,1.1)
 bolt(-99,-131,42,[27,20,14,8],[ink,ti,oil,ink])
 bolt(-67,-78,46,[10,6,4],[ink,al,ti])
 bolt(27,-379,27,[12,8,6],[oil,al,ink])
}
function pennon(plate,bolt){
 plate(ink,0,17,[[-8,-33],[34,-7],[41,62],[97,283],[72,253],[5,105],[-22,48]],3)
 plate(al,5,9,[[-17,13],[9,91],[91,276],[32,24]],2)
 plate(ivory,9,11,[[24,133],[91,276],[47,93],[20,58]],2)
 plate(red,14,6,[[91,278],[76,217],[54,201]],.7)
 plate(oil,12,9,[[-10,22],[15,81],[43,58],[36,7],[8,-7]],2)
 plate(hot,16,4,[[0,27],[17,66],[25,58],[13,25]],1,1.18)
 plate(ice,17,3,[[22,118],[36,132],[61,193],[49,186]],.6,.7)
 bolt(0,2,17,[34,28,21,17,10],[ink,brass,oil,red,ice])
}
function receiver(plate,bolt){
 plate(ink,7,29,[[-9,38],[92,10],[115,-41],[105,-63],[32,-33],[-18,-33]],3)
 plate(ivory,13,6,[[5,31],[86,7],[111,-36],[71,-28],[27,-5]],1)
 plate(oil,15,5,[[96,-40],[76,-36],[65,-27],[101,-33]],.6)
 plate(red,17,4,[[81,3],[104,-25],[91,-21],[63,6]],1)
 plate(brass,19,3,[[55,-11],[72,-19],[55,0],[41,7]],.5)
 bolt(0,2,19,[37,29,21,16,10],[oil,red,al,oil,ice])
}
function lines(c){
 c.beginPath()
 c.moveTo(36,11);c.lineTo(485,11);c.lineTo(521,30);c.lineTo(684,30);c.lineTo(741,51)
 c.lineTo(729,184);c.lineTo(646,204);c.lineTo(435,204);c.lineTo(399,180)
 c.lineTo(339,180);c.lineTo(313,204);c.lineTo(108,204);c.lineTo(31,173);c.closePath()
}
function glassMap(){
 const canvas=document.createElement('canvas')
 canvas.width=1536;canvas.height=444
 const c=canvas.getContext('2d');c.scale(2,2)
 const g=c.createLinearGradient(0,0,0,218)
 for(const [u,v] of [[0,'#141833b0'],[.19,'#00335444'],[.49,'#2af8ff09'],[.72,'#35faff29'],[1,'#37ffff84']])g.addColorStop(u,v)
 lines(c);c.fillStyle=g;c.fill()
 c.lineWidth=6;c.strokeStyle='#072b4da9';c.stroke()
 c.lineWidth=2.7;c.strokeStyle='#7bffff';c.stroke()
 c.save();c.clip()
 c.fillStyle='#f1ffff20'
 for(const x of [61,109,655]){
   c.beginPath();c.moveTo(x,233);c.lineTo(x+28,233);c.lineTo(x+202,-9);c.lineTo(x+158,-9);c.fill()
 }
 c.fillStyle='#68ffff'
 c.shadowBlur=8;c.shadowColor='#42e3ff'
 for(let i=0;i<9;i++){
    c.fillRect(460+14*i,186,9,4)
    c.fillRect(24+i*12,29,7,5)
 }
 c.font='700 22px Mono, monospace';c.fillText('79',595,189)
 c.beginPath()
 for(let j=0;j<2;j++)c.arc(538,115,77+9*j,-.87,.83)
 c.lineWidth=2.5;c.stroke()
 c.restore()
 return canvas
}
// The instrument is projected on the curved shield. Reflections and the
// faint measuring marks leave the pupils visible even when fully charged.
const readout=`
uniform vec2 power;
uniform vec2 aim;
vec4 display(vec4 ink,vec2 uv){
  if(ink.a<.001)return ink;
  vec2 p=(uv-.5)*vec2(612.,157.);
  float arm=smoothstep(.44,.98,power.x);
  float sweep=1.-smoothstep(0.,33.,abs(p.x-730.*(arm-.5)+.21*p.y));
  vec2 q=p-vec2(-67.,7.)-aim;
  float r=length(q);
  float beta=atan(q.y,q.x);
  float arc=1.-smoothstep(1.3,3.4,abs(r-64.+power.y*13.));
  float ticks=step(.25,cos(40.*beta))*(1.-smoothstep(1.,3.,abs(r-73.+power.y*13.)));
  float west=1.-smoothstep(-.68,-.44,cos(beta));
  float line=(arc+ticks)*west*(.57+.43*power.y);
  float corners=smoothstep(165.,292.,abs(p.x));
  float flash=.5*sweep+.3*power.y*corners;
  ink.rgb+=vec3(.07,.83,1.21)*(line+flash);
  ink.a=clamp(ink.a+line+flash,0.,.97);
  return ink;
}
`
function route(power,aim){
 const map=new T.CanvasTexture(glassMap());map.colorSpace=T.SRGBColorSpace
 const m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
 m.onBeforeCompile=s=>{
   s.uniforms.power=power;s.uniforms.aim=aim
   s.fragmentShader=s.fragmentShader.replace('void main() {',readout+'\nvoid main() {')
     .replace('#include <map_fragment>','diffuseColor*=display(texture2D(map,vMapUv),vMapUv);')
 }
 m.customProgramCacheKey=()=> 'visor-glass'
 const geo=new T.PlaneGeometry(612,157,28,1)
 const pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
    const x=pos.getX(i)/306
    pos.setZ(i,66*(1-x*x))
 }
 const mesh=new T.Mesh(geo,m)
 mesh.renderOrder=-5;mesh.rotation.z=.168
 return mesh
}

const bearings=[[129,624],[728,519]]
function hinge(parent,model,d,pivot,xy,z){
 const mesh=model.clone()
 mesh.scale.x=d
 mesh.position.set(xy[0]-pivot[0],pivot[1]-xy[1],z)
 parent.add(mesh)
 return mesh
}
function flight(q,index,d){
 const f=ease((q.armor-index*.09)*1.45)
 const spread=ease((q.armor-.24-index*.069)*1.82)
 const rise=1-f
 const guard=q.guard??0
 const kick=sin(PI*ease((q.armor-.59-index*.046)*3.1))
 const trim=.012*sin(q.time*1.69+index*1.22)*spread+.024*kick
 const angle=.082+index*.095+(.097+index*.146)*spread+trim+guard*(d<0?.093:.037)
 return {a:d*(-angle-.51*rise+(d>0?.099:0)),y:-504*rise-31*index+12*kick-guard*(index===1?37:4),
         x:d*(19+index*18),b:d*(.105+.42*rise-.16*guard)}
}
function deployment(q){
 const a=q.armor,guard=q.guard??0
 const snap=ease((a-.045)/.68)
 const latch=ease((a-.37)*2.11)
 const light=ease((a-.52)*2.26)
 const pivot=.058+.071*snap-.04*guard
 const tip=1.68-1.85*snap+.072*guard
 const length=ease((a-.035)*3.35)
 return {snap,latch,light,pivot,tip,length}
}
export class Visor{
 constructor(head,root,desc){
   this.power={value:new T.Vector2()}
   this.aim={value:new T.Vector2()}
   const mat=varnish(this.power),f=draw=>forge(mat,draw)
   const axle=f(casework),wing=f(airfoil),flag=f(pennon),bridge=f(receiver)
   this.mounts=[-1,1].map((d,i)=>{
     const pos=[i?1115:-110,i?1051:987]
     const pivot=hinge(root,axle,d,desc.root,pos,66)
     pivot.rotation.y=-.39+d*.054
     const fan=[0,1,2].map((j)=>{
       const m=hinge(root,wing,d,desc.root,[i?758:175,i?990:956],-76-59*j)
       m.scale.y=1.136-j*.048
       return {m,rest:m.position.clone()}
     })
     const sail=hinge(head,flag,d,desc.head,bearings[i],114)
     const link=hinge(head,bridge,-d,desc.head,bearings[i],136)
     return {pivot,fan,link,sail,d}
   })
   const glass=this.glass=route(this.power,this.aim)
   glass.position.set(382-desc.head[0],desc.head[1]-546,126)
   head.add(glass)
 }
 update(q){
   const {snap,latch,light,pivot:roll,tip,length}=deployment(q)
   this.power.value.set(q.armor,q.guard??0)
   this.aim.value.set(q.glance[0],-q.glance[1])
   for(const {pivot,fan,link,sail,d} of this.mounts){
     for(let i=0;i<3;i++){
       const {m,rest}=fan[i]
       const u=flight(q,i,d)
       m.rotation.set(.064,u.b,u.a,'ZXY')
       m.position.set(rest.x+u.x,rest.y+u.y,rest.z)
     }
     pivot.rotation.z=-d*roll
     sail.rotation.set(.64*(1-snap),d*.74*(1-snap),-d*tip)
     sail.position.z=116-173*(1-snap)**2
     sail.scale.y=length
     sail.visible=length>.002
     link.rotation.set(.11,-d*(1-latch)*1.46,d*(1-latch)*1.1+.16)
     link.scale.x=-d*ease(2.3*latch)
     link.visible=latch>.02
   }
   this.glass.visible=light>.002
   this.glass.scale.y=.1+.9*light
   this.glass.material.opacity=Math.min(1,light*1.53)
 }
 dispose(){
   const {pivot,fan,link,sail}=this.mounts[0]
   for(const part of [pivot,fan[0].m,link,sail,this.glass])part.geometry.dispose()
   pivot.material.dispose()
   this.glass.material.map.dispose()
   this.glass.material.dispose()
 }
}
// Reuse the same engineering drawings on devices without a WebGL context.
// Cache the brushed enamel, edge bevels, fasteners, and display in local space.
const stamps=new Map()
function mount(ctx,make,x,y,w,h){
 if(!stamps.has(make)){
   const source=document.createElement('canvas')
   source.width=w;source.height=h
   const c=source.getContext('2d');c.translate(-x,-y)
   const tint=(n,k=1,light=0)=>{
     const channels=[16,8,0].map(s=>Math.min(255,Math.floor(((n>>s)&255)*k+light)))
     return 'rgb('+channels.join(',')+')'
   }
   const plate=(n,z,d,points,b=1,glow=0)=>{
     const x0=Math.min(...points.map(v=>v[0])),x1=Math.max(...points.map(v=>v[0]))
     const top=Math.max(...points.map(v=>v[1])),bottom=Math.min(...points.map(v=>v[1]))
     const g=c.createLinearGradient(x0,-top,x1,-bottom)
     for(const [k,shine,glint] of [[0,.86,6],[.27,1.04,1],[.36,1.17,28],[.47,.94,0],[.8,.81,0],[1,.71,7]])
         g.addColorStop(k,tint(n,shine+.32*glow,glint))
     c.beginPath();for(const [px,py] of points)c.lineTo(px,-py);c.closePath()
     c.save();c.translate(0,Math.min(b*1.7,5));c.lineJoin='round';c.lineWidth=b*2.4
     c.strokeStyle=tint(n,.34);c.stroke()
     c.restore()
     c.lineJoin='round';c.lineWidth=b*1.4;c.strokeStyle=tint(n,.99,33);c.stroke()
     c.fillStyle=g;c.fill()
     if(glow){c.lineWidth=2.6;c.strokeStyle=tint(n,1.12,58);c.stroke()}
   }
   const bolt=(x,y,z,rs,colors)=>{
     for(const [i,r] of rs.entries()){
        const n=colors[i]||ink
        const g=c.createLinearGradient(x-r,-y-r,x+.5*r,-y+r)
        g.addColorStop(0,tint(n,1.04,73));g.addColorStop(.34,tint(n,.94,19))
        g.addColorStop(.49,tint(n,.64));g.addColorStop(1,tint(n,1.12))
        c.beginPath();c.arc(x,-y,r,0,2*PI);c.fillStyle=g;c.fill()
     }
   }
   make(plate,bolt)
   stamps.set(make,source)
 }
 ctx.drawImage(stamps.get(make),x,y)
}
export function carriage2D(c,q){
 const {pivot}=deployment(q)
 for(const d of [-1,1]){
   c.save();c.translate(d>0?1115:-110,d>0?1051:987);c.rotate(d*pivot);c.scale(.92*d,1)
   mount(c,casework,-179,-142,307,730);c.restore()
 }
}
export function veil2D(c,q,rear=false){
 const {snap,latch,light,tip,length}=deployment(q)
 if(rear){
   for(const d of [-1,1])for(let i=2;i>=0;i--){
     const u=flight(q,i,d)
     c.save();c.translate((d>0?758:175)+u.x,(d>0?990:956)-u.y)
     c.rotate(-u.a);c.scale(d*cos(u.b),1.136-i*.048)
     mount(c,airfoil,-76,-880,146,945)
     c.restore()
   }
   return
 }
 if(length<=.002)return
 for(const [i,d] of [-1,1].entries()){
   c.save();c.translate(...bearings[i]);c.rotate(d*tip);c.scale(d*cos(.74*(1-snap)),length*cos(.64*(1-snap)))
   mount(c,pennon,-46,-292,158,346);c.restore()
 }
 if(latch<.02)return
 if(light>.002){
    if(!stamps.has(glassMap))stamps.set(glassMap,glassMap())
    c.save();c.globalAlpha=Math.min(1,light*1.53)
    c.translate(382,546);c.rotate(-.168);c.scale(1,.1+.9*light)
    c.drawImage(stamps.get(glassMap),-306,-79,612,157)
    const guard=q.guard??0
    c.strokeStyle='#72ffff';c.shadowColor='#2ffcff';c.shadowBlur=4
    c.lineWidth=3+guard*2;c.beginPath()
    c.arc(-67+q.glance[0],-7+q.glance[1],64-13*guard,PI-.78,PI+.78)
    c.stroke()
    if(light<1){
      const x=(light-.5)*551
      c.beginPath();c.moveTo(x-13,-53);c.lineTo(x+13,52)
      c.globalAlpha*=.7*sin(PI*light);c.stroke()
    }
    c.restore()
 }
 for(const [i,d] of [-1,1].entries()){
    c.save();c.translate(...bearings[i]);c.rotate(-d*(1-latch)*1.1-.16);c.scale(-d*cos(1.46*(1-latch))*ease(2.3*latch),1)
    mount(c,receiver,-48,-53,175,130);c.restore()
 }
}

