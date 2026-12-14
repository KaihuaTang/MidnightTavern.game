// Station 79 keeps its paper tickets in machined holders. The same print
// enters the inspection room, the 3D deck, play, combat and CPU fallback.
import {artKey,peek} from '../assets.js'
import {drawSymbol,hue,completed} from './symbols.js'
import {def} from '../logic/common.js'
import {tribes,words} from '../data/glossary.js'

export const CW=300,badgeH=391,cardH=424
const W=CW
const clip=(x,y,w,h,r=6,a=r,b=r,u=r)=>[[x+r,y],[x+w-a,y],[x+w,y+a],[x+w,y+h-b],[x+w-b,y+h],[x+u,y+h],[x,y+h-u],[x,y+r]]
export function shape(type){
 if(type==='disc')return clip(4,4,292,badgeH-8,13,13,17,17)
 if(type==='spell')return clip(4,4,292,cardH-8,4,39,4,39)
 return clip(4,4,292,cardH-8,13,13,13,13)
}
export const flat=(pts,d=0,h=cardH)=>d===0?pts:pts.map(([x,y])=>[150+(x-150)*(1-d/150),h/2+(y-h/2)*(1-d/(h*.5))])
export function path(c,arr){
 c.beginPath()
 arr.forEach(([x,y],i)=>i===0?c.moveTo(x,y):c.lineTo(x,y))
 c.closePath()
}
function plate(c,pts,base,stroke,w=1){
 path(c,pts)
 if(base){c.fillStyle=base;c.fill()}
 if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}
