// File pickers and confirmation belong to the UI. The progress codec only
// accepts verified game records. A file never supplies executable UI text.
import {exportProgress,readProgress,commitProgress,isProgress,MAX_PROGRESS_BYTES} from './progress.js'
import {training} from './lesson.js'
import {$} from './ui/dom.js'
const iso=()=>new Date().toISOString().slice(0,19).replace('T','-').replaceAll(':','')
export function saveJSON(name,text){
 const url=URL.createObjectURL(new Blob([text],{type:'application/json'}))
 const link=document.createElement('a')
 link.href=url;link.download=name
 document.body.append(link)
 try{link.click()}finally{
   link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
}
export function saveAll(a){
 try{
   const json=exportProgress(a)
   saveJSON('MidnightTavern-Progress-'+iso()+'Z.json',json)
   a.toast(a.tr('已生成全部进度文件。请保管下载的 JSON。','Progress ready. Keep the downloaded JSON file.'),3800)
 }catch{
   a.toast(a.tr('无法生成全部进度文件。本机进度未变，可先单独导出对局。','Backup unavailable. Local progress is unchanged. You can still export a single match.'),5000)
 }
}
export async function loadFile(a,file,all){
 const attempt=a.readAttempt=Symbol()
 const dialog=a.dialog
 try{
   if(!file.size||file.size>MAX_PROGRESS_BYTES)throw Error('size')
   const text=(await file.text()).replace(/^\uFEFF/,'')
   if(a.readAttempt!==attempt||a.dialog!==dialog)return
   if(isProgress(text)){
      const preview=readProgress(text)
      a.incomingProgress={preview,error:''}
      a.openDialog('confirmProgress')
      $('[data-act="close"]',$('#modals'))?.focus({preventScroll:true})
      return
   }
   if(file.size>524288)throw Error('size')
   const data=a.ar.unpack(text)
   if(all){
      a.toast(a.tr('这是单局存档。请在“单局存档”一栏选择“导入”。','This file holds one match. Choose Import next to Single match.'),4900)
      return
   }
   if(data.phase==='end'){
      a.closeModal(true)
      const key=a.ar.finish(data,{imported:true})
      a.saved=!!a.ar.active()
      a.draw()
      a.openDialog('records',key)
   }else{
      a.received=data
      if(a.ar.active(data.tutorial))a.openDialog('saveFile')
      else await a.acceptSave()
   }
 }catch{
    a.toast(all?a.tr('这份进度文件无效或不完整。本机进度未变。','Invalid or incomplete progress file. Local progress is unchanged.'):
         a.tr('没有读取这份文件。请使用未损坏的《零时酒馆》存档。','Could not load this file. Select a valid Midnight Tavern game.'),4800)
 }
}
export async function loadAll(a,temporary=false){
 const request=a.incomingProgress
 if(!request||a.dialog!=='confirmProgress')return
 const {preview}=request
 if(temporary&&request.error!=='storage')return
 try{
    commitProgress(a,preview,{temporary})
 }catch(e){
    request.error=['storage','rollback'].includes(e.code)?e.code:'invalid'
    a.renderModal()
    $('#progress-warning')?.scrollIntoView({block:'nearest'})
    return
 }
 a.busy=true
 try{
    a.closeModal(true)
    a.incomingProgress=null;a.received=null;a.readAttempt=null
    a.returnScreen=null;a.combat.replay=false
    a.combat.reset();a.combat.game=null;a.combat.dir=null
    a.venuePick=null;a.choice=null;a.g=null
    a.lesson.congrats=false
    a.foyer.dismiss(true);a.foyer.release();a.foyer.deck.reset()
    a.sound.gains()
    if(a.world)a.world.rays=a.prefs.rays!==0
    a.change('home')
    const draft=preview.draft
    if(draft){
       // A hero selection is not a confirmed game. Preserve it without
       // replacing a saved round until the player enters the tavern.
       try{
          await a.newGame(draft.tutorial?training:draft)
          if(a.place==='draft'){
            a.venuePick={...draft.venuePick}
            a.choice=draft.choice
            if(draft.tutorial)a.g.step=draft.choice==null?0:1
            a.draw()
          }
       }catch{
          a.toast(a.tr('进度已载入。英雄选择画面暂时无法打开。','Progress loaded. The hero selection could not be opened.'),5200)
          return
       }
    }
    a.toast(temporary?a.tr('已仅在当前窗口加载。离开前请再次保存全部进度。','Loaded in this window only. Save all progress before leaving.'):
      a.tr('已加载全部进度。','All progress loaded.'),temporary?6500:3300)
 }finally{a.busy=false}
}

