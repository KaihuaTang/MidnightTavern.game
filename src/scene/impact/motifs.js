import * as T from 'three'
import {ceilingLight} from './optics.js'

const tau=2*Math.PI

// Each row describes x, half-width, arch height, section thickness and
// lateral offset. Short ridges and the alternating facets stay legible even
// on a small piece and produce sharp highlights as it tumbles.
function folded(rows){
 const positions=[]
 const rings=rows.map(([x,w,r,h,y=0])=>[
   [x,y+w,0],[x,y+w*.62,r*.76],[x,y,r],[x,y-w*.62,r*.76],
   [x,y-w,0],[x,y-w*.62,-h*.82],[x,y,-h],[x,y+w*.62,-h*.82]
 ])
 for(let j=0;j<rings.length;j++){
   const a=rings[j],b=rings[j+1]
   for(let i=0;i<8;i++){
     const k=(i+1)%8
     if(b)positions.push(...a[i],...a[k],...b[i],...b[i],...a[k],...b[k])
     if(i===0||i===7)continue
     if(j===0)positions.push(...a[k],...a[i],...a[0])
     if(!b)positions.push(...a[i],...a[k],...a[0])
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.computeVertexNormals()
 return g
}
function stamp(points,depth=.23,bevel=.06,hole=0){
 const s=new T.Shape()
 points.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x,y))
 s.closePath()
 if(hole){
   const bore=new T.Path()
   bore.absarc(0,0,hole,0,tau,true)
   s.holes.push(bore)
 }
 const g=new T.ExtrudeGeometry(s,{depth,steps:1,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:5})
 return g.translate(0,0,-depth*.5)
}
const radial=(n,size)=>Array.from({length:n},(_,i)=>[Math.cos(tau*i/n)*size(i),Math.sin(tau*i/n)*size(i)])
export function motif(kind){
 switch(kind){
   case 0:return folded([[-.86,.24,.12,.18,.4],[-.53,.39,.34,.23,.15],[.23,.28,.26,.18,-.19],[.86,.12,.16,.09,-.26],[1.37,.012,.01,.01,-.18]])
   case 1:return stamp(radial(28,i=>i%4<2?1:.73),.24,.045,.34)
   case 2:return folded([[-1.09,.32,.17,.21],[-.8,.46,.41,.29],[-.58,.18,.22,.13],[.52,.17,.19,.11],[.82,.46,.37,.21],[1.08,.33,.21,.15]])
   case 3:return folded([[-1.02,.29,.12,.16],[-.82,.62,.31,.14],[-.21,.63,.43,.21],[.57,.36,.28,.14],[1.21,.012,.04,.03]])
   case 4:return folded([[-1.16,.04,.08,.07],[-.75,.32,.21,.04,.07],[-.23,.55,.26,.05],[.42,.43,.22,.04,-.07],[1.28,.01,.15,.01,.12]])
   case 5:return folded([[-1.42,.03,.03,.03,.31],[-.38,.24,.46,.2,-.18],[.48,.54,.34,.33,-.15],[.76,.32,.21,.14,.17],[.91,.1,.19,.15,.38]])
   case 6:return folded([[-1.34,.03,.04,.04,.09],[-.74,.42,.45,.44],[.79,.47,.43,.38],[1.35,.03,.04,.04,-.12]])
   case 7:return new T.IcosahedronGeometry(.75,1).scale(1.36,1,1)
   case 8:return stamp([[-.91,-.63],[.99,-.63],[.53,.59],[-1.22,.59]],.12,.035)
   case 9:return stamp(radial(14,()=>.91),.21,.085)
   case 10:return folded([[-1.22,.062,.03,.03],[-.46,.45,.32,.08,.16],[.42,.61,.57,.16,.24],[.93,.44,.31,.09,.16],[1.06,.13,.16,.05]])
   case 11:return stamp([[-1.12,.46],[-.24,.63],[-.12,.93],[.32,.93],[.32,.42],[1.14,-.4],[.16,-.3],[.04,-.93],[-.62,-.93],[-.44,-.06]])
   case 12:return stamp([[-.95,-.51],[-.95,-.14],[-.8,0],[-.95,.13],[-.95,.51],[.95,.51],[.95,.13],[.8,0],[.95,-.14],[.95,-.51]],.08,.025)
 }
}

