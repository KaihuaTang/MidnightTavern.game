const line={
 back:'M21 12H3m8-8-8 8 8 8',
 arrow:'M3 12h18m-8-8 8 8-8 8',
 chevron:'m8 4 8 8-8 8',left:'m16 4-8 8 8 8',
 down:'m4 8 8 8 8-8',
 close:'M5 5l14 14M19 5 5 19',
 check:'m3 13 6 6L21 5',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 fullscreen:'M9 3H3v6M15 3h6v6M3 15v6h6M21 15v6h-6',
 restore:'M3 9h6V3m6 0v6h6M9 21v-6H3m18 0h-6v6',
 audio:'M3 8h4l5-5v18l-5-5H3zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
 mute:'M3 8h4l5-5v18l-5-5H3zM16 9l6 6m0-6-6 6',
 sliders:'M2 5h8m-3-2v4m0 5h15m-5-2v4M2 19h20M9 17v4M12 5h10M2 12h3',
 language:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0ZM2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z',
 settings:'m9.5 2-.6 2.7-2 .9-2.4-1.1-2.4 4L4.4 10l-.1 3-2.2 1.6 2.4 4 2.6-1 1.9 1 .5 3h5l.6-3 2-1 2.5 1 2.3-4-2.2-1.7v-2.7L22 8.5l-2.4-4-2.5 1.1-2-.9-.6-2.7ZM15.6 12a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 1 1 7.2 0Z',
 cards:'M9 3h12v17H9zM6 5l-4 1 3 15 3-.7M15 7l3 4-3 4-3-4z',
 book:'M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2Zm0 0v15M5 8l4 1m-4 3 4 1',
 history:'M2 9a10 10 0 1 1 .7 8M2 4v5h5m5-3v6l4 2',
 replay:'M4 7a10 10 0 1 1-1 8m1-13v5h5m1 1 6 4-6 4z',
 trophy:'M7 3h10v6c0 5-2 7-5 7s-5-2-5-7zM7 6H3q0 7 5 7m9-7h4q0 7-5 7M12 16v5m-5 0h10',
 home:'M2 11 12 2l10 9M5 10v11h5v-6h4v6h5V10',
 bag:'M4 7h16l2 14H2zM8 10V6a4 4 0 0 1 8 0v4',
 roller:'M21 10a9 9 0 0 0-16-4L3 9m0-6v6h6m-6 5a9 9 0 0 0 16 4l2-3m0 6v-6h-6',
 freeze:'M12 2v20M9 4l3 3 3-3m-6 16 3-3 3 3M3 7l18 10M4 11l4-1-1-4m10 12-1-4 4-1M3 17 21 7M7 18l1-4-4-1m16-2-4-1 1-4',
 up:'M4 18l8-8 8 8M4 11l8-8 8 8',
 shop:'M3 9l2-6h14l2 6M2 9q2 6 5 1 2 5 5 0 2 5 5 0 2 5 5-1M4 13v8h16v-8m-10 8v-6h4v6',
 sell:'M2 4h12l8 8-9 9L2 10zm6 4a1 1 0 1 1-2 0 1 1 0 1 1 2 0Z',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2 6 6 6',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 list:'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',
 shake:'M7 4h10v16H7zM4 7l-1 2 1 3-1 3 1 2M20 7l1 2-1 3 1 3-1 2M11 17h2',
 camera:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v6m0-10v.5',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 5 2l-2 2v1m0 3v.2',
 copy:'M8 8h13v13H8zM5 16H3V3h13v2',
 dice:'m2 8 14-6 6 14-14 6zm6 2 .2.1m3.8 2 .2.1M16 14l.2.1',
 pin:'M19 9q0 5-7 13Q5 14 5 9a7 7 0 1 1 14 0Zm-5 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
 download:'M12 2v13m-5-5 5 5 5-5M3 16v5h18v-5',upload:'M12 15V2M7 7l5-5 5 5M3 16v5h18v-5',
 battle:'M19 3 9 13l2 2L21 5V3ZM5 3l6 6M4 14l6 6m-3-3-4 4m11-1 6-6m-5-2 6 9m-7-6 3 2',
 eye:'M2 12Q12-2 22 12 12 26 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 flip:'m19 4 3 3-3 3M2 7h20M5 14l-3 3 3 3m-3-3h20',
 people:'M14 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM3 20c0-9 14-9 14 0ZM17 4q6 3 0 7m1 3q4 1 4 6',
 lock:'M5 10h14v11H5zM8 10V6a4 4 0 1 1 8 0v4m-4 4v3',
 time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 5v7l5 3',
 drop:'M2 11l10 9 10-9M12 2v18',
 hand:'M3 8l3 1 2 4V5a1.4 1.4 0 0 1 3 0v6-8a1.4 1.4 0 0 1 3 0v8-6a1.4 1.4 0 0 1 3 0v7-5a1.4 1.4 0 1 1 3 0v7q0 7-7 7h-2c-4 0-6-6-8-13Z',
 medal:'M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM7 14 5 22l7-3 7 3-2-8m-5-8v5m-2-3 2-2',
 spark:'M12 1 15 9 23 12 15 15 12 23 9 15 1 12 9 9Z',
 filter:'M2 4h20l-8 9v6l-4 2v-8z',
 exit:'M10 4H3v16h7m-1-8h13m-6-6 6 6-6 6'
}
const solid={
 star:'M12 1 15.4 8.2 23 9.2 17.5 14.7 18.8 22 12 18.4 5.2 22 6.5 14.7 1 9.2 8.6 8.2Z',
 pulse:'M13 1 3 14h7l-1 9 12-14h-8l3-8Z',pause:'M5 3h5v18H5zM14 3h5v18h-5z',
 next:'M3 3l14 9-14 9zM18 3h3v18h-3z',play:'m5 2 16 10L5 22Z',
 fast:'M1 4l10 8-10 8zm11 0 10 8-10 8z',
 heart:'M12 22C-9 7 7-2 12 6 17-2 33 7 12 22Z',
 armor:'M12 1 22 5v6q-1 8-10 12Q3 19 2 11V5z',
 shine:'M12 0c1.1 8.5 3.8 11 12 12-8.2.8-10.9 3-12 12C11 15.1 8 13 0 12c8-1 11-3.5 12-12Z',
 cat:'M3 2l6 4 3-.6 3 .6 6-4v9q3 3 0 7l-4 3-5 1-5-1-4-3q-3-4 0-7zM5 11q1 6 6 5-2-5-6-5Zm14 0q-4 0-6 5 5 1 6-5Z',
 diamond:'M12 1 21 12 12 23 3 12Z'
}
export function icon(name,size=24,cls=''){
 const d=solid[name]||line[name]
 if(!d)throw Error('Unknown icon '+name)
 const style=solid[name]?'fill="currentColor" fill-rule="evenodd"':'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'
 return '<svg aria-hidden="true" class="ic '+cls+'" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" '+style+'><path d="'+d+'"/></svg>'
}
export function coin(n,cls=''){
 return '<span class="coin '+cls+'">'+(n==null?icon('shine',14):n)+'</span>'
}
