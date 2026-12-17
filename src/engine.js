import {ferry} from './ferry.js'
import {palettes, rng} from './palette.js'
import {people} from './bank.js'
import {current,life} from './river.js'
import {position,changeStyle} from './audio.js'

function sheet(w,h){
  const v=document.createElement('canvas')
  v.width=w;v.height=h
  return v.getContext('2d')
}
const clamp=(x,a,b)=>Math.min(b,Math.max(x,a)), sin=Math.sin
const smooth=t=>t*t*(3-2*t)

export function engine(canvas,update){
  const view=canvas.getContext('2d',{alpha:false})
  const worker=new Worker(new URL('./worker.js',import.meta.url),{type:'module'})
  const cache=new Map(), masks=new Map(), history=[],future=[]
  const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<700
  const q=mobile?.84:clamp(Math.round(innerWidth*devicePixelRatio/150)/10,1,1.7)
  const memory=mobile?94:260
  let jobs=[0,1,4,11,8,7,6,5,3,10,9,2],busy=false
  let retract=0,retreatAt=0,openingFront=0
  let base=0,desired=0,brush=1,transition,elapsed=0,opening=true,auto=false,next=0,quality=1
  let cx=810,cy=450,zoom=1,scaleX,scaleY,left,top,frame=0
  const layer=sheet(1,1)
  function resize(){
    const dpr=Math.min(devicePixelRatio,Math.sqrt((mobile?1850000:4400000)/(innerWidth*innerHeight)))*quality
    canvas.width=layer.canvas.width=Math.round(innerWidth*dpr)
    canvas.height=layer.canvas.height=Math.round(innerHeight*dpr)
  }
  resize();let resizing=false
  addEventListener('resize',()=>{resizing=true})
  function pump(){
    if(busy||!jobs.length)return
    const s=jobs.shift()
    if(cache.has(s)){pump();return}
    busy=true
    worker.postMessage({s,q:s===2?Math.min(q,1.15):q})
  }
  function request(s) {
    if(!cache.has(s)){jobs=jobs.filter(id=>id!==s);jobs.unshift(s);pump()}
  }
  function trim(){
    let mb=0
    for(const {back} of cache.values())mb+=back.width*back.height*8.3e-6
    for(const [s,p] of cache){
      if(mb<memory)break
      if([base,desired,brush,transition?.to].includes(s)||masks.has(s))continue
      mb-=p.back.width*p.back.height*8.3e-6
      p.back.close();p.car.close();p.front.close()
      cache.delete(s)
    }
  }
  worker.onmessage=({data})=>{
    busy=false;cache.set(data.s,data)
    if(data.s===0&&!frame){frame=performance.now();draw(frame)}
    trim()
    setTimeout(pump,55)
  }
  pump()
  // A pigment front with nested turbulent eddies. Values are arrival times,
  // computed once in world coordinates; motion through it stays independent.
  const field=sheet(600,297),pixels=field.createImageData(600,297)
  const lag=new Float32Array(600*297),r=rng(122)
  const rings=lag.slice(),folds=lag.slice(),tide=lag.slice()
  for(let j=0,k=0;j<297;j++)for(let i=0;i<600;i++,k++){
    const x=i/600,y=j/297,dx=x-.49,dy=y-.54
    const radius=Math.hypot(dx,dy*.54)
    lag[k]=x+.067*sin(y*7+3*x)+.03*sin(y*18+x*9)+.011*sin(y*49)+.008*sin(x*52+y*59)+.022*r()+.065*sin(31*radius+Math.atan2(dy,dx)*2)*Math.exp(-4*radius)
    const u=x-.61,v=(y-.21)*.495
    const rad=Math.hypot(u,v)
    rings[k]=rad*1.31+.034*sin(12*Math.atan2(v,u)+21*rad)+.017*r()
    folds[k]=.76*y+.24*x+.065*Math.abs(sin(x*18))+.008*r()
    tide[k]=1-y+.075*sin(17*x+y*8)+.036*sin(x*43-y*21)+.022*r()
  }
  const fields=[lag,lag,tide,folds,folds,folds,lag,rings,folds,rings,tide,rings]
  let front=0
  function wave(progress,flip,values=lag){
    front=progress
    const v=progress*1.36-.18,d=pixels.data
    for(let i=0;i<lag.length;i++)d[4*i+3]=(v-(flip?1-values[i]:values[i]))*4400+130
    field.putImageData(pixels,0,0)
  }

  function stopIntro(){
    if(opening&&openingFront>.001){
      retract=openingFront
      retreatAt=elapsed
    }
    opening=false
    auto=false
  }
  function select(s,play=false){
    stopIntro();auto=play;desired=s
    request(s)
    update(s,auto)
    changeStyle(s)
    next=elapsed+8
  }
  function play(){
    auto=!auto
    if(auto){
      touring=!matchMedia('(prefers-reduced-motion: reduce)').matches
      tourStart=elapsed
      select((desired+1)%12,true)
    }
    else update(desired,false)
  }

  // Strokes are stored independently per medium, anchored to the landscape.
  function choose(s){brush=s;request(s)}
  function snapshot(){
    const state=[]
    for(const [s,c] of masks){
      const a=sheet(800,396)
      a.drawImage(c.canvas,0,0)
      a.area=c.area?.slice()
      state.push([s,a])
    }
    return state
  }
  function begin(){
    stopIntro();future.length=0
    history.push(snapshot())
    if(history.length>8)history.shift()
  }
  function clear(){begin();masks.clear();trim()}
  function rewind(from,to){
    if(from.length){
      to.push(snapshot())
      masks.clear()
      for(const [s,c] of from.pop()){masks.set(s,c);request(s)}
    }
  }
  const undo=()=>rewind(history,future),redo=()=>rewind(future,history)
  function point(x,y){
    return [left+x*canvas.width/innerWidth/scaleX,top+y*canvas.height/innerHeight/scaleY]
  }
  // Scatter pigment around the tip once. Rescaling the stamp preserves its bristles.
  const tips={}
  for(const mode of ['paint','erase','mix']){
    const tip=sheet(160,160), image=tip.createImageData(160,160)
    for(let j=0;j<160;j++)for(let i=0;i<160;i++){
      const x=i-80,y=j-80
      let d=Math.hypot(x,y)/80
      if(mode==='paint')d+=.035*sin(x*.68+y*.19)+.018*sin(y*1.32)+.095*(r()-.5)
      image.data[4*(i+j*160)+3]=255*smooth(clamp((1-d)/(mode==='mix'?.9:.48),0,1))
    }
    tip.putImageData(image,0,0);tips[mode]=tip.canvas
  }
  function paint(x,y,size,mode){
    const [u,v]=point(x,y),a=(u+200)*.4,b=v*.4,rad=size*canvas.width/innerWidth/scaleX*.4
    if(!masks.has(brush)&&mode!=='erase')masks.set(brush,sheet(800,396))
    if(mode!=='erase'){
      const top=masks.get(brush)
      masks.delete(brush);masks.set(brush,top)
    }
    for(const [s,c] of masks){
      const add=mode!=='erase'&&s===brush
      if(!add&&mode==='mix')continue
      if(add){
        const [l,t,r,h]=c.area||[800,396,0,0]
        c.area=[Math.min(l,a-rad),Math.min(t,b-rad),Math.max(r,a+rad),Math.max(h,b+rad)]
      }
      c.globalCompositeOperation=add?'source-over':'destination-out'
      c.globalAlpha=mode==='mix'?.155:1
      c.drawImage(tips[mode],a-rad,b-rad,rad*2,rad*2)
    }
  }
  let touring=false,tourStart=0
  function takeControl(){touring=false}
  function pan(x,y){
    takeControl()
    cx-=x*canvas.width/innerWidth/scaleX
    cy-=y*canvas.height/innerHeight/scaleY
  }
  function magnify(x,y,k){
    takeControl()
    const [a,b]=point(x,y),old=zoom
    zoom=clamp(zoom*k,1,3.3)
    cx+=(a-cx)*(1-old/zoom);cy+=(b-cy)*(1-old/zoom)
  }
  function home(){takeControl();cx=810;cy=450;zoom=1}

  function render(s,mask,t,X,gust){
    const plate=cache.get(s)
    if(!plate)return
    const {back,car,front:plants}=plate
    const c=mask?layer:view,p=palettes[s]
    let rect
    if(mask?.area){
      const [l,u,r,d]=mask.area
      const a=Math.max(0,Math.floor((l*2.5-202-left)*scaleX)), b=Math.max(0,Math.floor((u*2.5-2-top)*scaleY))
      const w=Math.min(canvas.width,Math.ceil((r*2.5-198-left)*scaleX))-a, h=Math.min(canvas.height,Math.ceil((d*2.5+2-top)*scaleY))-b
      if(w<=0||h<=0)return
      rect=[a,b,w,h]
      c.save();c.resetTransform();c.beginPath();c.rect(...rect);c.clip()
    }
    c.setTransform(scaleX,0,0,scaleY,-left*scaleX,-top*scaleY)
    c.imageSmoothingEnabled=s!==4
    const hz=s===9?10:s===4?14:s===5?20:0
    const time=hz?Math.floor(t*hz)/hz:t
    const x=X+(time-t)*66
    c.drawImage(back,-200,0,2000,990)
    // Flow carried by the current is independent of the pigment field.
    const dy=s===4?8:6
    for(let y=652;y<Math.min(946,top+canvas.height/scaleY);y+=dy){
      if(y+dy<top)continue
      const wave=sin(time*1.66+y*.28)+sin(time*1.37+y*.07)
      const shift=wave*(2+(y-650)*.015)
      c.drawImage(back,0,y*back.height/990,back.width,dy*back.height/990,-200+shift,y,2000,dy)
    }
    const trains=[x-1740,x,x+1740].filter(a=>a>-650&&a<2190)
    current(c,p,s,time,car,trains)
    ferry(c,p,s,time)
    for(const a of trains)c.drawImage(car,a-356,405+sin(time*15)*.43,800,160)
    c.save()
    const drift=sin(time*.84)*1.4+gust*2
    c.transform(1,-.0008*sin(time),-drift/900,1,drift,0)
    // The centre of the foreground plate is transparent. Composite the two banks separately.
    for(const [start,width] of [[0,910],[1430,570]]){
      if(left>start+width-200||left+canvas.width/scaleX<start-200)continue
      c.drawImage(plants,start*plants.width/2000,0,width*plants.width/2000,plants.height,start-200,0,width,990)
    }
    c.restore()
    if(!mask?.area||mask.area[0]<245&&mask.area[3]>226)people(c,p,s,time)
    life(c,p,s,time,gust)
    if(mask){
      c.imageSmoothingEnabled=true
      c.globalCompositeOperation='destination-in'
      c.drawImage(mask.canvas,-200,0,2000,990)
      c.globalCompositeOperation='source-over'
      view.resetTransform()
      if(rect){c.restore();view.drawImage(c.canvas,...rect,...rect)}
      else {
        // The fresh pigment pulls into long ribbons as the wet edge advances.
        const w=c.canvas.width,h=c.canvas.height
        const bend=Math.min(1,Math.max(0,Math.min(front,1-front)*7))
        for(let y=0;y<h;y+=4){
          const z=(top+y/scaleY)*.038
          const d=bend*scaleX*(sin(z+t*4)*3+sin(.34*z-t*2)*6)
          view.drawImage(c.canvas,0,y,w,4,Math.round(d),y,w,4)
        }
      }
    }
  }
  let prev=0,cost=0,n=0,first=true,framed=0
  function draw(now){
    requestAnimationFrame(draw)
    if(document.hidden){prev=0;return}
    if(prev&&now-prev<1000/(mobile?32:61)-.8)return
    const dt=prev?Math.min(.13,(now-prev)/1000):0
    prev=now;elapsed+=dt
    const start=performance.now()
    if(resizing){resize();resizing=false}
    const t=elapsed
    if(auto&&t>next&&!transition&&cache.has(desired))select((desired+1)%12,true)
    if(!transition&&!retract&&base!==desired&&cache.has(desired))transition={to:desired,start:t,flip:desired<base}
    if(transition&&t-transition.start>=1.72){
      base=transition.to;transition=null;trim()
    }
    // Slow travelling shots alternate between the ridge, waterfront and bridge.
    if(touring&&auto){
      const shots=[[1.39,1080,393],[1.72,476,621],[1.26,802,424],[1.62,1100,533]]
      const [k,u,v]=shots[Math.floor((t-tourStart)/8)%shots.length]
      const ease=1-Math.exp(-dt*.48)
      zoom+=(k-zoom)*ease;cx+=(u-cx)*ease;cy+=(v-cy)*ease
    }
    const intro=smooth(clamp(t/9.5,0,1))
    const a=canvas.width/canvas.height
    const h=(a<1?977:900)/(zoom*(1+(a<1?.015:.055)*(1-intro)))
    const w=Math.min(Math.max(a,a>=1.25?Math.min(1.68,a*1.06):a)*h,1980/zoom)
    const x0=(a<1?893:800)+(cx-810)-(a<1?-5:47)*(1-intro)+5*sin(.23*t)
    left=clamp(x0-w/2,-195,1795-w)
    top=clamp(cy-h*.5-19*(1-intro)+3*sin(.28*t)+(a<1?39:0),0,986-h)
    if(!auto||!touring){
      cx+=left+w/2-x0
      cy+=top+h/2-(cy-19*(1-intro)+3*sin(.28*t)+(a<1?39:0))
    }
    scaleX=canvas.width/w;scaleY=canvas.height/h
    const X=((t*66+680)%1740)-70
    const gust=smooth(clamp((t-3.2)/4,0,1))
    position(X)
    render(base,null,t,X,gust)
    if(transition){
      wave(smooth((t-transition.start)/1.72),transition.flip,fields[transition.to])
      render(transition.to,field,t,X,gust)
    }else if(opening&&cache.has(1)&&t>4.1&&t<9.7){
      const u=(t-4.1)/5.6
      openingFront=.665*sin(u*Math.PI)**2
      wave(openingFront,false)
      render(1,field,t,X,gust)
    }else if(retract){
      const u=clamp((elapsed-retreatAt)/.55,0,1)
      wave(retract*(1-smooth(u)),false)
      render(1,field,t,X,gust)
      if(u>=1)retract=0
    }else openingFront=0
    for(const [s,c] of masks)render(s,c,t,X,gust)
    if(first){first=false;canvas.classList.add('ready')}
    framed+=dt;cost+=performance.now()-start
    if(++n===80){
      if((cost/n>29||framed/n>.055)&&quality>(mobile?.7:.88)){quality*=.85;resizing=true}
      else if(framed/n<.032&&cost/n<14&&quality<1){quality=Math.min(1,quality/.85);resizing=true}
      cost=n=framed=0
    }
  }
  return {select,play,choose,begin,paint,clear,undo,redo,pan,magnify,home,stopIntro,
    get state(){return {base,desired,auto,elapsed,zoom,quality,ready:[...cache.keys()],painted:[...masks.keys()],transition:transition?.to}}}
}