const vertexShader=`
 varying vec3 sampleAt,base,n,eye,world;
 void main(){
   vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);
   mat3 turn=mat3(instanceMatrix);
   vec3 norm=normal/vec3(dot(turn[0],turn[0]),dot(turn[1],turn[1]),dot(turn[2],turn[2]));
   n=normalize(normalMatrix*turn*norm);
   eye=-p.xyz;
   world=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
   base=instanceColor;
   sampleAt=position;
   gl_Position=projectionMatrix*p;
 }
`
const fragmentShader=`
 varying vec3 sampleAt,base,n,eye,world;
 uniform int kind;
 ${ceilingLight}
 void main(){
    vec3 e=normalize(eye),v=normalize(n),r=reflect(-e,v);
    vec3 lamp=glints(world,r*mat3(viewMatrix));
    float key=clamp(.5+.5*dot(v,vec3(-.46,.51,.72)),0.,1.);
    float edge=pow(1.-clamp(dot(v,e),0.,1.),2.);
    float bar=pow(max(0.,cos(7.4*r.x-2.3*r.y)),14.);
    vec3 color=base*(.12+key*key*.85+.15*edge);
    vec3 glaze=vec3(.94,1.,1.04)*(.075+.34*edge);
    float alpha=1.;
    vec2 p=sampleAt.xy;
    float ridge=1.-smoothstep(.02,.09,abs(p.y));
    if(kind==1){
      color*=.55+.69*step(.53,length(p));
      glaze*=1.45;
    }else if(kind==2){
      color+=base*.29+vec3(.05,.29,.15)*edge;
    }else if(kind==3||kind==5){
      float ember=smoothstep(.43,.49,abs(p.y)+p.x*.36);
      color=color*.65+mix(vec3(.83,.08,.003),vec3(1.,.71,.015),ember)*(.42+edge+ridge*.53);
      if(kind==5)color*=vec3(.86,.36,1.64);
    }else if(kind==4){
      color+=vec3(.57,.85,.23)*ridge;
    }else if(kind==7){
      float spark=pow(max(0.,dot(r,normalize(vec3(-.61,.55,.51)))),21.);
      float band=pow(max(0.,cos(r.y*4.-r.x)),5.);
      color=mix(vec3(.002,.065,.12),base*.82,edge+.22*band);
      color+=spark*1.9+vec3(.026,.36,.52)*band;
      alpha=clamp(.51+spark+edge+band*.16,.0,.96);
      glaze*=1.26;
    }else if(kind==6||kind==10){
      vec3 iridescent=.5+.5*cos(vec3(.3,2.3,4.5)+v.z*9.+p.x*3.);
      float bands=pow(max(0.,sin(17.*p.x+2.5*abs(p.y))),7.);
      color+=iridescent*(kind==10?.43:.16)+edge*vec3(.14,.49,.75);
      if(kind==10){
         color*=vec3(.51,.27,.83)*(.51+bands*.56);
         color+=iridescent*vec3(.52,.95,.61)*bands;
      }
      glaze*=1.75;
    }else if(kind==8){
      color*=.35+.67*step(.2,abs(p.y));
    }else if(kind==9){
      float line=abs(length(p)-.72);
      float mark=abs(p.x)+abs(p.y);
      color*=vec3(1.24,.69,.22)*(1.-.67*step(.065,line)*step(.39,mark));
      glaze*=vec3(1.7,1.5,.83);
    }else if(kind==12){
      color*=.49+.57*step(.10,abs(p.x-.41));
    }
    color+=glaze*(.23+bar*.79)+lamp*(.16+.72*edge);
    color=1.-exp(-color*1.38);
    gl_FragColor=vec4(color,alpha);
    #include <colorspace_fragment>
 }`
export function motifFinish(kind,ceiling){
 return new T.ShaderMaterial({
   uniforms:{...ceiling.uniforms,kind:{value:kind}},vertexShader,fragmentShader,transparent:kind===7,depthWrite:kind!==7
 })
}
