import * as T from 'three'
import {tau,cos,sin,abs,min,max,add,mul,unit,sub,samples,spline,group,pulse,dust,tone,tint} from './oceanCourtKit.js'
const gold=0xda8e38,pale=0xffcf7d,bronze=0x713510,wood=0x301815,cyan=0x58fdff
// Short fan-shaped branches spread the load of each curved glazing bar.
function fan(b,at,w){
 const a=(x,y,z)=>at(x*w,y*w,z*w)
 for(const s of [-1,1]){
   for(let i=0;i<3;i++){
     const q=1-i*.21
     b.curve([a(1*s,-28,0),a(8*s*q,17,0),a(26*s*q,42*q,1),a(56*s*q,43*q,3),a(69*s*q,21*q,2),a(57*s*q,12*q,3),a(53*s*q,20*q,4)],
       t=>w*(3.41-2.16*t),i===1?bronze:gold,.95,14,5)
   }
   b.curve([a(3*s,-16,0),a(9*s,48,2),a(41*s,73,3),a(124*s,86,0)],t=>w*4*(1-t),gold,.95,11,5)
 }
 b.gem(a(0,41,5),10*w,24*w,9*w,pale,.86,8)
 b.gem(a(0,42,9),6*w,17*w,7*w,cyan,-.22,6)
}
function beam(b,arr,r,c=bronze){
 b.tube(arr,r,c,.83,8)
 for(let i of [-1,1]){
   const p=arr.map((v,j)=>{
     const [x,y]=sub(arr[min(j+1,arr.length-1)],arr[max(0,j-1)])
     return add(v,mul(unit([-y*i,x*i,Math.hypot(x,y)*1.03]),r*.99))
   })
   b.tube(p,r*.21,gold,.94,5)
 }
 b.tube(arr.map(v=>add(v,[0,0,r*.93])),r*.18,pale,.97,5)
}
function archLamp(ctx,b,world,at,s=1){
 const p=(x,y,z)=>add(at,[s*x,s*y,s*z])
 const sections=[[0,-58],[6,-51],[12,-45],[12,-36],[17,-32],[20,-29],[21,20],[29,33],[29,36],[21,38],[17,46],[6,48],[.3,56]]
 const shade=(u,v,i,j)=>p(cos(u*tau)*sections[j][0],sections[j][1],sin(u*tau)*sections[j][0])
 b.patch(16,sections.length-1,shade,(u,v,i,j)=>j>=5&&j<=7?0xffe5a3:gold,(u,v,i,j)=>j>=5&&j<=7?-1.3:.94,true)
 for(let j=0;j<10;j++)b.tube(sections.map((_,i)=>shade(j/10,0,0,i)),1.39*s,bronze,.94,4)
 for(let j of [2,4,7,9,10])b.loop(p(0,sections[j][1],0),sections[j][0]*s,2.6*s,gold,.96,15,5,[1,0,0],[0,0,1])
 ctx.glow(world,...p(0,0,21),s*171,s*198,0xff9534,.63)
 ctx.glow(world,...p(0,0,22),s*83,s*119,0xffe6b6,.32)
}
export function vault(ctx,kit,deck){
 const {world,batch,eye}=kit,{l,k,glow,rnd}=ctx,n=l.narrow
 const b=batch(world,'Brass vault',6),floor=batch(world,'Walnut parquet',5)
 const size=n?l.w/k*.5:Math.max(808,l.w*.5/k),h=l.h*.5/k
 // Main L-shaped floor, parquet and a stepped brass guard at the glazing.
 const z=-217,x=n?211:553,front=n?deck.bottom+320:315
 const edge=(a,c,d=0)=>eye(a,c,z+d)
 const rows=(y0,y1,x0,x1)=>{
   const count=Math.ceil((y1-y0)/31)
   for(let j=0;j<count;j++){
     const y=y0+j*31
     floor.patch(1,1,(u,v)=>edge(x0+(x1-x0)*u,min(y1,y+31*v)),tint(wood,.52+rnd()*.77),.21)
     floor.rod(edge(x0,y,1),edge(x1,y,1),.93,0x0a090f,.11,4)
   }
 }
 rows(-308,front,n?-size-254:-927,x)
 if(n){
   rows(deck.top-76,-308,-size-254,x)
   rows(deck.top-231,deck.top-76,-size-254,-157)
   beam(b,[edge(-size-254,deck.top-231),edge(-157,deck.top-231),edge(-157,deck.top-76)],6,gold)
 }
 rows(front,h+554,-size-254,size+295)
 const floorEdge=[edge(n?-size-170:-925,n?deck.top-76:-308),edge(x-109,n?deck.top-76:-308),edge(x,n?deck.top-76:-308),edge(x,front-58),edge(x+56,front),edge(size+319,front)]
 for(let j=0;j<4;j++)floor.tube(floorEdge.map(v=>add(v,[-j*11,-j*4,1])),j?.97:6,j?bronze:gold,.93)
 if(!n){
   // Mariner’s rose set flush into the parquet.
   const rose=edge(-711,14,2)
   const at=(r,a)=>add(rose,[r*cos(a),r*sin(a),0])
   for(let r of [57,66])floor.loop(rose,r,.86,gold,.86,36,4)
   for(let j=0;j<16;j++){
     const a=j*tau/16
     floor.face(rose,at(18,a+.23),at(j%2?29:57,a),bronze,.72)
     floor.face(rose,at(18,a-.23),at(j%2?29:57,a),gold,.86)
     floor.gem(at(61,a),1.89,1.89,1.2,pale,.71,4)
   }
 }
 floor.make()
 const ends=n?[-180,180]:[-657,-56,557]
 for(const i of ends){
   const o=eye(i,front+13,z)
   glow(world,...add(o,[0,0,2]),649,487,0x090411,.97,false)
 }
 const left=n?-l.w/k*.5-9:-851
 const right=n?l.w/k*.5+51:801
 // The upper gallery arches away from the player. In portrait the rear
 // wall is visible over the entire width of the board.
 const y=n?deck.top-346:deck.top-78
 const upper=samples(42,t=>eye(left+(right-left)*t,y+145-225*sin(t*Math.PI)**.57,-149+181*sin(t*Math.PI)))
 beam(b,upper,21,wood)
 beam(b,upper.map(v=>add(v,[0,54,0])),12,bronze)
 b.tube(upper.map(v=>add(v,[0,-23,-2])),2.4,cyan,-.37)
 for(let j=1;j<42;j+=2){
   b.rod(upper[j],add(upper[j],[0,53,0]),2.4,gold,.9)
   b.gem(add(upper[j],[0,25,0]),6,19,4,pale,.93)
 }
 for(const side of [-1,1]){
   const end=upper[side<0?0:upper.length-1]
   const junction=add(end,[39*side,0,-107])
   b.curve([add(end,[0,54,0]),add(end,[0,29,16]),end,junction],11,bronze,.89)
   b.gem(junction,14,13,26,pale,.91,6)
   b.gem(add(junction,[0,0,-36]),8,8,17,cyan,-.15,6)
   const wall=side<0?left:right
   const rib=spline([[wall+side*102,front+101,-177],[wall+side*3,front+5,-128],[wall-side*4,front-109,-69],[wall-side*8,y+171,-80],[wall-side*43,y+71,-9],[wall-side*124,y+6,23],[wall-side*273,y-43,34],[wall-side*668,y-147,187],[wall-side*836,y-512,233]].map(p=>eye(...p)),40)
   beam(b,rib,17,wood)
   beam(b,rib.map(v=>add(v,[41*side,0,-8])),14,bronze)
   for(let j=3;j<40;j+=3){
     b.rod(rib[j],add(rib[j],[41*side,0,-8]),4.3,gold,.94)
   }
   b.tube(rib.map(v=>add(v,[19*side,0,9])),3.3,cyan,-.19,6)
   fan(b,(dx,dy,dz)=>add(rib[26],[dx,dy,dz+19]),1.21)
   archLamp(ctx,b,world,add(rib[26],[0,-18,37]),1.14)
   const rail=spline([[side*1600,front+224,-164],[side*954,front+97,-148],[side*803,front+71,-148],[side*530,front+31,-167],[0,front+31,-191]].map(p=>eye(...p)),31)
   beam(b,rail,17,wood)
   b.tube(rail.map(p=>add(p,[0,13,10])),4.15,cyan,-.44)
   for(let j=3;j<31;j+=2)b.rod(rail[j],add(rail[j],[0,0,-108]),6.3,brassShade(j),.89)
 }
 // Long panes behind the table with a forward arch at the opening of the salon.
 const portals=n?[]:[-601,-195,302]
 for(let i=0;i<portals.length;i++){
   const x=portals[i]
   const path=spline([[x,front+706,-155],[x,front+102,-113],[x+(!i?-8:x<0?-52:45),front+38,-77],[x+(!i?-6:x<0?-22:46),53,-38],[x,-248,-83],[x,y+102,-137],[x*.91,y-23,10],[x*.7,y-527,161]].map(v=>eye(...v)),41)
   beam(b,path,11,i?bronze:wood)
   if(!i){
     b.tube(path.map(v=>add(v,[12,0,7])),3.3,cyan,-.37)
     archLamp(ctx,b,world,add(path[17],[0,0,22]),.81)
     archLamp(ctx,b,world,add(path[26],[0,0,24]),.79)
   }
   fan(b,(x,y,z)=>add(path[8],[x,y,z+4]),.74)
 }
 if(!n){
   const bay=samples(22,t=>eye(-943+24*cos(tau*t),-729+t*1455,-111))
   beam(b,bay,16,wood)
   b.tube(bay.map(p=>add(p,[-19,0,2])),3.9,cyan,-.19,6)
   for(let j=7;j<18;j++)b.rod(bay[j],add(bay[j],[0,0,-159]),5,gold,.75,6)
   if(size>870){
     archLamp(ctx,b,world,add(bay[9],[0,0,26]),1.31)
     archLamp(ctx,b,world,add(bay[13],[0,0,26]),1.14)
   }
 }
 // Glass balustrade across the foreground follows the curved end of the car.
 if(n){
   const crown=spline([[-530,deck.top-213],[-344,deck.top-230],[-178,deck.top-197],[-93,deck.top-126],[130,deck.top-104],[211,deck.top-50],[238,deck.top+50]].map(([x,y])=>eye(x,y,-166)),32)
   beam(b,crown,12,gold)
   b.tube(crown.map(p=>add(p,[0,8,8])),1.8,cyan,-.18)
   for(let j=0;j<31;j+=2)b.rod(crown[j],add(crown[j],[0,0,-65]),4,gold,.86,6)
   const wall=spline([[-74,deck.bottom+246],[91,deck.bottom+193],[207,deck.bottom+138],[235,deck.bottom+65],[264,deck.bottom+6],[512,deck.bottom-40]].map(([x,y])=>eye(x,y,-135)),34)
   beam(b,wall,9,wood)
   b.tube(wall.map(p=>add(p,[0,7,8])),1.8,cyan,-.18)
   for(let j=0;j<35;j+=2)b.rod(wall[j],add(wall[j],[0,0,-92]),4,gold,.86,6)
 }
 const near=samples(41,u=>eye((u-.5)*2*(size+282),h+32-84*(2*u-1)**2,-83-34*sin(u*Math.PI)))
 beam(b,near,19,wood)
 b.tube(near.map(v=>add(v,[0,21,-2])),3.2,gold,.89)
 for(let x of (n?[-321,286]:[-730,-168,338,786])){
   let q=eye(x,h+6,-85)
   b.rod(q,add(q,[0,0,-339]),16,bronze,.89,12)
   b.rod(q,add(q,[0,0,50]),10,pale,.89)
   fan(b,(x,y,z)=>add(q,[x,y,z+31]),1)
   archLamp(ctx,b,world,add(q,[0,0,74]),.88)
 }
 b.make()
}
function brassShade(j){return j%3?bronze:gold}

