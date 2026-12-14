// Every permanent marking on the little cards can be recognized in silhouette.
// Paths are shared by brass reliefs, small prints, tooltips and combat tracers.
const marks={
 hunt:'M5 5l3-2-1 6-3 8-2 2 3-14M12 3l3-1-2 6-5 11-1 2 2-10zM19 5l3-1-2 6-6 9-3 3 5-11z',
 circuit:'M3 6h6v6h7V6h5M3 18h6v-6h7v6h5M2 4h3v4H2zM2 16h3v4H2zM19 4h3v4h-3zM19 16h3v4h-3z',
 soul:'M9 2Q22 7 20 15T5 19Q1 15 7 8Q7 13 10 12Q14 9 9 2M12 13Q5 19 12 21Q18 20 12 13',
 trail:'M13 1Q17 5 16 10L20 7Q23 17 16 21Q18 17 12 12Q13 17 8 17L8 21Q2 18 4 8L7 11Z',
 graft:'M12 21V11Q13 3 22 3Q21 12 12 11M12 16Q3 17 2 7Q10 7 12 16M8 21h8',
 dues:'M2 2h12l7 7v13H2zM14 2v7h7M7 12h9M7 17h5',
 crystal:'M12 1v22M2 6l20 12M2 18L22 6M8 5l4 3 4-3M8 19l4-3 4 3M4 11l4-1-1-4M20 13l-4 1 1 4M4 13l4 1-1 4M20 11l-4-1 1-4',
 tide:'M2 13Q5 15 9 9T21 8Q16 7 15 11Q14 15 22 14M2 18q3 3 7 0q3-2 7 0q4 2 6 0',
 slip:'M2 3h9v15H2zM13 6h9v15h-9zM5 7h2M17 17h2',
 hatch:'M3 15Q5 3 12 2Q19 3 21 15Q21 22 12 22Q3 22 3 15M4 12l4 2 3-4 5 6 5-4',
 rally:'M3 9h5l11-6v15L8 14H3ZM7 14l1 6 5 1-2-6M22 9v4',
 welcome:'M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4zM16 5v3m0 3v2m0 3v3M6 12l2 2 4-4',
 S:'M12 2l9 3v6q0 7-9 11Q3 18 3 11V5ZM12 3v17',
 T:'M3 21V3h4v5h3V3h4v5h3V3h4v18h-6v-5a3 3 0 0 0-6 0v5z',
 R:'M7 8V3L2 8l5 5V8h9a5 5 0 1 1 0 10H7',
 D:'M3 4l8 8-8 8M13 4l8 8-8 8',
 X:'M2 5q9 8 18-3l-2 5 4 2Q13 16 2 5M2 13q9 8 18-3l-2 5 4 2q-9 7-20-4',
 V:'M7 3Q4 8 4 11Q4 20 12 20Q20 20 20 11Q20 8 17 3L15 12H9ZM9 20l-1 2M15 20l1 2',
 death:'M8 17Q3 16 3 10Q4 2 12 2Q20 2 21 10Q21 16 16 17V21H8ZM7 10l3 1v2H7ZM17 10l-3 1v2h3ZM12 17v4',
 play:'M12 2Q12 10 22 12Q12 13 12 22Q10 13 2 12Q10 10 12 2',
 attack:'M4 20L19 5M7 5h12v12'
}
const cache={}
export function drawSymbol(c,key,x,y,r,color='#ffedaa',w=2.1){
 const shape=marks[key]
 if(!shape)return
 c.save()
 c.translate(x,y);c.scale(r/12,r/12);c.translate(-12,-12)
 c.lineCap='round';c.lineJoin='round';c.strokeStyle=c.fillStyle=color;c.lineWidth=w
 const p=cache[key]??=new Path2D(shape)
 if(key==='hunt'||key==='trail'||key==='play')c.fill(p)
 c.stroke(p)
 c.restore()
}
export function iconMark(key,size=22){
 if(!marks[key])return ''
 return '<svg aria-hidden="true" viewBox="0 0 24 24" width="'+size+'" height="'+size+'" class="mark-glyph"><path d="'+marks[key]+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
}
export const hue={
 hunt:'#ffc456',circuit:'#4bf3fc',soul:'#c3f777',trail:'#ff8953',graft:'#a2fe83',dues:'#ff719b',crystal:'#8aceff',tide:'#31ffdc',slip:'#ff504b',hatch:'#edb5ff',rally:'#cdee46',welcome:'#ffc779',death:'#daaafa',play:'#ffce72',
 S:'#83ebff',T:'#e3eefa',R:'#e5a9ff',D:'#6dfff9',V:'#abff63',X:'#ff9063'
}
export function completed(op,card,d){
 return op==='trail'&&card.fired||op==='slip'&&card.slipped||op==='soul'&&card.drySoul||op==='rally'&&card.cheers>=d.mark.charges
}

