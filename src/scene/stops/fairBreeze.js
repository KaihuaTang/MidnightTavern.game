import * as T from 'three'
import {group,V,cos,sin,abs,PI,tau,mix,ease,sat,lamp,paint} from './fairForge.js'
import {flower} from './fairMask.js'

// Painted petals and stamens cut into a gently cupped blossom. Every branch
// gets its own twists and pruning, with a suspended bud at each fork.
function blossoms(rnd){
 return paint(256,256,c=>{
    flower(c,128,128,114,0,'#ffc1ac','#fff6bb','#681223')
    for(let j=0;j<32;j++){
       const a=j*2.398,r=16+25*rnd()
       c.beginPath();c.moveTo(128,128);c.lineTo(128+r*cos(a),128+r*sin(a))
       c.lineWidth=1.8;c.strokeStyle='#a82426';c.stroke()
       c.fillStyle=j%2?'#ffe68b':'#981222'
       c.beginPath();c.arc(128+r*cos(a),128+r*sin(a),3.2,0,tau);c.fill()
    }
    c.save()
    c.globalCompositeOperation='source-atop'
    for(let j=0;j<780;j++){
      c.fillStyle=rnd()>.65?'#f66f534d':'#fffae981'
      c.fillRect(rnd()*256,rnd()*256,2*rnd(),2*rnd())
    }
    c.restore()
 })
}
function tree(ctx,{top,foot}){
 const {base,batch,at,p,rnd,l}=ctx
 const twigs=batch(),flowers=batch(base,blossoms(rnd))
 function fork(origin,angle,length,width,n){
    const pts=[origin]
    for(let i=1;i<=5;i++){
       const a=angle+sin(i*.89)*.35
       const v=V(cos(a),sin(a),.24*rnd()).multiplyScalar(length/5)
       pts.push(pts[i-1].clone().add(v))
    }
    twigs.path(pts,u=>width*(1-u*.57),0x281019,6)
    if(n>1)twigs.path(pts.map(v=>v.clone().add(V(0,width*.53,width*.69))),u=>width*.18*(1-u*.54),0x793121,4)
    if(n===0){
       twigs.ball(pts[5],width*1.74,0xde5d4e,5,3)
       return
    }
    for(let j=0;j<3;j++)fork(pts[2+j],angle+(j%2===0?1:-1)*(.46+rnd()*.82),length*(.41+.29*rnd()),width*.53,n-1)
    if(n<=2){
      const count=n===1?9:5
      for(let i=0;i<count;i++){
        const v=pts[1+Math.floor(rnd()*5)].clone().add(V(rnd()*35-18,rnd()*35-18,15*rnd()))
        flowers.enter(v,[p.angle+rnd()-.5,rnd()-.5,rnd()*6],6+13*rnd())
        flowers.skin(3,3,(u,v)=>[u*2-1,2*v-1,.4*((u-.5)**2+(v-.5)**2)],lamp([0xffdfcb,0xffabcd,0xfffdfa,0xf77a71][i%4],.58))
        flowers.leave()
      }
    }
 }
 const arr=l.narrow?
   [[-530,top-217,137,.49,245,12],[-512,foot+113,-41,-.36,199,11],[499,foot+339,-89,3.5,207,10]]:
   [[-880,-270,131,.11,226,11],[-870,222,163,-.32,200,15],[880,302,153,3.59,244,12],[772,-479,153,3.85,119,7]]
 for(const [x,y,z,a,d,r] of arr)fork(at(x,y,z),a,d,r,3)
 twigs.mesh();flowers.mesh()
}

function ripple(ctx,{foot}){
 const {base,at,batch,rnd,l}=ctx
 const p=at(0,foot+188,l.narrow?-167:-410)
 const b=batch()
 const tick={value:0}
 const stream=new T.Mesh(new T.PlaneGeometry(2380,1490),new T.ShaderMaterial({
  uniforms:{tick,grain:{value:ctx.tex(1)}},transparent:true,depthWrite:false,
  vertexShader:`varying vec2 xy;
  void main(){xy=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 xy;uniform float tick;uniform sampler2D grain;
  void main(){
    vec2 moving=vec2(xy.x+tick*9.,xy.y+tick*18.);
    float rough=texture2D(grain,moving*vec2(.006,.018)).r;
    float chop=texture2D(grain,moving*vec2(.002,.0064)).g;
    vec2 q=xy*vec2(.12,.29)+vec2(.39*rough,8.*chop+2.1*rough);
    float a=tick*2.;
    float r=sin(q.y+sin(q.x*1.43+a*.38)+a)+.59*cos(q.y*.87-q.x*.61+a*.6);
    float stroke=sin(2.8*q.y+a*1.5+r*1.76+sin(q.x*1.77-a*.3));
    float glint=smoothstep(.6,1.,stroke)*smoothstep(.27,1.48,r);
    float lamp=pow(.5+.5*sin(q.x*.17+r*.42+rough*2.),14.);
    vec3 c=mix(vec3(.005,.011,.029),vec3(.005,.052,.057),.54+r*.31);
    c+=vec3(.055,.34,.29)*glint;
    c+=vec3(1.,.265,.043)*lamp*(.062+glint);
    c*=.44+rough*1.39+chop*.67;
    float fog=(1.-smoothstep(129.,318.,xy.y))*smoothstep(-740.,-496.,xy.y);
    gl_FragColor=vec4(c,fog);
    #include <colorspace_fragment>
  }`,side:T.DoubleSide
 }))
 stream.position.copy(p);base.add(stream)
 for(let i=0;i<59;i++){
   const x=rnd()*1490-745
   const r=rnd()*33+16
   b.ball([x,p.y+(rnd()-.57)*525,p.z-9],[r*1.43,r,r*.63],i%2?0x19212c:0x132736,7,4)
 }
 b.mesh()
 return t=>tick.value=t
}