// A physical pane behind the creatures. The graduated absorption and shifting
// caustics deepen toward the floor so the light stripes do not wash the cards.
function window(ctx,kit){
 const {world,time}=kit
 const pane=new T.Mesh(new T.PlaneGeometry(4500,3600),new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{time},vertexShader:`
   varying vec3 p;
   void main(){
     p=position;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
   fragmentShader:`
   varying vec3 p;
   uniform float time;
   void main(){
     float h=clamp(p.y*.00067+.31,.0,1.);
     float u=(p.x-.39*p.y)*.017;
     float ray=.36+.42*sin(u+.96*sin(u*.58+time*.73))+.21*cos(3.92*u+time*.24)+.12*sin(4.72*u+2.31);
     float wave=sin(p.x*.032+cos(p.y*.054+time*.8))+cos(p.y*.041-time*.57+sin(p.x*.037+time*.2));
     vec3 sea=mix(vec3(.0005,.003,.02),vec3(.002,.09,.21),h*h);
     sea+=vec3(.01,.089,.146)*pow(max(ray,0.),2.)*(.16+h);
     sea+=vec3(.0,.056,.085)*exp(-41.*wave*wave)*ray;
     gl_FragColor=vec4(sea,.98-.36*h);
     #include <colorspace_fragment>
   }`
 }))
 pane.position.z=-519;pane.renderOrder=-5
 world.add(pane)
}
// The aquarium side has a second surface between the brass mullions.
// This surface catches the bright upper panes at a grazing angle, leaving
// the animals visible in the deeper water below.
function glazing(ctx,kit){
 const {world,time,surge,eye}=kit
 const {l,k}=ctx
 const width=l.narrow?l.w/k:364
 const geometry=new T.PlaneGeometry(1,1,15,21)
 const pos=geometry.attributes.position
 const y=l.narrow?-(l.h*.5/k-307):-58,x=l.narrow?0:745
 for(let i=0;i<pos.count;i++){
   const u=pos.getX(i),v=pos.getY(i)
   const p=eye(x+u*width,y-v*(l.narrow?687:893),192-159*u*u+36*cos(v*4))
   pos.setXYZ(i,...p)
 }
 const m=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{time,surge},
   vertexShader:`
   varying vec2 g;
   void main(){
     g=uv;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
   fragmentShader:`
   uniform float time,surge;
   varying vec2 g;
   void main(){
     float x=g.x+.049*sin(g.y*5.1+time*.4)-g.y*.47;
     float p=sin(x*38.+.52*sin(19.*x+time*.38));
     float rays=.24+.37*p+.25*sin(x*89.+sin(x*47.)+time*.64)+.26*sin(x*43.-time*.6)+.09*sin(251.*x);
     float reflection=exp2(-1300.*pow(abs(x-.422-.03*cos(time*.4)),2.));
     float mask=smoothstep(.042,.22,g.x)*smoothstep(0.,.2,1.-g.x)*sin(g.y*3.141593);
     gl_FragColor=vec4(.34,.84,1.,(.021+max(0.,rays)*(.15+.17*surge)+reflection*.098)*mask);
     #include <colorspace_fragment>
   }`
 })
 world.add(new T.Mesh(geometry,m))
}
export function aquarium(ctx,kit){
 const {batch,eye,world}=kit,{rnd,l,k}=ctx
 window(ctx,kit)
 glazing(ctx,kit)
 const weed=batch(world,'Ribbon kelp',2)
 const w=l.narrow?l.w*.5/k:825,h=l.h*.5/k
 for(let j=0;j<39;j++){
   const side=j%2?-1:1
   const x=side*(w+62-rnd()*206),y=j%3?h*.82+rnd()*101:-h+151+rnd()*49
   const origin=eye(x,y,-411-rnd()*50),height=111+rnd()*490,span=4+rnd()*12,p=rnd()*tau
   const pos=(t,s)=>add(origin,[height*.075*sin(p+t*tau)+sin(p+t*17)*7+s*span*sin(t*Math.PI)*cos(12*t+p),t*height,t*97+cos(p+t*9)*14+s*span*sin(t*Math.PI)*sin(12*t+p)])
   weed.patch(2,19,(u,v)=>pos(v,2*u-1),(u,v)=>tone(j%2?0x073034:0x00364e,0x5e956d,v*.66+u*.2),.18)
   weed.tube(samples(19,t=>pos(t,0)),t=>1.4*(1-t),0x2d9379,.28,4)
 }
 weed.make()
 const shoals=[]
 for(let j=0;j<6;j++){
   const side=j%2===0?1:-1
   const o=group(world,eye(side*(591+rnd()*99),(l.narrow?[261,-656,-408,47,-536,244]:[95,-366,-317,-404,-75,260])[j],-278-j*8))
   const fish=batch(o,'Lanternfish')
   for(let i=0;i<10;i++){
     const origin=[rnd()*301-120,rnd()*162-81,rnd()*34],scale=.58+rnd()*.91
     const p=(x,y,z)=>add(origin,[scale*x,scale*y,scale*z])
     fish.orb(origin,[14*scale,4*scale,4*scale],(u,v)=>tone(0x075367,j%2?pale:0x60d9ff,v),.37,7,4)
     for(const sign of [-1,1]){
       fish.patch(3,2,(u,v)=>p(10+(7+3*u*u)*v,(1+2*v+3*v*v)*sign*u,.8*sin(v*Math.PI)),(u,v)=>tone(0x18909a,0xdbaa68,v),.18)
     }
     fish.face(p(-5,3,1),p(4,3,0),p(8,7,0),0xbd9654,.21)
     fish.gem(p(-8,0,3),1.4,1.4,1.4,cyan,-.12,4)
   }
   fish.make()
   shoals.push([o,o.position.clone(),side])
 }
 const plankton=dust(world,790,()=>[[rnd()*2400-1200,rnd()*2398-920,-458+rnd()*110],1+rnd()*7,0x8dffff,rnd(),.16+rnd()*.31])
 const foam=dust(world,286, i=>[eye((i%2?-1:1)*(w-119+rnd()*316-148),h*(rnd()*2.5-1),-449+rnd()*49),rnd()*9+3,cyan,rnd(),.33+rnd()*.31],1)
 return (t,a,b,e)=>{
   const burst=max(pulse(a,2.3),pulse(b,2),e.name==='strike'?pulse(e.age,.63)*.41:0)
   shoals.forEach(([o,p,side],j)=>{
     const x=t*.41+j
     o.position.copy(p)
     o.position.x+=79*sin(x)+burst*side*89
     o.position.y+=47*cos(x*1.38)
     o.rotation.z=.51*sin(x+.26)+.19*j
   })
   plankton(t,.83+burst*.43)
   foam(t,.48)
 }
}
