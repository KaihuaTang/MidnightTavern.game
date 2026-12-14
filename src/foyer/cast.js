// Occlusion from the eight moving arms. One low-resolution depth atlas is
// shared by the moving portrait, face, counter and six printed card faces.
// A second, reflected copy of just the spines supplies the curved silhouette
// to the existing analytic counter reflections, including off-screen bends.
import * as T from 'three'
import {castAllowed} from '../scene/rays.js'
import {smooth} from './actors.js'
const size=896
const lightV=`
uniform mat4 houseLight;
varying vec3 underLamp;
`
const lightF=`
uniform sampler2D shutters;
uniform float castArms;
varying vec3 underLamp;
float shadowSample(vec2 p,float z){
 float d=texture2D(shutters,p).r;
 return smoothstep(.0013,.0042,z-d);
}
float stationShadow(){
 if(castArms<=.0)return .0;
 vec3 q=underLamp;
 if(q.x<.0||q.y<.0||q.x>1.||q.y>1.||q.z<=.0||q.z>1.)return .0;
 // Feather with distance to the blocker. Self-shadowing is kept shallow
 // near the rounded suction cups, with a broader spread on the coat.
 float reach=texture2D(shutters,q.xy).r;
 float s=.0015+.009*smoothstep(.0,.072,q.z-reach);
 float f=shadowSample(q.xy,q.z)*2.;
 f+=shadowSample(q.xy+vec2(.84,.19)*s,q.z);
 f+=shadowSample(q.xy+vec2(.23,-.76)*s,q.z);
 f+=shadowSample(q.xy+vec2(-.85,-.16)*s,q.z);
 f+=shadowSample(q.xy+vec2(-.16,.89)*s,q.z);
 f+=shadowSample(q.xy+vec2(.35,.49)*s,q.z);
 f+=shadowSample(q.xy+vec2(-.38,-.47)*s,q.z);
 return castArms*f*.125;
}
`
export const benchReceive=lightF+`
uniform sampler2D bends;
varying vec4 specularScreen;
`
export const benchProject=lightV+'varying vec4 specularScreen;\n'
export const floorProject=`
 specularScreen=gl_Position;
 underLamp=(houseLight*p).xyz*.5+.5;
`
export const floorShine=`
 if(castArms>.0){
    vec2 uv=specularScreen.xy/specularScreen.w*.5+.5;
    vec4 arm=textureLod(bends,uv+vec2(.009*(n-.5),.006*(grit-.5)),1.17+1.8*(1.-fre)+.52*grit);
    col*=1.-.65*arm.a*castArms;
    col+=arm.rgb*castArms*(.16+.43*fre)*(.36+.62*shine);
    col*=1.-.78*stationShadow();
 }
`
export function dressSkin(mat,kit){
 Object.assign(mat.uniforms,kit)
 mat.vertexShader=lightV+mat.vertexShader.replace('normalW=normal;','normalW=normal;underLamp=(houseLight*vec4(position,1.)).xyz*.5+.5;')
 mat.fragmentShader=lightF+mat.fragmentShader.replace('gl_FragColor=vec4(col,1.);',
    'col*=vec3(1.)-vec3(.48,.56,.63)*stationShadow();gl_FragColor=vec4(col,1.);')
}
export class ConcourseLight{
 constructor(arms,bench){
   // Keep the two auxiliary draws separate. Neither target can sample itself.
   this.curtain=new T.WebGLRenderTarget(size,size,{
      minFilter:T.NearestFilter,magFilter:T.NearestFilter,
      depthTexture:new T.DepthTexture(size,size,T.UnsignedIntType)
   })
   this.mirror=new T.WebGLRenderTarget(672,378,{
      minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true
   })
   const room=this.room=new T.OrthographicCamera(-693,693,595,-595,5,2650)
   room.position.set(-209,661,1720);room.lookAt(231,18,423)
   room.updateMatrixWorld(true)
   const kit=this.kit={
       houseLight:{value:room.projectionMatrix.clone().multiply(room.matrixWorldInverse)},
       shutters:{value:this.curtain.depthTexture},castArms:{value:0}
   }
   Object.assign(bench.u,kit,{bends:{value:this.mirror.texture}})
   const shell=arms.body.shell
   const stub=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
   this.block=new T.Mesh(shell.geometry,stub)
   this.block.frustumCulled=false
   const shader=shell.material
   const mirage=new T.ShaderMaterial({
      side:T.DoubleSide,uniforms:{...shader.uniforms},
      vertexShader:shader.vertexShader.replace('vec4(world,1.);','vec4(world.x,-474.-world.y,world.z,1.);'),
      fragmentShader:shader.fragmentShader
   })
   this.image=new T.Mesh(shell.geometry,mirage)
   this.image.frustumCulled=false
   dressSkin(shader,kit)
   this.hosts=new WeakSet()
   this.pupil=arms.node
 }
 receive(m){
    if(this.hosts.has(m))return
    const before=m.onBeforeCompile,tag=m.customProgramCacheKey()
    m.onBeforeCompile=(s,r)=>{
       before(s,r)
       Object.assign(s.uniforms,this.kit)
       s.vertexShader=lightV+s.vertexShader.replace('#include <project_vertex>',`
         #include <project_vertex>
         underLamp=(houseLight*modelMatrix*vec4(transformed,1.)).xyz*.5+.5;
       `)
       s.fragmentShader=lightF+s.fragmentShader.replace('#include <opaque_fragment>',`
        outgoingLight*=vec3(1.)-stationShadow()*vec3(.61,.72,.78);
        #include <opaque_fragment>
       `)
    }
    m.customProgramCacheKey=()=>tag+'-station-shadow'
    this.hosts.add(m)
 }
 paint(gpu,cam,q,rays){
   const level=this.kit.castArms
   level.value=castAllowed&&rays&&this.pupil.visible?smooth(q.rift,.365,.527):0
   if(!level.value)return
   const target=gpu.getRenderTarget()
   const a=cam.view?.enabled?cam.view.width/cam.view.height:cam.aspect
   const height=Math.round(672/Math.max(.62,a))
   if(this.mirror.height!==height)this.mirror.setSize(672,height)
   try{
      gpu.setRenderTarget(this.curtain);gpu.render(this.block,this.room)
      gpu.setRenderTarget(this.mirror);gpu.render(this.image,cam)
   }finally{gpu.setRenderTarget(target)}
 }
 dispose(){
    this.block.material.dispose();this.image.material.dispose()
    this.curtain.dispose();this.mirror.dispose()
 }
}