function grad(c,x,y,X,Y,...colors){
 const g=c.createLinearGradient(x,y,X,Y)
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
 return g
}
function text(c,txt,x,y,font,color,width=280,shadow=0){
 c.save()
 c.font=font;c.textBaseline='middle';c.textAlign='center';c.fillStyle=color
 if(shadow){
   c.strokeStyle='#090d10b8';c.lineWidth=shadow;c.lineJoin='round'
   c.shadowColor='#000b';c.shadowOffsetY=2;c.shadowBlur=3
   c.strokeText(txt,x,y,width);c.shadowBlur=0;c.shadowOffsetY=0
 }
 c.fillText(txt,x,y,width)
 c.restore()
}
function line(c,a,b,x,y,col,lw=1){
 c.beginPath();c.moveTo(a,b);c.lineTo(x,y)
 c.strokeStyle=col;c.lineWidth=lw;c.stroke()
}
function stroke(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
const star=(x,y,r,i=5,b=.52)=>Array.from({length:i*2},(_,k)=>{
 const angle=k*Math.PI/i
 return [x+Math.sin(angle)*r*(k%2?b:1),y-Math.cos(angle)*r*(k%2?b:1)]
})
const number='px Anton,Impact,sans-serif'
const ink='#101213',paper='#fff9ec'
const bullion=['#a95111','#fff788','#e99920','#793200','#ffe67a','#ffc337','#fff8a1','#ac5817','#fff684']
const cold=['#777775','#eeedda','#68655c','#272623','#bfbcae','#55554f','#ebebde','#514e48','#e0daca']
const amethyst=['#785b9c','#ffdcfd','#bf8ee3','#342545','#d9c6ff','#8278de','#ecf7ff','#5e488a','#fff4ff']
// Lacquer colour and fibres, chosen from the media used in each print run.
export const fittings=[
 ['#ca8d4b','#412517','#f8bb68'],['#95b8ba','#20282b','#8fefe1'],['#87958e','#15191b','#c6f5d7'],
 ['#cf6828','#411c16','#ffb66c'],['#b8ab68','#203733','#b4e298'],['#c1926b','#351c1c','#ff8972'],
 ['#a1caf9','#212d43','#a5dfff'],['#6fa5a4','#0c262e','#65e2df'],['#a2a094','#1c1f22','#ff7561'],
 ['#e7ca80','#292729','#ffe0a5'],['#b1858f','#312137','#ffb5e0'],['#b1c851','#252914','#dafa62'],
 ['#6ab3bb','#162536','#ffc670'],['#cda7f0','#291c39','#dfb7ff']
]
let patina=null
function wear(c,h){
 if(!patina){
   const f=document.createElement('canvas')
   f.width=450;f.height=636
   const p=f.getContext('2d')
   let seed=381401
   const r=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
   const a=p.createImageData(450,636)
   for(let i=0;i<a.data.length;i+=4){
     let k=r()*161+48
     a.data[i]=a.data[i+1]=a.data[i+2]=k;a.data[i+3]=70
   }
   p.putImageData(a,0,0)
   for(let n=0;n<1430;n++){
     const x=r()*450,y=r()*636,s=1+r()*57
     line(p,x,y,x+s,y-.06*s,n%5?'#f7efdf36':'#0002',r())
   }
   patina=f
 }
 c.save();c.globalCompositeOperation='overlay';c.drawImage(patina,0,0,300,h);c.restore()
}
function panel(c,h,type,tribe,metal){
 const outside=shape(type),F=fittings[tribe]
 plate(c,outside,metal,'#070809',4)
 plate(c,flat(outside,2.25,h),0,'#ffffef60',.92)
 plate(c,flat(outside,4.1,h),ink,'#0c0d10',1.8)
 plate(c,flat(outside,6.5,h),grad(c,0,h-105,0,h,'#0f1112',F[1],'#0b0e10'),F[0],1.22)
}
function decorate(c,h,t,metal){
 const [mid,deep,accent]=fittings[t]
 // Embossed bindings: registration cuts, grommets, channel links,
 // tea leaves, leaded panes, teeth and punched conductor tickets.
 for(const right of [false,true]){
  c.save()
  if(right){c.translate(300,0);c.scale(-1,1)}
  const n=5+(t%3),y0=Math.round(h*.34)
  const dots=(x,y,r,bg,st)=>{
    c.fillStyle=bg;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
    if(st){c.strokeStyle=st;c.lineWidth=1.3;c.stroke()}
  }
  const lo=y0-23,end=y0+91
  plate(c,[[6,lo-9],[15,lo],[15,end-8],[6,end],[6,lo]],deep,metal,1.4)
  if(t===0||t===4||t===7){
    for(let k=0;k<7;k++){
      const y=lo+5+k*14
      if(t===0){
        plate(c,[[7,y],[16,y+4],[16,y+11],[7,y+7]],k%2?mid:metal)
        line(c,8,y+4,14,y+6,deep,1.2)
      }else if(t===4){
        plate(c,[[10,y-2],[16,y+5],[9,y+12],[6,y+6]],mid,accent,1)
        line(c,10,y+2,11,y+8,deep,1.4)
      }else{
        c.beginPath();c.arc(6,y+6,8,-1.7,1.64);c.strokeStyle=accent;c.lineWidth=1.7;c.stroke()
      }
    }
  }else if(t===1||t===3||t===10){
    for(let k=0;k<4;k++){
      const y=lo+10+k*26
      if(t===1){plate(c,clip(3,y-9,16,19,3),metal,ink,1.4);dots(11,y,4.4,deep,mid);line(c,8,y+2,13,y-2,accent)}
      if(t===3){dots(11,y,6.8,'#9f3518',metal);dots(11,y,3.2,accent)}
      if(t===10)for(let j=0;j<2;j++)dots(11+Math.sin(k+j)*3,y+j*10,6,grad(c,10,y,11,y+14,mid,deep,accent),mid)
    }
  }else if(t===6||t===12||t===5){
    for(let k=0;k<6;k++){
      const y=lo+9+k*16
      if(t===12){stroke(c,7,y-6,7,7,accent);stroke(c,12,y+1,7,7,mid)}
      if(t===6)plate(c,[[11,y-8],[17,y],[11,y+8],[5,y]],['#e08241','#5b98ca','#d6d6aa'][k%3],ink)
      if(t===5){stroke(c,7,y-7,9,4,'#af241d');line(c,8,y-6,8,y+4,metal);line(c,14,y-6,14,y+4,metal)}
    }
  }else{
    for(let k=0;k<n+4;k++){
      const y=lo+6+94*k/(n+3)
      if(t===9&&k%2)continue
      line(c,6,y+3,15,y-3,k%3===0?accent:mid,t===11?6:3)
    }
  }
  for(let j=0;j<6;j++){
    const y=h-138-j*7
    stroke(c,6,y,j===0||j===4?8:5,2.5,mid)
  }
  for(const y of [30,h-37])line(c,6,y,6,y+(y>60?16:49),'#fffbe7bb',1.45)
  c.restore()
 }
}
function foilFrame(c,h,magic){
 const gold=grad(c,0,0,281,h,...bullion)
 const f=h-89
 for(let i=0;i<2;i++){
  c.save()
  if(i){c.translate(W,0);c.scale(-1,1)}
  for(const y of [70,f-31]){
   const s=y>100?-1:1
   plate(c,[[6,y-25*s],[23,y],[14,y+17*s],[8,y+47*s]],gold,'#50290e',2.6)
   plate(c,star(14,y,11,4,.37),'#fff6aa')
  }
  c.restore()
 }
 plate(c,[[115,7],[124,24],[150,32],[176,24],[185,7]],gold,'#51250c',2.5)
 for(const x of [132,150,168])plate(c,star(x,x===150?17:13,x===150?11:8,4,.58),'#fffdbb','#b84a04',1)
}

function stat(c,x,y,value,atk,delta,gold){
 const tone=atk?['#fb7e41','#b44924','#692321','#381311']:['#62cfdb','#2c8499','#194759','#092233']
 const edge=grad(c,x-28,y-41,x+23,y+37,...(gold?bullion:cold))
 c.save()
 c.translate(x,y)
 if(!atk)c.scale(-1,1)
 const p=clip(-33,-37,66,75,6,9,4,14)
 c.shadowColor='#000c';c.shadowBlur=5;c.shadowOffsetY=3
 plate(c,p,edge,'#060808',2.7)
 c.shadowBlur=c.shadowOffsetY=0
 plate(c,clip(-29,-33,58,67,4,7,3,12),grad(c,-9,-40,6,28,...tone),'#120c0d',2.5)
 plate(c,clip(-27,-31,54,63,3,7,2,10),0,'#ffffff94',1.15)
 plate(c,[[-26,-29],[17,-29],[26,-20],[-26,3]],'#fffeef17')
 c.restore()
 const v=String(Math.max(0,value)),font='400 '+(v.length>=4?42:51)+number
 text(c,v,x,y+1.6,font,delta>0?'#b7ff98':delta<0?'#ffb5aa':paper,52,3.5)
 if(atk)plate(c,[[x-7,y-42],[x-1,y-49],[x+8,y-51],[x+4,y-43],[x-4,y-36],[x-7,y-38]],'#ff8755','#49180d',1.8)
 else{c.beginPath();c.moveTo(x,y-36);c.bezierCurveTo(x-22,y-52,x-4,y-56,x,y-49);c.bezierCurveTo(x+4,y-56,x+22,y-52,x,y-36);c.fillStyle='#8ce9ec';c.fill();c.strokeStyle='#061b20';c.lineWidth=1.8;c.stroke()}
}
function stampTop(c,slot,d,metal,type){
 const compact=type==='disc',shop=slot.price!=null,magic=type==='spell'
 if(d.tier){
  const h=compact?40:51,w=compact?70:83
  plate(c,[[11,21],[21,11],[w,11],[w,h-1],[w-10,h+10],[11,h+10]],'#0c0e10e9',metal,2)
  const color=slot.c.gold?'#fff4a9':magic?'#dfbcff':'#ffcf7f'
  plate(c,star(compact?25:29,compact?30:35,compact?10:12),color)
  text(c,d.tier,compact?51:58,compact?31:37,'400 '+(compact?30:38)+number,color,34,1.7)
 }
 if(shop){
  c.save();c.translate(300,0);c.scale(-1,1)
  plate(c,clip(9,9,83,58,9,17,6,14),grad(c,8,25,72,58,'#ffefae','#ffbd41','#ea9929'),'#221706',3.15)
  plate(c,clip(12,12,77,52,9,14,4,11),null,'#ffedba',1.7)
  c.restore()
  plate(c,[[223,37],[234,23],[245,37],[234,51]],'#b3660a','#552f06',1.9)
  plate(c,[[226,37],[234,27],[242,37],[234,47]],'#fff7a8')
  text(c,slot.price,263,40,'400 39'+number,'#271d0e',34)
 }else if(slot.zone==='show'){
  const name=(d.kind==='u'?'U':'S')+'–'+String(d.id+1).padStart(3,'0')
  plate(c,clip(212,12,77,29,0,8,0,8),'#080b0dee',metal,1.2)
  text(c,name,251,27,'500 15px Mono,monospace','#eeeada',65)
 }
}
function marks(c,slot,d,h,l,metal){
 const {c:card,zone}=slot
 const op=d.mark?.op
 const compact=format(slot)==='disc'
 if(op){
  const inactive=completed(op,card,d),color=inactive?'#999d9c':hue[op]
  const label=words[op][l],y=h-124
  const width=l?Math.min(161,58+12.3*label.length):109
  plate(c,clip(10,y-21,width,42,0,12,5,0),'#0c0e10f2',metal,2.5)
  stroke(c,12,y-17,3.6,33,color)
  drawSymbol(c,op,36,y,16,color,2.15)
  text(c,label,55+(width-47)*.5,y+.8,l?'700 30px Cond,sans-serif':'900 24px Noto,sans-serif',color,width-54)
  if(inactive)line(c,18,y+15,51,y-14,paper,3)
 }
 const extra=[...card.k||'']
 if(d.rules?.some(e=>e.when==='death'))extra.push('death')
 if(zone!=='battle'&&d.rules?.some(e=>e.when==='play'))extra.push('play')
 const icons=extra.filter(v=>!(v==='S'&&compact)).reverse()
 for(let i=0;i<icons.length;i++){
  const item=icons[i],color=hue[item]
  if(!color)continue
  const x=266-(i>=4?45:0),y=h-124-(i%4)*46
  plate(c,clip(x-22,y-21,44,42,10,5,10,5),'#090d0ff5',metal,2.3)
  drawSymbol(c,item,x,y,17.35,color,2.38)
 }
}
export function format(slot){
 return slot.c.kind==='s'?'spell':['board','battle'].includes(slot.zone)?'disc':'card'
}
export function printKey(slot,lang){
 const c=slot.c
 return [c.kind,c.id,c.gold?1:0,c.a,c.h,c.k,slot.price,format(slot),slot.damaged||false,lang,slot.zone==='battle',slot.zone==='show',+!!(c.fired||c.slipped||c.drySoul),c.cheers].join('_')
}
export function face(slot,l=0,density=1.6,image=null){
 const card=slot.c,d=def(card),type=format(slot)
 const magic=type==='spell',gold=!!card.gold,compact=type==='disc'
 const t=magic?13:d.tribe,[mid,deep,accent]=fittings[t]
 const H=compact?badgeH:cardH,F=H-94
 const canvas=document.createElement('canvas')
 canvas.width=Math.round(W*density);canvas.height=Math.round(H*density)
 const c=canvas.getContext('2d')
 c.scale(canvas.width/W,canvas.height/H);c.lineJoin='round'
 const metal=grad(c,-7,12,W-37,H,...(gold?bullion:magic?amethyst:cold))
 panel(c,H,type,t,metal)
 c.save()
 const matte=flat(shape(type),9,H)
 path(c,matte);c.clip()
 const im=image||peek(artKey(card.kind,card.id))
 if(im){
   const aspect=Math.max((W-20)/im.width,(F+4)/im.height)
   // The three profiles facing the top right sit lower under the fixed
   // price plate. Machine a short metal brow instead of clipping a snout.
   const high=!magic&&[14,17,85].includes(card.id)
   let y=10+(F+4-aspect*im.height)*(high?0:.25)
   if(high&&(slot.price!=null||slot.zone==='show'&&card.id===14)){
     y=slot.price==null?23:card.id===14?51:37
     stroke(c,0,4,300,y,grad(c,0,8,0,y,'#24292b',deep,'#08090b'))
     if(y>25)for(let i=0;i<11;i++)line(c,96+10*i,19,92+10*i,y-9,i===5?accent:'#685e4b',2)
     line(c,76,y-3,221,y-3,metal,2.2)
   }
   c.drawImage(im,(W-aspect*im.width)*.5,y,aspect*im.width,aspect*im.height)
 }
 stroke(c,0,9,W,54,grad(c,0,12,0,63,'#10141375','#13141500'))
 stroke(c,0,F-49,W,63,grad(c,0,F-48,0,F+5,'#0a0b0b00','#090d1099'))
 stroke(c,0,F,W,H-F,grad(c,0,F,0,H,gold?'#785221':deep,'#101417','#16191b'))
 for(let y=F+5;y<H-8;y+=3.7)stroke(c,12,y,276,.79,'#ffffff0d')
 for(let i=0;i<12;i++)line(c,21+23*i,F+7,32+i*23,F-3,mid,2.1)
 if(gold)stroke(c,0,0,W,H,grad(c,0,0,277,H,'#ffe8991d','#d6a32a08','#fff09115'))
 wear(c,H)
 c.restore()
 plate(c,matte,null,metal,1.84)
 decorate(c,H,t,metal)
 line(c,12,F,287,F,ink,6);line(c,12,F,287,F,metal,3)
 // A small two-point brass cleat becomes a crown on a triple.
 plate(c,[[119,F+1],[129,F-9],[171,F-9],[181,F+1]],'#15191c',metal,1.7)
 if(gold)foilFrame(c,H,magic)
 stampTop(c,slot,d,metal,type)
 if(!magic)marks(c,slot,d,H,l,metal)
 if(!magic){
   stat(c,43,H-46,card.a,true,card.a>d.a*(gold?2:1)?1:0,gold)
   stat(c,257,H-46,card.h,false,slot.damaged?-1:card.h>d.h*(gold?2:1)?1:0,gold)
 }
 const title=d.name[l],subtitle=magic?(l?'SPELL':'法术'):tribes[t][l]
 const ivory=gold?'#fff2af':'#fffbee'
 const width=magic?245:145
 const split=!magic&&l&&title.length>12&&title.includes(' ')
 if(split){
   const start=title.trim().split(' '),wrap=start.map((x,i)=>i?Math.max(start.slice(0,i).join(' ').length,start.slice(i).join(' ').length):100)
   const ix=wrap.indexOf(Math.min(...wrap))
   for(const [i,name]of [start.slice(0,ix),start.slice(ix)].entries())
      text(c,name.join(' '),150,F+16+23*i,'700 27px Cond,sans-serif',ivory,width,1.75)
 }else{
   const titleFont=l?'700 '+(magic?42:38)+'px Cond,sans-serif':'900 '+(magic?40:36)+'px Noto,sans-serif'
   text(c,title,150,F+26,titleFont,ivory,width,2)
 }
 const y=F+65
 text(c,subtitle,150,y,l?'700 25px Cond,Inter':'700 22px Noto',gold?'#ffdc71':accent,116)
 const lng=l?Math.min(56,subtitle.length*5.8+8):subtitle.length*11+8
 for(const side of [-1,1]){
   line(c,150+side*lng,y,150+side*(magic?91:65),y,gold?'#fdd472':mid,1.65)
   if(magic)plate(c,star(150+104*side,y,10,4,.32),accent)
 }
 return canvas
}

