// A file: document can display a local image, but it can't read those pixels
// back for WebGL or a PNG export. Classic, relative scripts deliver just the
// bytes that need a same-origin Blob. The rest stay ordinary relative URLs.
const base='./assets/'
const marker='data:image/svg+xml,%3Csvg%20xmlns=%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width=%220%22%20height=%220%22%2F%3E#mt-'
export function travelAssets(routes,decode){
 const urls=new Map(),pending=new Map()
 const inventory=Object.create(null)
 const path=key=>base+key+(routes[key]?'.js':'')
 const missing=(key,canClose=!!globalThis.midnight?.ready)=>globalThis.mtMissing(path(key),canClose)
 function imageError(event){
    const img=event.target
    if(img.tagName!=='IMG')return
    const src=img.getAttribute('src')
    for(const [key,url] of urls)if(url===src)return missing(key)
 }
 document.addEventListener('error',imageError,true)
 for(const [key,entry] of Object.entries(routes)){
    // A URL in a CSS variable is relative to the stylesheet that consumes
    // it. Resolve artwork against the entry page once, also escaping folder
    // names containing punctuation special to unquoted CSS url() tokens.
    if(!entry)urls.set(key,key.startsWith('art/')?
       new URL(base+key,document.baseURI).href.replace(/[&'()]/g,c=>'%'+c.charCodeAt(0).toString(16)):base+key)
    // Diagnostics can await any entry without loading the entire collection.
    Object.defineProperty(inventory,key,{enumerable:true,get:()=>urls.get(key)??read(key)})
 }
 globalThis.__MIDNIGHT_ASSETS__=inventory

 async function read(key){
    if(urls.has(key))return urls.get(key)
    if(pending.has(key))return pending.get(key)
    if(!Object.hasOwn(routes,key)){
       missing(key)
       throw Error('Missing asset '+key)
    }
    const [mime,size]=routes[key]
    const job=new Promise((resolve,reject)=>{
       const script=document.createElement('script')
       script.src=path(key)
       script.mtSupply=(name,data)=>{
          if(name!==key)return
          let bytes
          try{bytes=decode(data)}catch{return}
          if(bytes.length===size)urls.set(key,URL.createObjectURL(new Blob([bytes],{type:mime})))
       }
       script.onerror=script.onload=()=>{
          script.remove()
          pending.delete(key)
          if(urls.has(key))resolve(urls.get(key))
          else{
             missing(key)
             reject(Error('Missing or damaged asset '+path(key)))
          }
       }
       document.head.append(script)
    })
    pending.set(key,job)
    return job
 }

 // Most views write a whole page of HTML at once. Resolve just the pictures
 // in that page, including inline backgrounds. Replace the zero-size marker
 // before its load event can trigger a print of a blank card. A view changed
 // during I/O must keep its newer selection.
 let queued=false
 function url(key){
    if(urls.has(key))return urls.get(key)
    if(!key.endsWith('.webp'))throw Error('Expected a prepared asset '+key)
    if(!queued){
       queued=true
       queueMicrotask(()=>{queued=false;bind(document)})
    }
    return marker+key
 }
 function bind(root){
    if(root!==document)root.addEventListener('error',imageError,true)
    for(const img of root.querySelectorAll('img[src^="'+marker+'"]')){
       const key=img.getAttribute('src').slice(marker.length)
       img.removeAttribute('src')
       img.dataset.mtPending=key
       read(key).then(src=>{
          if(img.dataset.mtPending!==key)return
          delete img.dataset.mtPending
          if(!img.hasAttribute('src'))img.src=src
       },()=>{}) // The loader already displayed the recovery instructions.
    }
    for(const el of root.querySelectorAll('[style*="#mt-art/"]')){
       for(const [,key] of el.getAttribute('style').matchAll(/#mt-(art\/[\w./-]+\.webp)/g)){
          read(key).then(src=>{
             const style=el.getAttribute('style')
             if(style?.includes(marker+key))el.setAttribute('style',style.replaceAll(marker+key,src))
          },()=>{})
       }
    }
 }
 return {read,url,bind,missing}
}
