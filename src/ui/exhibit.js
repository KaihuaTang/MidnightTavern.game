// The same offline payload provides the movie, downloadable PDF, and its
// original searchable, typeset pages. No external PDF plug-in or fetch URL.
import {art,asset,asyncAsset,bindAssets,localFolder} from '../assets.js'
import {btn,esc,$,keyBtn,zero} from './dom.js'
import {icon} from './icons.js'
import './exhibit.css'
const movie='MidnightTavern_Trailer.mp4',book='MidnightTavern_Manual.pdf'
const file=key=>asset('exhibit/'+key)
let backing
function reader(){
 return backing??=(async ()=>{
   const response=await fetch(await asyncAsset('exhibit/press.json'))
   if(!response.ok)throw Error('Guide')
   const payload=await response.json()
   const fonts=payload.fonts.map(async data=>{
      const family=new FontFace(data.name,'url("'+asset(data.path)+'")',{weight:data.weight})
      await family.load();document.fonts.add(family)
   })
   await Promise.allSettled(fonts)
   return payload
 })()
}
const size={w:960,h:1357.22}
const option=(a,b)=>' aria-pressed="'+(a===b)+'"'
export class Exhibit{
 constructor(a){this.a=a;this.index=0;this.zoom=0;this.history=[];this.layout='single'}
 open(id){
   this.list=false
   this.movie=id==='trailer'
   this.epoch=(this.epoch||0)+1
   this.render()
 }
 close(){
    this.epoch++
    if(this.movie){
       this.video?.pause()
       this.a.sound.cinema=false
       this.a.sound.silence(document.hidden)
       this.video=null
    }
    this.shadow=null
 }
 render(){
    const a=this.a,l=a.l,t=(z,e)=>l?e:z
    const launch=this.movie
    const name=launch?t('宣传片','Official trailer'):t('酒馆说明书','Field manual')
    const number=launch?'01':'02'
    const format=launch?'MP4':'PDF'
    const open=localFolder?t('在新标签页打开，可另存为','Open in a new tab to save a copy')+' · '+file(launch?movie:book):''
    const title='<div class="ex-title"><i></i><strong>'+name+'</strong><span>MT-79 &nbsp; / &nbsp; '+number+'</span></div>'
    const head='<header>'+title+'<span class="stretch"></span>'+
       btn('ex-save',localFolder?t('打开 ','Open ')+format+' ↗':icon('download',20)+format,'ghost ex-save',null,
           localFolder?'title="'+esc(open)+'" data-hint="'+esc(open)+'"':'')+
       keyBtn('close','close',t('返回主页','Back to lobby'))+'</header>'
    const shell=$('#modals')
    if(launch&&this.video?.isConnected)return
    shell.innerHTML='<section role="dialog" aria-modal="true" aria-label="'+name+'" class="exhibit '+(launch?'projector':'folio')+'">'+head+
       (launch?'<div class="ex-theater"><div id="reel"></div><small>MIDNIGHT TAVERN &nbsp; // &nbsp; '+t('实机画面　·　中英双语','IN-GAME FOOTAGE　·　中文 / EN')+'</small></div>':
       '<div class="ex-viewport scroll"><article class="ex-print"></article></div><div class="ex-list"></div><footer class="ex-foot"></footer>')+'</section>'
    if(launch){
       const slot=$('#reel')
       const vid=this.video=document.createElement('video')
       vid.controls=true;vid.autoplay=true;vid.playsInline=true;vid.muted=!!a.prefs.mute
       vid.poster=art('foyer/concourse')
       vid.setAttribute('aria-label',name)
       const webm=vid.canPlayType('video/webm; codecs="vp9, opus"')
       const mp4=vid.canPlayType('video/mp4; codecs="avc1.640028, mp4a.40.2"')
       let backup=!mp4&&!!webm
       const play=()=>{
         vid.src=file(backup?'alternate.webm':movie)
         vid.play().catch(()=>{})
       }
       vid.onerror=()=>{
         if(this.video!==vid||!slot.isConnected)return
         if(!backup&&webm){backup=true;play();return}
         slot.innerHTML='<p>'+(localFolder?t('请用本地播放器打开 ','Open in a local player · ')+file(movie):
           t('当前浏览器无法播放这段影像。可点右上角保存 MP4。','This browser could not play the film. Save the MP4 using the button above.'))+'</p>'}
       slot.append(vid)
       a.sound.cinema=true
       a.sound.silence(true)
       play()
       return
    }
    const epoch=this.epoch
    const target=$('.ex-print')
    this.shadow=target.attachShadow({mode:'open'})
    this.shadow.addEventListener('click',e=>{
       const link=e.target.closest('a[data-sheet]')
       if(!link)return
       e.preventDefault()
       this.go(+link.dataset.sheet-1)
    })
    if(this.press)this.refresh()
    else reader().then(p=>{
       this.press=p
       if(epoch===this.epoch&&target.isConnected)this.refresh()
    }).catch(()=>{
       backing=null
       if(target.isConnected)this.shadow.textContent=localFolder?t('请打开 ','Open ')+file(book):
         t('本地读本未能打开，请点右上角保存 PDF。','Save the PDF above to read this edition.')
    })
 }
 go(next,remember=true){
   if(!this.press)return
   const n=Math.max(0,Math.min(this.press.pages.length-1,next))
   if(n!==this.index&&remember){
     this.history.push(this.index)
     if(this.history.length>60)this.history.shift()
   }
   this.index=n;this.list=false;this.refresh()
 }
 refresh(){
   const a=this.a,l=a.l,t=(z,e)=>l?e:z
   const {index,press,shadow}=this
   if(!press||!shadow||a.dialog!=='exhibit')return
   const v=$('.ex-viewport'),host=$('.ex-print')
   if(!host)return
   const pages=press.pages
   const n=index+1,end=n===pages.length
   const span=!a.v.narrow&&this.layout==='double'&&this.zoom===0&&n>1&&!end?2:1
   this.span=span
   const scale=this.zoom>0?(v.clientWidth-30)/size.w*(this.zoom===1?1:1.54):
     Math.min((v.clientWidth-16)/(size.w*span),(v.clientHeight-18)/size.h)
   const h=Math.ceil(scale*size.h),w=Math.ceil(scale*size.w*span)
   host.style.cssText='width:'+w+'px;height:'+h+'px'
   const leaf=pages.slice(index,index+span).map((page,i)=>{
     const html=page.body.replace(/src="mt:([^"]*)"/g,(s,key)=>'src="'+asset(key)+'"')
     return '<div class="sheet" style="left:'+(i*scale*size.w)+'px;transform:scale('+scale+')">'+html+'</div>'
   })
   shadow.innerHTML='<style>'+press.css+
    '.sheet{position:absolute;top:0;transform-origin:0 0;width:960px;height:1357.22px;overflow:hidden;user-select:text}.sheet .page{transform:none;zoom:1}a[data-sheet]{cursor:pointer}a[data-sheet]:hover{box-shadow:inset 0 -3px #ed4130;color:#c63c26} .dark a:hover{color:white}</style>'+leaf.join('')
   bindAssets(shadow)
   const word=shadow.querySelector('.wordmark h1')
   if(word){
      const ink=document.createElement('span')
      ink.style.display='inline-block';ink.textContent=word.textContent;word.replaceChildren(ink)
      if(ink.offsetWidth>0)word.style.transform='scaleX('+(word.clientWidth/ink.offsetWidth)+')'
   }
   v.scrollTo(0,0)
   const menu=$('.ex-list')
   menu.classList.toggle('opened',!!this.list)
   menu.innerHTML=this.list?'<div class="scroll">'+pages.map((p,i)=>
     btn('ex-go','<small>'+zero(i+1)+'</small>'+esc(l?p.en:p.zh),i===index?'current':'',i)).join('')+'</div>':''
   if(this.list)menu.querySelector('.current')?.scrollIntoView({block:'nearest'})
   const pageBtn=(key,ic,txt,disabled)=>btn('ex-'+key,icon(ic,23),'tool',null,'aria-label="'+txt+'"'+(disabled?' disabled':''))
   $('.ex-foot').innerHTML=btn('ex-toc',icon('list',23)+t('目录','Index'),'ghost ex-index',null,option(this.list,true))+
    pageBtn('back','replay',t('前次阅读位置','Previous location'),!this.history.length)+
    '<i class="stretch"></i>'+pageBtn('prev','left',t('上一页','Previous page'),index===0)+
    '<div class="ex-num" aria-live="polite">'+zero(n)+(span===2?'–'+zero(n+1):'')+' <span>/ '+pages.length+'</span></div>'+
    pageBtn('next','chevron',t('下一页','Next page'),end)+
    '<i class="stretch"></i>'+(!a.v.narrow?btn('ex-spread',icon('book',24),'tool',null,'aria-label="'+t('双页阅读','Facing pages')+'"'+option(span,2)):'')+
    pageBtn('minus','minus',t('缩小','Zoom out'),!this.zoom)+pageBtn('plus','plus',t('放大','Zoom in'),this.zoom===2)
 }
 action(key,id){
   if(key==='save'){
      const link=document.createElement('a'),name=this.movie?movie:book
      link.href=file(name)
      // Chrome and WebKit ignore download for a neighbouring file: URL.
      // The original is already on disk. Keep the running game in this tab.
      if(localFolder){
         link.target='_blank';link.rel='noopener'
         this.video?.pause()
         this.a.toast(this.a.tr('原文件已在本地，可在新标签页另存为','Use Save As in the new tab to keep another copy')+' · '+file(name),6400)
      }else link.download=name
      document.body.append(link);link.click();link.remove()
      return
   }
   if(this.movie||!this.press)return
   switch(key){
     case 'go':return this.go(+id)
     case 'prev':return this.go(this.index-(this.layout==='double'&&!this.a.v.narrow&&!this.zoom?2:1))
     case 'next':return this.go(this.index+this.span)
     case 'back':return this.go(this.history.pop()??0,false)
     case 'toc':this.list=!this.list;break
     case 'minus':this.zoom=Math.max(0,this.zoom-1);break
     case 'plus':this.zoom=Math.min(2,this.zoom+1);break
     case 'spread':
       this.layout=this.layout==='double'&&!this.zoom?'single':'double'
       if(this.layout==='double'&&this.index===0)this.index=1
       this.zoom=0;break
   }
   this.refresh()
 }
 key(e){
   if(e.key==='Escape'){
      if(!this.movie&&this.list){this.list=false;this.refresh()}
      else this.a.closeModal()
      e.preventDefault();return
   }
   if(e.key==='Tab'){
     const nodes=[...document.querySelectorAll('.exhibit button:enabled,.exhibit video')]
     const k=nodes.indexOf(e.target)
     if(k===-1||e.shiftKey&&k===0||!e.shiftKey&&k===nodes.length-1){
       nodes[e.shiftKey?nodes.length-1:0]?.focus()
       e.preventDefault()
     }
     return
   }
   if(this.movie||e.metaKey||e.ctrlKey)return
   if(e.key==='Home')this.go(0)
   else if(e.key==='End')this.go(1000)
   else{
     const act=({ArrowLeft:'prev',ArrowRight:'next',PageUp:'prev',PageDown:'next','-':'minus','+':'plus','=':'plus',Backspace:'back'})[e.key]
     if(!act)return
     this.action(act)
   }
   e.preventDefault()
 }
}
