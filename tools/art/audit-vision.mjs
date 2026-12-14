// Heuristics for human proofing. Work on the full delivered RGB raster before
// any frames or type are added. Retain only small fingerprints between cards.
const jump = (data,i,j) => Math.abs(data[i]-data[j])+Math.abs(data[i+1]-data[j+1])+Math.abs(data[i+2]-data[j+2]) >= 72
const round = n => +n.toFixed(4)
const size = 16

// Unit vectors give a normalized cross-correlation via a dot product. Removing
// the mean and scale lets two exposures of the same painting match.
function fingerprint(data,w,h,inset) {
  const x0=Math.round(w*inset), y0=Math.round(h*inset)
  const dx=(w-2*x0)/size, dy=(h-2*y0)/size
  const cells=new Float64Array(size*size)
  let sum=0
  for(let y=0;y<size;y++) for(let x=0;x<size;x++){
    const left=x0+Math.round(x*dx),right=x0+Math.round((x+1)*dx)
    const top=y0+Math.round(y*dy),bottom=y0+Math.round((y+1)*dy)
    let value=0
    for(let j=top;j<bottom;j++){
      for(let i=(j*w+left)*3,end=(j*w+right)*3;i<end;i+=3)
        value+=data[i]*.299+data[i+1]*.587+data[i+2]*.114
    }
    value/=(bottom-top)*(right-left)
    cells[y*size+x]=value
    sum+=value
  }
  const mean=sum/cells.length
  let norm=0
  for(let i=0;i<cells.length;i++) norm+=(cells[i]-=mean)**2
  norm=Math.sqrt(norm)
  const mirror=new Float64Array(cells.length)
  for(let i=0;i<cells.length;i++){
    cells[i]/=norm||1
    mirror[i+size-1-2*(i%size)]=cells[i]
  }
  return {cells,mirror,inset,contrast:norm/size}
}

export function inspect(key,data,w,h,review) {
  const cols=new Uint32Array(w),rows=new Uint32Array(h)
  for(let y=0,i=0;y<h;y++) for(let x=0;x<w;x++,i+=3){
    if(x && jump(data,i,i-3)) cols[x]++
    if(y && jump(data,i,i-3*w)) rows[y]++
  }
  for(const [axis,line,length] of [['x',cols,h],['y',rows,w]]){
    // A small sliver from a neighboring panel may be visible along only
    // part of the crop. Inspect near-edge lines even below the global cutoff.
    for(const [from,to,threshold] of [[1,17,.45],[17,line.length-16,.70],[line.length-16,line.length,.45]]){
      let position=from
      for(let i=from+1;i<to;i++) if(line[i]>line[position]) position=i
      const fraction=line[position]/length
      // Cross-hatching can trigger hundreds of short edges. A marginal
      // peak should stand out from the texture surrounding it.
      const nearby=threshold===.70?null:line.slice(from,to).sort()
      const median=nearby?(nearby[7]+nearby[8])/(2*length):0
      if(fraction>=.70 || fraction>=threshold && fraction>=median+.20)
        review.push({key,axis,position,fraction:round(fraction)})
    }
  }
  const print=signature(key,data,w,h)
  if(print.full.contrast<6) review.push({key,lowContrast:round(print.full.contrast)})
  return print
}

export function signature(key,data,w,h){
  return {key,full:fingerprint(data,w,h,0),crops:[.05,.10].map(inset=>fingerprint(data,w,h,inset))}
}

// With one collection compare its upper triangle. With two, compare every
// archived illustration against every current one, including renamed files.
export function comparePrints(prints,archive=prints) {
  const nearDuplicates=[]
  let closest=null, pairs=0
  for(let i=0;i<prints.length;i++) for(let j=0;j<(archive===prints?i:archive.length);j++){
    const a=archive[j],b=prints[i]
    let best=-Infinity,match
    function score(left,right) {
      let same=0,flip=0
      for(let k=0;k<left.cells.length;k++){
        same+=left.cells[k]*right.cells[k]
        flip+=left.cells[k]*right.mirror[k]
      }
      if(Math.max(same,flip)>best){
        best=Math.max(same,flip)
        match={a:a.key,b:b.key,insets:[left.inset,right.inset],mirrored:flip>same,correlation:round(best)}
      }
    }
    score(a.full,b.full)
    for(const crop of a.crops) score(crop,b.full)
    for(const crop of b.crops) score(a.full,crop)
    if(best>=.90) nearDuplicates.push(match)
    if(!closest || match.correlation>closest.correlation) closest=match
    pairs++
  }
  return {pairs,closest,nearDuplicates}
}
