// Projected pivots for the eyecatcher and the secondary mechanism.
// The same geometry drives picking on the live and pre-lit (Canvas) tables.
export function sites(l){
 const {w,cx,cy,narrow,k,shopY,shopH}=l
 const top=narrow?Math.max(182,shopY-shopH/2-143):0
 const sc=narrow?Math.max(.4,Math.min(.98,(top-220)/186)):1
 return [
   {x:l.figureX,y:l.figureY,r:narrow?Math.min(76,Math.max(51,(l.h-1000)*.108)):107*k},
   narrow?{x:w-93*sc,y:(top+198)*.5,r:71*sc}:{x:cx+682*k,y:cy-219*k,r:89*k}
 ]
}
