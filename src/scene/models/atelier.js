import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export const PI = Math.PI, TAU = 2*PI, {cos,sin} = Math
export const V = (x=0,y=0,z=0) => new T.Vector3(x,y,z)
export const group = (parent,x=0,y=0,z=0,rx=0,ry=0,rz=0) => {
  const g = new T.Group()
  g.position.set(x,y,z)
  g.rotation.set(rx,ry,rz)
  parent.add(g)
  return g
}
// Reflectivity, metallicity and emission in scene-linear space.
export const lacquer = c => [c,.63,0,0]
export const gilt = c => [c,.92,1,0]
export const lit = (c,k=.95) => [c,.38,.1,k]
export const matte = c => [c,.2,0,0]
export const gold=gilt(0xf9b54d), brass=gilt(0xb56426), pale=gilt(0xffe39d),
  ink=lacquer(0x171527), jet=matte(0x070915), ivory=lacquer(0xfff2d9),
  gleam=lit(0xfff6d8,1.65), ruby=lacquer(0xc41724), amber=lit(0xffa017)

// Miniature studio reflections. The key and rim stay on opposing sides as
// the camera drifts. This works even without an environment texture.
function enamel(){
  return new T.ShaderMaterial({
    uniforms:{pulse:{value:0}},
    vertexShader:`
      attribute vec3 tint;
      attribute vec3 finish;
      varying vec3 N,E,C,F;
      void main(){
        C=tint; F=finish;
        N=normalMatrix*normal;
        vec4 p=modelViewMatrix*vec4(position,1.);
        E=-p.xyz;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 N,E,C,F;
      uniform float pulse;
      void main(){
        vec3 n=normalize(N), e=normalize(E);
        if(!gl_FrontFacing)n=-n;
        vec3 r=reflect(-e,n);
        vec3 key=normalize(vec3(-.59,.69,.57));
        vec3 rim=normalize(vec3(.81,.34,-.42));
        float d=max(dot(n,key),0.);
        float b=max(dot(n,rim),0.);
        float edge=pow(1.-clamp(dot(n,e),0.,1.),3.);
        float m=F.y;
        vec3 light=vec3(.35,.33,.44)+vec3(1.07,.97,.88)*d+vec3(.28,.58,1.05)*b;
        float sky=smoothstep(-.26,.45,r.y);
        float bar=1.-smoothstep(.04,.18,abs(r.y+.48+.28*r.x));
        float left=pow(max(dot(r,key),0.),9.);
        float right=pow(max(dot(r,rim),0.),13.);
        float spot=pow(max(dot(r,key),0.),128.);
        vec3 spec=vec3(.89,.93,1.)*(.11*sky+.84*left+3.0*spot)
                +vec3(.45,.78,1.)*(1.8*right+.18*b+.15*edge)
                +vec3(1.,.5,.24)*(.25*bar+.16*edge);
        vec3 col=C*(light*(1.-.66*m)+F.z*(1.+pulse*2.))
          +F.x*mix(.24*spec,C*(spec*2.6+sky*.75+bar*.76+.14)+.24*spot,m)
          +edge*vec3(.12,.19,.26)*F.x
          +pulse*(.15*edge+.05)*vec3(1.,.58,.2);
        // Preserve lacquer color and the shape of the highlights in daylight.
        float peak=max(col.r,max(col.g,col.b));
        float sheen=max(0.,peak-.56);
        col*=peak>.56?(.56+sheen/(1.+sheen*1.72))/peak:1.;
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    side:T.DoubleSide
  })
}

// Parts are authored as geometry, then baked into a single draw per joint.
export function workshop(){
  const root=new T.Group(), material=enamel(), batches=new Map(), joints=[]
  function put(g,s,f,x=0,y=0,z=0,a=0,b=0,c=0){
    if(s.index){const src=s; s=src.toNonIndexed();src.dispose()}
    for(const k in s.attributes)if(k!=='normal' && k!=='position')s.deleteAttribute(k)
    const n=s.attributes.position.count, tint=new Float32Array(n*3), props=new Float32Array(n*3)
    const base=new T.Color(f[0]), q=s.attributes.position
    for(let i=0;i<n;i++){
      const col=f[4]?f[4](q.getX(i),q.getY(i),q.getZ(i),base):base
      col.toArray(tint,3*i)
      props[3*i]=f[1];props[3*i+1]=f[2];props[3*i+2]=f[3]
    }
    s.setAttribute('tint',new T.BufferAttribute(tint,3))
    s.setAttribute('finish',new T.BufferAttribute(props,3))
    s.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(a,b,c)).setPosition(x,y,z))
    if(!batches.has(g))batches.set(g,[])
    batches.get(g).push(s)
  }
  const ball=(g,f,x,y,z,w,h=w,d=w,a=0,b=0,c=0,n=16)=>
    put(g,new T.SphereGeometry(1,n,Math.ceil(n*.65)).scale(w,h,d),f,x,y,z,a,b,c)
  const box=(g,f,x,y,z,w,h,d,r=0,a=0,b=0,c=0)=>
    put(g,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),f,x,y,z,a,b,c)
  const ring=(g,f,x,y,z,R,r,a=0,b=0,c=0,angle=TAU,n=40,k=8)=>
    put(g,new T.TorusGeometry(R,r,k,n,angle),f,x,y,z,a,b,c)
  const disk=(g,f,x,y,z,R,h,r=R,n=40,a=0,b=0,c=0)=>
    put(g,new T.CylinderGeometry(r,R,h,n).rotateX(PI/2),f,x,y,z,a,b,c)
  // A section is [x,y,z, width radius, depth radius]. Parallel transport
  // keeps a flat ribbon from twisting as the path crosses an inflection.
  function sweep(g,f,sections,n=12,steps=3,axis=[0,0,1],flat=false){
    const xyz=sections.map(p=>V(...p.slice(0,3)))
    const curve=new T.CatmullRomCurve3(xyz,false,'catmullrom',.42)
    const radii=new T.CatmullRomCurve3(sections.map(p=>V(p[3],p[4]??p[3])),false,'catmullrom',.42)
    const path=[], indices=[], k=steps*(sections.length-1)
    let up=V(...axis)
    for(let j=0;j<=k;j++){
      const t=j/k, p=curve.getPoint(t), v=curve.getTangent(t), r=radii.getPoint(t)
      let u=v.clone().cross(up)
      if(u.lengthSq()<.00001)u=v.clone().cross(Math.abs(v.y)<.9?V(0,1,0):V(1))
      u.normalize()
      up=u.clone().cross(v)
      for(let i=0;i<n;i++){
        const a=i*TAU/n, q=p.clone().addScaledVector(u,cos(a)*Math.max(.005,r.x)).addScaledVector(up,sin(a)*Math.max(.005,r.y))
        path.push(q.x,q.y,q.z)
        const l=j*n+i, h=j*n+(i+1)%n
        if(j) indices.push(l-n,l,h,h,h-n,l-n)
      }
    }
    for(let i=1;i<n-1;i++)indices.push(0,i,i+1,k*n,k*n+i+1,k*n+i)
    let s=new T.BufferGeometry()
    s.setAttribute('position',new T.Float32BufferAttribute(path,3))
    s.setIndex(indices)
    if(flat)s=s.toNonIndexed()
    s.computeVertexNormals()
    put(g,s,f)
  }
  const wire=(g,f,ps,r=.7,n=7,steps=3)=>sweep(g,f,ps.map(p=>[...p.slice(0,3),p[3]??r]),n,steps)
  // Soft contact and light falloff, batched per moving part. Positive gain
  // is additive, negative gain attenuates the colour already on the table.
  const veneers=new Map(), washes=[]
  function wash(g,x,y,z,w,h,a=0,color=0,gain=-.8){
    if(!veneers.has(g))veneers.set(g,[])
    const geom=new T.PlaneGeometry(w*2,h*2).rotateX(a).translate(x,y,z)
    const c=new T.Color(color)
    geom.setAttribute('tone',new T.Float32BufferAttribute(Array(4).fill([c.r,c.g,c.b,gain]).flat(),4))
    geom.deleteAttribute('normal')
    veneers.get(g).push(geom)
  }
  const haze=new T.ShaderMaterial({
    uniforms:material.uniforms,
    transparent:true,depthWrite:false,blending:T.CustomBlending,
    blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
    vertexShader:`
      attribute vec4 tone;
      varying vec4 tint;
      varying vec2 xy;
      void main(){
        xy=2.*uv-1.;
        tint=tone;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec4 tint;
      varying vec2 xy;
      uniform float pulse;
      void main(){
        float strength=pow(max(0.,1.-dot(xy,xy)),2.)*tint.a;
        gl_FragColor=vec4(tint.rgb,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor=vec4(gl_FragColor.rgb*max(strength,0.)*(1.+pulse*.7),max(0.,-strength));
      }`
  })
  function finish(motion){
    for(const [g,parts] of veneers){
      const mesh=new T.Mesh(mergeGeometries(parts),haze)
      g.add(mesh)
      washes.push(mesh)
      for(const s of parts)s.dispose()
    }
    veneers.clear()
    for(const [g,parts] of batches){
      const merged=mergeGeometries(parts)
      const mesh=new T.Mesh(merged,material)
      g.add(mesh)
      joints.push(mesh)
      for(const s of parts)s.dispose()
    }
    batches.clear()
    function update(t,p=0){material.uniforms.pulse.value=p;motion(t,p)}
    update(0,0)
    return {root,update,dispose(){for(const mesh of joints)mesh.geometry.dispose();for(const mesh of washes)mesh.geometry.dispose();haze.dispose();material.dispose()}}
  }
  return {root,wash,put,ball,box,ring,disk,sweep,wire,finish}
}
