// Reuse the exact tabletop printing plates and stats. Hero powers have
// no corresponding physical card at the table, so they get a matching pass.
import {blankMinion,spellCard} from '../logic/common.js'
import {CW,cardH,face,shape,path,flat} from '../scene/prints.js'
import {focal} from '../data/focal.js'

export function collectionPrint(d,l,gold,img,density){
 if(d.kind==='h')return heroPass(d,l,img,density)
 const c=d.kind==='s'?spellCard(d.id,0):blankMinion(d.id,0,gold)
 return face({c,zone:'show',price:d.price||null},l,density,img)
}

function heroPass(d,l,img,density){
 const canvas=document.createElement('canvas')
 canvas.width=Math.round(CW*density)
 canvas.height=Math.round(cardH*density)
 const c=canvas.getContext('2d')
 c.scale(canvas.width/CW,canvas.height/cardH)
 c.lineJoin='round'
 const black='#090c0e',cream='#fff9ec',gold='#ffcf82'
 function ramp(x,y,w,h,...colors){
  const g=c.createLinearGradient(x,y,x+w,y+h)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
 }
 const trim=ramp(0,0,106,341,'#896547','#ffe9bb','#928773','#21252c','#f7d5a1','#83552f','#fee1aa','#635448','#cdc3ad')
 function draw(points,color,line,width=1.8){
  path(c,points)
  if(color){c.fillStyle=color;c.fill()}
  if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
 }
 function text(value,x,y,font,width,color=cream){
  c.font=font;c.textBaseline='middle';c.textAlign='center'
  c.strokeStyle='#090607be';c.lineWidth=2.1;c.strokeText(value,x,y,width)
  c.fillStyle=color;c.fillText(value,x,y,width)
 }
 const frame=shape('card')
 draw(frame,trim,black,4)
 draw(flat(frame,3),black,cream,1.1)
 const matte=flat(frame,8)
 c.save()
 path(c,matte);c.clip()
 const height=276*img.height/img.width
 c.drawImage(img,12,12+(317-height)*focal[d.id]/100,276,height)
 c.fillStyle=ramp(0,235,0,105,'#100b0400','#0b0c0d33','#060706ee')
 c.fillRect(10,235,280,97)
 c.fillStyle=ramp(0,319,0,92,'#372923','#151516','#0b1015')
 c.fillRect(10,319,280,94)
 for(let y=320;y<414;y+=4){c.fillStyle='#eee4cb10';c.fillRect(11,y,278,1)}
 c.restore()
 draw(matte,null,trim)
 for(const mirrored of [false,true]){
  c.save()
  if(mirrored){c.translate(CW,0);c.scale(-1,1)}
  draw([[6,119],[15,127],[15,228],[6,236]],black,trim,1.25)
  for(let i=0;i<10;i++){
   const y=132+i*10
   draw([[6,y],[15,y-5],[15,y],[6,y+5]],trim)
  }
  draw([[11,313],[21,321],[137,321],[137,325],[21,325],[11,315]],trim)
  for(let x=73;x<122;x+=7)draw([[x,316],[x+3,316],[x+7,310],[x+4,310]],'#ffe1ab9e')
  c.restore()
 }
 draw([[127,323],[139,310],[161,310],[173,323],[161,335],[139,335]],black,trim)
 draw([[150,313],[153,320],[162,323],[153,326],[150,333],[147,326],[138,323],[147,320]],gold)
 draw([[12,22],[22,12],[101,12],[101,39],[92,48],[12,48]],'#0b0d10f2',trim)
 text('H–'+String(d.id+1).padStart(3,'0'),54,30,'500 21px Mono,monospace',74)
 const passive=d.cost<0,x=passive?204:222
 draw([[x,12],[278,12],[288,22],[288,48],[x+8,48],[x,39]],'#0b0d10f2',trim)
 if(passive)text(l?'Passive':'被动',246,30,l?'700 22px Cond':'900 20px Noto',69,gold)
 else{
  draw([[232,30],[241,20],[250,30],[241,40]],gold,'#c98128')
  text(d.cost,266,31,'400 25px Anton',24,gold)
 }
 for(const shield of [false,true]){
  const x=shield?257:43
  const field=shield?['#9bc7f2','#346689','#152834']:['#fd795c','#b93c32','#531615']
  c.save()
  if(shield){c.translate(CW,0);c.scale(-1,1)}
  draw([[12,337],[19,330],[60,330],[73,342],[73,403],[24,403],[12,391]],ramp(0,326,28,76,...field),trim,3)
  draw([[15,340],[21,333],[58,333],[70,344],[70,362],[15,371]],'#fff2')
  c.restore()
  if(shield)draw([[257,317],[268,321],[266,331],[257,339],[248,331],[246,321]],'#b2e8ff',black)
  else{
   c.fillStyle='#ff8679';c.strokeStyle=black;c.lineWidth=2
   c.beginPath();c.moveTo(43,339);c.bezierCurveTo(16,318,40,313,43,322);c.bezierCurveTo(46,313,70,318,43,339);c.fill();c.stroke()
  }
  text(shield?d.armor:30,x,370,'400 46px Anton',49)
 }
 const name=d.name[l],wrap=l&&name.length>12&&name.includes(' ')
 if(wrap){
  const split=name.lastIndexOf(' ')
  text(name.slice(0,split),150,347,'700 26px Cond',143)
  text(name.slice(split+1),150,370,'700 26px Cond',143)
 }else text(name,150,358,l?'700 36px Cond':'900 33px Noto',143)
 text(d.title[l],150,395,l?'700 22px Cond':'700 21px Noto',141,gold)
 return canvas
}
