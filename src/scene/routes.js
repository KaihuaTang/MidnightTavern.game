import {turnGains,printed} from '../logic/specialties.js'
import {drawSymbol,hue} from './symbols.js'
import {lineScale} from './layout.js'

// Preview only positional promises, never a random pick. During a drag we
// sample the row with its gap filled. No action is submitted to the lobby.
export function prospects(p,holder,board=p.board){
 const e=printed(holder)
 if(!e)return []
 const hits=turnGains(p,holder,e,board,p.gold,true)
 return hits.map(g=>({...g,op:e.op,source:holder}))
}
export function preview(a,controller,slots,now){
 const p=a.g.players[0],d=controller.drag
 if(a.dialog||a.busy||controller.target||controller.moving||controller.hold||!p.board.length||a.lesson?.on)return
 const s=d?.slot||controller.pin||controller.hover
 const lay=a.world.layout
 if(!s||!['board','power','hand'].includes(s.zone))return
 const board=p.board.slice()
 const active=d&&s.c.kind==='u'&&d.at>=0&&(s.zone==='board'||board.length<7)
 if(s.zone==='hand'&&!active||d&&!active)return
 if(active){
   if(s.zone==='board')board.splice(s.i,1)
   board.splice(d.at,0,s.c)
 }
 // Bring neighboring links into view when moving a source, a receiver or
 // a donor. Deduplicate crowded relays at the receiving end.
 const list=active?board.flatMap(x=>prospects(p,x,board)).filter(o=>o.card===s.c||o.source===s.c||o.donor===s.c):prospects(p,s.c,board)
 if(!list.length)return
 const v=a.v,fx=a.fx,c=fx.c
 const k=lineScale(lay,board.length)
 const view=q=>q===s.c&&active?{...s,...lay.row(d.at,board.length,lay.fieldY,lay.step*k),h:lay.unitH*k}:
       slots.find(item=>item.c.uid===q.uid)||s
 fx.dirty=true
 c.save();c.setTransform(fx.canvas.width/v.w,0,0,fx.canvas.height/v.h,0,0)
 c.lineCap=c.lineJoin='round'
 const z=a.prefs.quiet?0:now,seen=new Set()
 for(const gain of list){
   const {op}=gain
   const first=view(gain.donor||gain.source),second=view(gain.card)
   const col=hue[op]
   const x=first.x,Y=first.y-first.h*.42
   const frost=op==='crystal'
   const a0=second.x,y=second.y+(frost?1:-1)*(second.h*.52+20)
   // Arrows are high enough to clear the numbers and the lifted card.
   const high=Math.min(Y,y)-Math.min(44,14+Math.abs(x-a0)*.055)
   const sign=a0<x?-1:1
   if(Math.abs(x-a0)>27){
    const tip=a0-sign*52
    c.beginPath();c.moveTo(x,Y);c.quadraticCurveTo(x+(a0-x)*.25,high,tip,y)
    c.setLineDash([]);c.lineWidth=6;c.strokeStyle='#070d14';c.stroke()
    c.lineWidth=3.4;c.strokeStyle=col;c.setLineDash([12,7]);c.lineDashOffset=-z*44;c.stroke();c.setLineDash([])
    c.beginPath();c.moveTo(tip-14*sign,y-8);c.lineTo(tip,y);c.lineTo(tip-14*sign,y+8)
    c.lineWidth=4;c.stroke()
   }
   if(seen.has(gain.card.uid))continue
   seen.add(gain.card.uid)
   const group=list.filter(q=>q.op===op&&q.card===gain.card)
   const sum=k=>group.reduce((a,o)=>a+o[k],0)
   c.save();c.translate(a0,y);c.shadowColor='#01030b';c.shadowBlur=8
   c.beginPath();c.roundRect(-49,-18,98,36,12);c.fillStyle='#101420';c.fill()
   c.strokeStyle=col;c.lineWidth=2.8;c.stroke();c.shadowBlur=0
   drawSymbol(c,op,-30,0,13,col,2.3)
   c.fillStyle='#fff9e7';c.textAlign='center';c.textBaseline='middle';c.font='bold 22px Cond, sans-serif'
   c.fillText('+'+sum('a')+'/+'+sum('h'),13,0,61)
   c.restore()
 }
 c.restore()
}