function petals(ctx,fox){
 const {base,batch,at,rnd,l,glow}=ctx
 const b=batch()
 b.skin(4,5,(u,v)=>[(2*u-1)*sin(v*PI)**.62*4,v*13-6,.76*(2*u-1)**2+2.7*v*v],(u,v)=>lamp(v<.31?0xe76d71:0xffb7ad,.46))
 const count=96,flying=b.mesh(count),sample=group(base)
 const seeds=Array.from({length:count},()=>[rnd(),rnd(),rnd(),rnd(),rnd()])
 return (t,a)=>{
    const {narrow,h,k}=l
    const w=narrow?450:805,H=(h/2)/k
    for(let i=0;i<count;i++){
       const [x,y,z,wave,size]=seeds[i]
       if(i<62){
         const v=(y+t*(.09+.056*z))%1
         const x0=(2*x-1)*(w+40)
         const px=x0
         sample.position.copy(at(px+sin(t*1.06+wave*21)*47,(2*v-1)*(H+64),34+128*z+24*sin(3*v)))
         const active=narrow||abs(px)>524||abs(2*v-1)>.62
         sample.scale.setScalar((active?.55:.16)+size*(active?.82:.36))
       }else{
         const u=sat((a-z*.29)/1.56),r=ease(u)*(76+x*156)
         sample.position.copy(fox.shrine.position).divideScalar(k)
         sample.position.add(V(cos(wave*tau+u)*r,sin(wave*tau+u)*r,81+y*79))
         sample.scale.setScalar(.0001+sin(u*PI)*(size+1.12))
       }
       sample.rotation.set(t*(1.35+x)+y*17,t*1.7+z*31,t*(1.3+y)+wave*6)
       sample.updateMatrix();flying.setMatrixAt(i,sample.matrix)
    }
    flying.instanceMatrix.needsUpdate=true
 }
}

// Narrow ribbons of jade flame curl past one another on three different
// radii. Their white core is a smaller, hotter volume inside each shell.
function foxfire(ctx,fox){
 const {batch,glow,base,l,at,relay}=ctx
 const wisps=[]
 for(let j=0;j<6;j++){
   const circling=j<3
   const pos=circling?V():at(l.narrow?[-237,0,191][j-3]:[-469,268,487][j-3],l.narrow?414:375,52)
   const body=group(circling?fox.shrine:base,...pos.toArray())
   const b=batch(body)
   for(const [scale,color,z] of [[1,0x009c91,0],[.77,0x28fff1,4],[.51,0xfffcbd,7]]){
      b.skin(9,19,(u,v)=>{
         const r=12*sin(v*PI)**.66*(1.12-v)*scale
         const bend=sin(v*8.8)*v*14
         return [r*cos(tau*u)+bend,scale*v*52,r*sin(tau*u)+z]
      },lamp(color,1.24),true)
   }
   b.mesh()
   const mist=glow(body,0,15,-2,104,112,0x22ffc2,.65)
   if(j<2)relay(body,9,31,12,0x19ffe1,3)
   wisps.push({body,mist,pos,circling})
 }
 return (t,power)=>{
   for(const [i,{body,mist,pos,circling}] of wisps.entries()){
     const a=t*1.16+i*tau/3+power*3.4
     if(circling){
       body.position.set(cos(a)*(86+power*16),-97-25*sin(a)+9*cos(t*2.84+i)+power*23,sin(a)*64)
     }else body.position.y=pos.y+13*sin(a)
     body.rotation.set(circling?0:.31,.54*sin(t*4+i),.27*sin(t*2+i))
     body.scale.setScalar((circling?.53:.8)+.12*sin(t*4.03+i)+power*.61)
     mist.material.opacity=.69+.14*sin(t*3.71+i)
   }
 }
}
export function breeze(ctx,layout,fox){
 tree(ctx,layout)
 const wind=petals(ctx,fox),fire=foxfire(ctx,fox),water=ripple(ctx,layout)
 return (t,a,power)=>{wind(t,a);fire(t,power);water(t)}
}
