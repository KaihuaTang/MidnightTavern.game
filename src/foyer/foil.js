// A lenticular strip on the three sample cards. It uses the same world
// normals and varnish as the printed playing pieces, plus a travelling
// micro-engraving that is readable while tilting or turning a specimen.
import * as T from 'three'
const pass=`
uniform vec4 printPass;
vec3 prism(vec3 color,vec2 uv){
 vec2 size=vec2(300.,424.);
 vec2 p=(uv-.5)*size;
 float spread=uv.x*.715+uv.y*.285;
 float d=spread-printPass.x;
 float ribbon=exp(-55.*d*d);
 float fine=pow(max(0.,1.-abs(d-.006)*51.),4.);
 float ruling=.14+.86*pow(max(0.,sin(p.y*2.6-1.6*p.x)),4.);
 float focus=printPass.y;
 vec3 wave=.51+.49*cos(vec3(.23,2.11,4.4)+d*17.+p.x*.012+p.y*.009);
 float edge=min(150.-abs(p.x),212.-abs(p.y));
 float trim=1.-smoothstep(5.,19.,edge);
 float halo=pow(max(0.,1.-abs(edge-8.)*.23),2.);
 vec3 gold=vec3(.88,.52,.18);
 vec3 silver=vec3(.37,.89,.99);
 vec3 core=mix(silver,gold,smoothstep(.09,.89,uv.y));
 color+=focus*ribbon*(.082+.115*ruling+.55*trim)*(.24+wave)*core;
 color+=focus*(fine*(.23+.73*trim)+halo*.12)*core;
 color+=focus*wave*trim*.1;
 // The captured sleeve casts curved contact shadows on the ticket.
 // These stay in print space as the whole card tilts when pulled.
 float coil=printPass.z;
 float high=abs(uv.y-.267-(.5-uv.x)*.105);
 float low=abs(uv.y-.727+.051*(uv.x-.5));
 float caught=(exp(-88.*high*high)+.66*exp(-148.*low*low)*smoothstep(.34,.77,uv.x));
 color*=1.-coil*.53*caught;
 color+=vec3(.06,.0009,.002)*coil*caught;
 color+=printPass.w*trim*vec3(.03,.43,.8);
 return color;
}
`
export function foilOn(material){
 if(material.userData.sweep)return material.userData.sweep
 const sweep=material.userData.sweep={value:new T.Vector4()}
 const coat=material.onBeforeCompile
 material.onBeforeCompile=(s,r)=>{
    coat(s,r)
    s.uniforms.printPass=sweep
    s.fragmentShader=pass+s.fragmentShader.replace('varnish(diffuseColor.rgb,vMapUv);',
       'prism(varnish(diffuseColor.rgb,vMapUv),vMapUv);')
 }
 material.customProgramCacheKey=()=> 'station-sample-coat-3'
 return sweep
}
export function sweep2D(c,s){
 const x=418*s.beam-76
 const g=c.createLinearGradient(x-94,146,x+83,213)
 for(const [z,color] of [[0,'#eef9ff00'],[.17,'#7cffff2a'],[.34,'#86b5ff39'],[.495,'#fffde986'],[.53,'#fffac241'],[.75,'#ff6a5a14'],[1,'#ffe18500']])g.addColorStop(z,color)
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=s.gloss
 c.fillStyle=g;c.fillRect(0,0,300,424);c.restore()
}

