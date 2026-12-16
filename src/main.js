import {engine} from './engine.js'
import {sound} from './audio.js'
import {icon,token} from './buttons.js'
import {titles,rng} from './palette.js'
const $=id=>document.getElementById(id), canvas=$('world'),main=document.querySelector('main'), dialog=document.querySelector('dialog')
let style=0, painting=false, tool='paint',ink=1, audio=false,timer
const world=engine(canvas,(s,auto)=>{style=s;icon('auto',auto?'pause':'auto');label('auto',auto?'暂停演出':'自动演出');show()})
if(import.meta.env.DEV)window.world=world
const grain=document.createElement('canvas'),r=rng(5032)
grain.width=grain.height=300
const ctx=grain.getContext('2d'),pix=ctx.createImageData(300,300)
for(let i=0;i<pix.data.length;i+=4){
  pix.data[i]=pix.data[i+1]=pix.data[i+2]=r()*255
  pix.data[i+3]=255
}
ctx.putImageData(pix,0,0)
$('paper').style.backgroundImage='url('+grain.toDataURL()+')'
function label(id,txt){$(id).setAttribute('aria-label',txt)}
function toast(msg){
  $('notice').textContent=msg;$('notice').classList.add('on')
  clearTimeout(timer);timer=setTimeout(()=>$('notice').classList.remove('on'),1600)
}
function bind(id,fn){
  icon(id)
  $(id).onclick=fn
}
function show(){
  const s=painting?ink:style
  document.querySelector('b').textContent=titles[s][0]
  document.querySelector('#caption small').textContent=titles[s][1]
  Array.from($('styles').children).forEach((b,i)=>{
    b.classList.toggle('active',s===i)
    b.setAttribute('aria-pressed',s===i)
    if(i===s&&$('styles').scrollWidth>$('styles').clientWidth)b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})
  })
}
function choose(i){
  i=(i+12)%12
  if(painting){ink=i;world.choose(i);if(tool==='erase')mode('paint');show();toast(titles[ink][0])}
  else world.select(i)
}
titles.forEach(([name],i)=>{
  const button=document.createElement('button')
  button.append(token(i))
  button.setAttribute('aria-label',name)
  button.onclick=()=>choose(i)
  $('styles').append(button)
})
show()
bind('prev',()=>choose(style-1))
bind('next',()=>choose(style+1))
bind('auto',()=>{if(painting)toggle();world.play()})
bind('audio',()=>{
  audio=!audio
  sound(audio);label('audio',audio?'关闭声音':'开启声音');$('audio').setAttribute('aria-pressed',audio)
})
bind('save',()=>{
  if(!canvas.classList.contains('ready'))return
  const a=document.createElement('a')
  a.download='万象-'+titles[style][0]+'-'+Date.now()+'.png'
  a.href=canvas.toDataURL('image/png');a.click()
  toast('已生成画作')
})
bind('full',async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()
    else main.classList.toggle('zen')
  }catch{main.classList.toggle('zen')}
})
document.onfullscreenchange=()=>{
  const full=!!document.fullscreenElement
  icon('full',full?'exit':'full');label('full',full?'退出全屏':'全屏')
}
bind('help',()=>dialog.showModal())
bind('close',()=>dialog.close())
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
function mode(m){
  tool=m
  for(const id of ['paint','mix','erase'])$(id).classList.toggle('active',tool===id)
}
function toggle(){
  painting=!painting
  if(painting){
    world.select(style)
    ink=style===ink?(style+1)%12:ink
    world.choose(ink);mode('paint')
    toast('世界画笔 · '+titles[ink][0])
  }
  $('tools').hidden=!painting;$('caption').hidden=painting
  $('brush').classList.toggle('active',painting)
  label('brush',painting?'完成绘制':'世界画笔')
  canvas.classList.toggle('drawing',painting)
  $('cursor').style.display='none'
  show()
}
bind('brush',toggle)
for(const id of ['paint','mix','erase'])$(id).onclick=()=>mode(id)
bind('reset',world.clear)
bind('undo',world.undo)

const touches=new Map()
let moved=false,lastTap=0,pinching=false
function stroke(x,y) {world.paint(x,y,+$('size').value,tool)}
function cursor(e){
  if(!painting||e.pointerType==='touch')return
  Object.assign($('cursor').style,{display:'block',left:e.clientX+'px',top:e.clientY+'px',width:$('size').value*2+'px',height:$('size').value*2+'px'})
}
canvas.onpointerdown=e=>{
  if(!canvas.classList.contains("ready"))return
  canvas.setPointerCapture(e.pointerId)
  touches.set(e.pointerId,[e.clientX,e.clientY])
  moved=touches.size>1;pinching=moved
  cursor(e)
  if(painting&&touches.size===1){world.begin();stroke(e.clientX,e.clientY)}
  if(painting&&touches.size===2)world.undo()
}
canvas.onpointermove=e=>{
  cursor(e)
  if(!touches.has(e.pointerId))return
  const [px,py]=touches.get(e.pointerId),x=e.clientX,y=e.clientY
  const d=Math.hypot(x-px,y-py)
  if(!moved&&d<3)return
  moved=true
  touches.set(e.pointerId,[x,y])
  if(touches.size>1){
    const [a,b]=[...touches].find(([id])=>id!==e.pointerId)[1]
    world.magnify((x+a)/2,(y+b)/2,Math.hypot(x-a,y-b)/Math.max(1,Math.hypot(px-a,py-b)))
    world.pan((x-px)/2,(y-py)/2)
  }else if(painting&&!pinching){
    const n=Math.ceil(d/($('size').value*.18))
    for(let j=1;j<=n;j++)stroke(px+(x-px)*j/n,py+(y-py)*j/n)
  }else world.pan(x-px,y-py)
}
canvas.onpointerleave=()=>$('cursor').style.display='none'
canvas.onpointercancel=e=>touches.delete(e.pointerId)
canvas.onpointerup=e=>{
  touches.delete(e.pointerId)
  if(!moved&&!painting){
    if(performance.now()-lastTap<350)world.home()
    main.classList.toggle('zen')
    lastTap=performance.now()
  }
}
canvas.onwheel=e=>{e.preventDefault();if(!canvas.classList.contains("ready"))return;world.magnify(e.clientX,e.clientY,Math.exp(-e.deltaY*.0012))}
document.onkeydown=e=>{
  if(dialog.open)return
  if(e.key==='Escape'){if(painting)toggle();main.classList.remove('zen')}
  if(e.target.tagName==='INPUT')return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft')choose((painting?ink:style)+(e.key==='ArrowRight'?1:-1))
  if(e.code==='Space'){e.preventDefault();$('auto').click()}
  if(e.code==='KeyB')toggle()
  if(e.code==='KeyZ'&&(e.ctrlKey||e.metaKey)){e.preventDefault();world.undo()}
  if(e.code==='KeyH')main.classList.toggle('zen')
}
