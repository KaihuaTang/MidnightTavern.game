// The handbook, practice table and match archive share the station's top rail.
import './reference.css'
import {art} from '../assets.js'
import {icon} from './icons.js'
import {btn,esc} from './dom.js'

export const pressed=on=>'aria-pressed="'+on+'"'
export const label=s=>'aria-label="'+esc(s)+'" title="'+esc(s)+'"'

export function rail(l,back,title,index,nav='',tools=''){
 const name=l?'Back':'返回'
 return '<header class="ref-rail'+(nav?' tabbed':'')+'">'+btn(back,icon('back',26),'tool',null,label(name))+
   '<div class="ref-title"><span aria-hidden="true">MT–79 &nbsp;/&nbsp; '+index+'</span><h1>'+title+'</h1></div>'+
   (nav?'<nav aria-label="'+title+'">'+nav+'</nav>':'<div class="stretch"></div>')+tools+
   btn('language',icon('language',22)+(l?'中文':'EN'),'tool lang',null,label(l?'Switch to Chinese':'切换到英文'))+'</header>'
}
export function room(cls,title,content,scene='foyer/terminus',style=''){
 return '<section class="ref-room '+cls+'" role="dialog" aria-modal="true" aria-label="'+title+
   '" style="--ref-scene:url('+art(scene)+');--ref-iron:url('+art('iron-door')+');'+style+'">'+content+'</section>'
}
