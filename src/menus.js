import {saveJSON,saveAll,loadFile,loadAll} from './transfer.js'
import {managed,showPanel} from './ui/panels.js'
import {Records} from './ui/records.js'
import {Rehearse} from './ui/rehearse.js'
import {Guide} from './ui/guide.js'
import {Collection} from './ui/collection.js'
import {Exhibit} from './ui/exhibit.js'
import {changeVenue} from './logic/location.js'
import {replay,start,venues,heroes} from './logic/game.js'
import {preload,artKey} from './assets.js'
import {$,$$} from './ui/dom.js'

const handles=new Set(['readCard','rehearse','guide','records','tribe','chooseVenue','pref','bookmark','jumpLog','export','readSave','acceptSave','saveProgress','loadProgress','acceptProgress','temporaryProgress','replace','trailer','manual'])
function current(a){
  if(a.g?.players?.length)return a.g
  return a.ar.active()||a.ar.active(true)
}
export const menus={
 isMenu(act){return act!=='lib-exit'&&(managed.has(act)||handles.has(act)||act.startsWith('ex-')||act.startsWith('guide-')||act.startsWith('try-')||act.startsWith('rec-'))},
 initMenus(){
   this.stack=[]
   this.records=new Records(this)
   this.guide=new Guide(this)
   this.library=new Collection(this)
   this.rehearse=new Rehearse(this)
   this.exhibit=new Exhibit(this)
   this.managers={exhibit:this.exhibit,rehearse:this.rehearse,records:this.records,guide:this.guide,library:this.library}
   document.addEventListener('input',e=>{
     if(!e.target.matches('input[data-volume]'))return
     const el=e.target,key=el.dataset.volume
     if(!['music','effects'].includes(key))return
     this.prefs[key]=Math.max(0,Math.min(100,+el.value||0))
     el.nextElementSibling.textContent=this.prefs[key]
     this.preferences()
   })
   document.addEventListener('change',e=>{
     if(e.target.matches('input[data-volume="effects"]'))this.sound.sound('select',.62)
   })
   $('#readProgress').addEventListener('change',e=>{
     const file=e.target.files?.[0];e.target.value=''
     if(file)loadFile(this,file,true)
   })
   $('#readSave').addEventListener('change',e=>{
     const file=e.target.files?.[0];e.target.value=''
     if(file)this.importSave(file)
   })
   document.addEventListener('click',e=>{
     if(e.target.classList.contains('side-scrim'))this.act('close')
   })
 },
 renderModal(){
   if(!this.dialog)return
   if(this.managers[this.dialog])this.managers[this.dialog].render()
   else if(managed.has(this.dialog))showPanel(this)
   else if(['discover','market'].includes(this.dialog))this.table.redisplay()
 },
 openDialog(name,arg,...rest){
   this.table.erase()
   this.tip(null)
   if(this.dialog&&this.dialog!==name)this.stack.push([this.dialog,this.arg])
   this.dialog=name;this.arg=arg
   if(this.managers[name])this.managers[name].open(arg,...rest)
   else this.renderModal()
   this.lesson?.draw()
 },
 openLibrary(kind,id,gold){return this.openDialog('library',kind,id,gold)},
 closeModal(all=false){
   this.readAttempt=null
   if(this.dialog==='confirmProgress'||all)this.incomingProgress=null
   this.managers[this.dialog]?.close()
   this.dialog='';this.arg=null
   this.table?.erase()
   $('#modals').replaceChildren()
   if(all){
     for(const [name] of this.stack)this.managers[name]?.close()
     this.stack=[]
   }else if(this.stack.length){
     const [name,arg]=this.stack.pop()
     this.dialog=name;this.arg=arg
     this.renderModal()
   }
   this.lesson?.draw()
 },
 async watchReplay(g,roundIndex,which){
    const record=g?.tape?.[roundIndex]
    if(!record||!record.clashes[which]?.input||g.phase!=='end')return
    const output=replay(record,which)
    this.returnScreen={g:this.g,place:this.place,dialog:this.dialog,arg:this.arg,stack:this.stack}
    this.stack=[];this.dialog='';this.arg=null
    this.g=g
    $('#modals').replaceChildren()
    await this.combat.open(output,record,true)
 },
 exitReplay(){
   const back=this.returnScreen
   if(!back)return
   this.closeModal(true)
   this.combat.game=null;this.combat.dir=null;this.combat.replay=false
   this.returnScreen=null
   this.g=back.g;this.dialog=back.dialog;this.arg=back.arg;this.stack=back.stack
   this.change(back.place)
 },
 download(g){
    if(!g){this.toast(this.tr('尚无可导出的记录。','No game to export.'));return}
    const name=g.seed.replace(/[^a-z0-9._-]/gi,'').slice(0,35)||'local'
    saveJSON('MidnightTavern-'+name+'-'+(g.phase==='end'?'replay':'turn'+g.round)+'.json',this.ar.pack(g))
 },
 importSave(file){return loadFile(this,file,false)},
 async acceptSave(){
    if(!this.received)return
    const g=this.received;this.received=null
    this.closeModal(true)
    this.ar.save(g)
    this.saved=!!this.ar.active()
    this.returnScreen=null
    return this.act('resume',g.tutorial?'tutorial':'')
 },
 async driveMenu(act,id,button){
   if(act==='trailer'||act==='manual')return this.openDialog('exhibit',act)
   if(act.startsWith('ex-'))return this.exhibit.action(act.slice(3),id)
   if(act==='rehearse')return this.openDialog(act,+id)
   if(act.startsWith('try-'))return this.rehearse.action(act.slice(4),id)
   if(act.startsWith('rec-'))return this.records.action(act,id,button)
   if(act.startsWith('guide-'))return this.guide.action(act,id,button)
   if(managed.has(act))return this.openDialog(act,id)
   switch(act){
    case 'records':return this.openDialog('records',id||null)
    case 'guide':return this.openDialog('guide',id||'basics')
    case 'tribe':return this.openDialog('guide','tribes',+id)
    case 'readCard':{
      const [kind,n,gold]=id.split(',')
      return this.openLibrary(kind,+n,+gold===1)
    }
    case 'chooseVenue':{
      if(this.place!=='draft'||this.g.tutorial)return
      const draft=this.g,prev=this.venuePick??{number:draft.venue,manual:true,times:0}
      const next=changeVenue(draft.seed,prev,id)
      if(next===prev)return
      this.venuePick=next
      draft.venue=next.number
      this.closeModal(true)
      this.draw()
      await preload(['vista-'+next.number])
      return
    }
    case 'pref':{
       const [key,x]=id.split('/')
       if(!['mute','speed','language','cam','shake','quiet','quality','rays'].includes(key))return
       this.prefs[key]=['mute','quiet'].includes(key)?!!+x:+x
       if(key==='quality')this.temporaryLite=false
       if(key==='rays'&&this.world)this.world.rays=this.prefs.rays!==0
       this.preferences()
       this.draw()
       if(key==='quality'&&(this.place==='shop'||this.place==='battle')){
          // Keep input off the new canvas until it has a projection.
          this.busy=true
          try{
            if(this.place==='shop')await this.board()
            else await this.combat.resize()
            this.renderModal()
          }finally{this.busy=false}
       }
       return
    }
    case 'bookmark':{
      if(this.place!=='shop')return
      const marks=this.g.marks??=[]
      if(marks.includes(+id))marks.splice(marks.indexOf(+id),1)
      else marks.push(+id)
      this.save()
      this.present()
      this.renderModal()
      return
    }
    case 'jumpLog':{
       const f=this.combat.dir?.frames[+id]
       if(f){this.closeModal(true);this.combat.jump(f.beat+.057)}
       return
    }
    case 'replace':return this.enterLobby()
    case 'export':return this.download(current(this))
    case 'readSave':return $('#readSave').click()
    case 'saveProgress':return saveAll(this)
    case 'loadProgress':return $('#readProgress').click()
    case 'acceptProgress':return loadAll(this)
    case 'temporaryProgress':return loadAll(this,true)
    case 'acceptSave':return this.acceptSave()
   }
 },
 menuKey(e){
   if(!this.dialog)return false
   const d=this.dialog
   if(this.managers[d]){
     this.managers[d].key(e)
     return true
   }
   if(!managed.has(d))return false
   if(e.key==='Escape'){
     this.closeModal();e.preventDefault();return true
   }
   if(e.key==='Tab'){
     const root=$('#modals'),all=$$('button:enabled,input,select,a',root)
     const here=all.indexOf(e.target)
     if(here===-1||!e.shiftKey&&here===all.length-1||e.shiftKey&&here===0){
      e.preventDefault();all[e.shiftKey?all.length-1:0]?.focus()
     }
   }
   return true
 }
}

