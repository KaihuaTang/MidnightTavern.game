// Reflection of the actual room fixtures in moving polished surfaces.
export const ceilingLight=`
 uniform float traceVarnish;
 uniform vec3 panelCenter[4],radiance[4];
 uniform vec4 panelShape[4];

 // The glass follows the physical ceiling lights as the camera orbits.
 vec3 glints(vec3 at,vec3 ray){
   vec3 light=vec3(0.);
   if(traceVarnish>.5&&ray.z>.001){
     for(int i=0;i<4;i++){
       float t=(panelCenter[i].z-at.z)/ray.z;
       vec4 panel=panelShape[i];
       vec2 d=at.xy+t*ray.xy-panelCenter[i].xy;
       vec2 u=vec2(cos(panel.z),sin(panel.z));
       vec2 gap=abs(vec2(dot(d,u),dot(d,vec2(-u.y,u.x))))-panel.xy;
       float w=13.+.015*t;
       if(t>0.)light+=radiance[i]*(1.-smoothstep(-w,w,max(gap.x,gap.y)));
     }
   }
   return light;
 }
`
