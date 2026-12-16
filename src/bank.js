// The river walk is laid out on a perspective curve. Distances along the
// verge drive stone courses, timber heights and the pace of the walkers.
const edge = x => 604 + .18 * (x+100) + .00048 * (x+100)**2
const size = x => .62 + (x+150)*.00114
const tau = 2 * Math.PI
const outlines = new Map()

function atelier(c,p,s) {
  c.lineCap = (s===4||s===8) ? 'butt' : 'round'
  c.lineJoin = s===4 ? 'miter' : 'round'
  const weight = [.94,.8,.44,.68,1.2,.45,.9,1.8,.73,.4,.65,.28][s]
  function finish(f,l,w=1) {
    if(f) {c.fillStyle=f; c.fill()}
    if(l){c.strokeStyle=l; c.lineWidth=w*weight; c.stroke()}
  }
  function poly(a,f,l,w) {
    c.beginPath();c.moveTo(a[0],a[1])
    for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1])
    if(f)c.closePath()
    finish(f,l,w)
  }
  const line=(a,l=p.ink,w=1)=>poly(a,null,l,w)
  function oval(x,y,a,b,f,l,w=1,angle=0) {
    c.beginPath();c.ellipse(x,y,a,b,angle,0,tau);finish(f,l,w)
  }
  function path(d,f,l,w=1) {
    // Outlines are all constant, but the pose and fabrics change every frame.
    if(!outlines.has(d)) outlines.set(d,new Path2D(d))
    const shape = outlines.get(d)
    if(f){c.fillStyle=f;c.fill(shape)}
    if(l){c.strokeStyle=l;c.lineWidth=w*weight;c.stroke(shape)}
  }
  function tone(a,b,t) {
    const A=parseInt(a.slice(1),16), B=parseInt(b.slice(1),16)
    return '#'+[16,8,0].map(i=>Math.round(((A>>i)&255)*(1-t)+((B>>i)&255)*t).toString(16).padStart(2,'0')).join('')
  }
  function volume(x,a,y,b,u,v) {
    if(![2,9,11].includes(s))return u
    const g=c.createLinearGradient(x,a,y,b);g.addColorStop(0,u);g.addColorStop(1,v);return g
  }
  return {poly,line,oval,path,tone,volume}
}

export function bank(c,p,s,r) {
  c.save()
  const {ink,dark,paper,leaf,green,gold,wood,mid,red,pink,blush,light} = p
  const {poly,line,oval,path,tone,volume} = atelier(c,p,s)
  const sand = tone(paper,wood,.23), muted = tone(sand,dark,.29)
  const woodlit = tone(wood,gold,.38)
  const rocks=[tone(dark,light,.28),tone(ink,mid,.43),tone(dark,wood,.36),tone(light,green,.34)]
  const simple=[4,5,7,9].includes(s), etched=[0,3,8,10].includes(s)
  function strip(x,x2,k,a=0,b=0) {
    const res=[]
    for(let u=x;u<x2;u+=9)res.push(u,edge(u)+k*size(u)+a+(r()-.5)*b)
    res.push(x2,edge(x2)+k*size(x2)+a)
    return res
  }
  function area(k,f,l,w,n=0){poly([...strip(-208,670,k,0,n),670,1070,-208,1070],f,l,w)}
  area(-8,ink,ink,1.4,6)
  for(let j=0;j<2;j++){
    let x=-210
    while(x<620){
      const k=size(x),a=(r()*28+20)*k,y=edge(x)+k*(13-j*16)
      const t=(.18+.00096*(x+100))*a
      const z=rocks[Math.floor(r()*4)]
      poly([x,y-9*k,x+6*k,y-21*k,x+a*.68,y+t-22*k,x+a,y+t-14*k,x+a-1,y+t,x+a*.5,y+t*.4+2*k,x+3,y],z,ink,1)
      poly([x+2,y-10*k,x+7*k,y-19*k,x+a*.65,y+t-20*k,x+a-3,y+t-14*k,x+a*.5,y+t-13*k],tone(z,paper,.25))
      if(etched)for(let n=0;n<4;n++)line([x+3+n*3*k,y-7*k,x+7+n*3*k,y-2*k],ink,.62)
      x+=a*.94
    }
  }
  area(7,green,ink,1.5,7)
  area(20,leaf,null,0,8)
  area(36,volume(90,692,60,952,sand,mid),ink,1,5)
  if(s===1||s===3||s===10){
    c.save()
    c.globalAlpha=s===1?.065:.24
    for(let i=0;i<720;i++){
      const x=r()*680-180,y=edge(x)+size(x)*(42+r()*122)
      const l=13+38*r()
      if(s===1)oval(x,y,l*.45,r()*6,ink,null,1,.3)
      else line([x,y,x+l*.5,y+l*.1+r()*1.3,x+l,y+l*.2],ink,.7)
    }
    c.restore()
  }
  for(let i=0;i<(simple?60:590);i++){
    const x=r()*650-190,k=size(x), y=edge(x)+(37+200*r())*k
    if(y>1040)continue
    const len=r()**3*20+1
    line([x,y,x+len,y+len*.18],r()>.65?paper:muted,r()+.27)
  }
  // Shadows cast on the path by the cherry canopy.
  c.save()
  c.globalAlpha=.12
  for(let i=0;i<90;i++){
    const x=r()*700-170,y=edge(x)+size(x)*(67+175*r())
    const l=6+r()*29,b=r()*11
    poly([x-l,y-l*.32,x-l*.31,y-l*.12-b*.48,x+l,y+l*.3,x+l*.37,y+l*.13+b*.31,x+l*.66,y+b*.88,x-l*.47,y+b*.66],ink)
  }
  c.restore()
  for(let i=0;i<134;i++){
    const x=r()*605-180,y=edge(x)+size(x)*(35+155*r())
    oval(x,y,1.25+r()*2,.5+r()*.85,r()>.5?pink:blush,null,0,r()*2-.9)
  }

  function grass(x,y,k,near){
    const base = near ? ink : green
    const palette = near?[green,dark,ink,leaf]:[leaf,green,light,gold]
    for(let i=0;i<(simple?3:9);i++){
      const h=k*(6+22*r()), dx=(r()-.42)*h*1.3
      const a=x+dx,b=y-h
      const f=palette[Math.floor(r()*4)]
      if(s===9) line([x,y,a,b],f,5*k)
      else {
        poly([x-k*3,y,x+dx*.32-2*k,y-h*.52,a,b,x+dx*.51+k*2,y-h*.42,x+3*k,y],f,base,.6)
        if(etched)line([x,y,x+dx*.8,y-h*.77],base,.63)
      }
    }
    if(r()<.28){
      const a=x+(r()-.5)*30*k,b=y-(r()*24+16)*k
      line([x,y,(x+a)*.5,b+k*7,a,b],ink,1)
      const col=r()>.66?red:r()>.42?gold:paper
      for(let n=0;n<5;n++){
        const t=n*tau/5
        oval(a+1.9*k*Math.cos(t),b+1.9*k*Math.sin(t),2.1*k,1.34*k,col,ink,.46,t)
      }
      oval(a,b,k,k,gold,ink,.45)
    }
  }
  for(let x=-200;x<590;x+=size(x)*(3+r()*8))grass(x,edge(x)+size(x)*(5+r()*20),size(x)*.88,false)
  if(s===11){
    c.save()
    c.globalAlpha=.45
    for(let x=-206;x<650;x+=96*size(x)){
      const y=edge(x)+31*size(x)
      poly([x-5,y,x+7,y,x-64,y+29,x-81,y+29],ink)
    }
    c.restore()
  }

  // Weathered cedar handrail with capped posts.
  const posts=[]
  for(let x=-206;x<650;x+=96*size(x))posts.push(x)
  for(let i=0;i<posts.length-1;i++){
    const a=posts[i],b=posts[i+1],k=size(a),h=size(b)
    const y=edge(a)+31*k,z=edge(b)+31*h
    poly([a,y,b,z,b-35*h,z+14*h,a-32*k,y+10*k],tone(muted,sand,.4))
    for(const n of [23,50]){
      const w=n===23?2.4:4.7,v=y-n*k,u=z-n*h
      poly([a,v-w*k,b,u-w*h,b,u+w*h,a,v+w*k],dark,ink,1.4)
      line([a,v-w*k+1,b,u-w*h+1],woodlit,k*1.8)
      if(etched)line([a,v+1,b,u+1],ink,.8)
    }
  }
  for(const x of posts){
    const k=size(x)
    c.save(); c.translate(x,edge(x)+32*k);c.scale(k,k)
    poly([-7,-59,6,-60,7,0,-4,2,-7,-2],volume(-7,0,7,0,ink,wood),ink,1.5)
    poly([3,-58,6,-57,6,-1,2,0],woodlit)
    poly([-8,-62,-4,-65,8,-61,8,-55,3,-53,-8,-56],dark,ink,1.2)
    poly([-8,-62,-4,-65,8,-61,3,-59],gold,ink,.8)
    for(const y of [-49,-24])oval(-1,y,1.6,1.6,woodlit,ink,.7)
    if(etched)for(let i=0;i<3;i++)line([-5+i*2,-44+r()*7,-5+i*2,-3-r()*13],mid,.75)
    c.restore()
  }
  for(let x=-200;x<590;x+=size(x)*(12+r()*50))grass(x,edge(x)+size(x)*37,size(x)*.73,false)
  // Shaded verge nearest the viewer.
  area(174,dark,ink,2,28)
  // A stone tōrō on the near verge, with a hand-cut bell-shaped finial.
  c.save()
  c.translate(38,814)
  const granite = tone(dark,light,.39),lit=tone(light,paper,.5)
  poly([-38,0,-34,-23,-23,-27,-12,-45,-11,-115,12,-115,12,-46,22,-31,32,-29,38,-2],granite,ink,2)
  poly([-36,0,-32,-24,-19,-29,-12,-41,-10,-110,9,-101,6,-74,4,-38,16,-30,-4,-11],dark)
  poly([9,-101,11,-101,10,-47,22,-33,10,-32,7,-46],lit)
  poly([-22,-33,17,-36,32,-29,1,-25,-33,-27],mid,ink,1.4)
  for(const y of [-43,-94]){
    oval(0,y,15,4,dark,ink,1.4)
    oval(0,y-3,15,3,granite,ink,1)
    line([5,y-2,13,y-3],lit,1.2)
  }
  path('M-30 -116 L29 -116 L28 -107 Q18 -106 10 -98 L-10 -98 Q-16 -104 -27 -107 Z',granite,ink,2)
  path('M-27 -112 L19 -111 L-1 -99 L-11 -99 L-27 -107 Z',dark)
  poly([-33,-121,32,-121,32,-113,0,-109,-33,-113],granite,ink,1.6)
  poly([-33,-120,0,-117,32,-120,24,-123,-20,-125],lit,ink,1)
  poly([-22,-119,-23,-156,20,-156,21,-121,1,-118],dark,ink,1.7)
  poly([1,-118,20,-121,20,-154,1,-152],granite,ink,1)
  for(const left of [-18,5]){
    const w=left<0?14:12, rise=left<0?1:-2
    poly([left,-146,left+w,-146+rise,left+w,-126+rise,left,-126],s===8?mid:gold,ink,1.3)
    poly([left+2,-143,left+w-1,-143+rise,left+w-1,-129+rise,left+2,-129],paper)
    line([left+w*.5,-146,left+w*.5,-126],ink,1.7)
    line([left,-136,left+w,-136+rise],ink,1.7)
  }
  path('M-44 -156 Q-19 -162 -11 -178 L12 -178 Q23 -161 45 -156 L43 -151 Q26 -154 0 -148 Q-21 -154 -42 -151Z',granite,ink,2)
  path('M-43 -155 Q-16 -160 -11 -176 L6 -177 Q0 -159 16 -154 L3 -152Z',dark)
  path('M-42 -155 Q-9 -157 0 -151 Q21 -157 44 -156',null,lit,1.6)
  path('M8 -177 Q19 -159 40 -157 L29 -158 Q15 -162 8 -177',lit)
  oval(0,-179,13,3,granite,ink,1.3)
  path('M-4 -180 Q-13 -186 0 -199 Q0 -195 5 -190 Q11 -183 4 -180Z',dark,ink,1.3)
  path('M0 -194 Q10 -184 3 -182Z',lit)
  if(etched)for(let i=0;i<8;i++)line([-8,-83+i*4,-3,-80+i*4],ink,.9)
  if(s===11||s===4){
    const aura=c.createRadialGradient(0,-136,4,0,-136,72)
    aura.addColorStop(0,paper+'cf')
    aura.addColorStop(.27,gold+'71')
    aura.addColorStop(1,red+'00')
    oval(0,-136,72,72,aura)
    const cast=c.createRadialGradient(0,-66,6,0,-66,110)
    cast.addColorStop(0,gold+'80')
    cast.addColorStop(1,gold+'00')
    oval(0,-66,110,36,cast)
  }
  c.restore()
  for(let layer=0;layer<3;layer++){
    const v=layer*55
    for(let x=-190;x<500-v;x+=size(x)*(2+r()*5)){
      const y=edge(x)+size(x)*(172+v+r()*30)
      grass(x,y,size(x)*(1.43+.2*layer),true)
    }
  }
  c.restore()
}

let sprite
export function people(c,p,s,t) {
  if(s===4){
    // Keep the moving outlines on the same 0.32× grid as the scenery.
    sprite ??= new OffscreenCanvas(120,112).getContext('2d')
    sprite.setTransform(1,0,0,1,0,0)
    sprite.clearRect(0,0,120,112)
    sprite.setTransform(.32,0,0,.32,-16,-160)
    walkers(sprite,p,s,t)
    c.save()
    c.imageSmoothingEnabled=false
    c.drawImage(sprite.canvas,50,500,375,350)
    c.restore()
  }else walkers(c,p,s,t)
}

function walkers(c,p,s,t) {
  c.save()
  const {ink,dark,mid,paper,red,shade,blush,gold,light,wood,pink} = p
  const {poly,line,oval,path,tone,volume} = atelier(c,p,s)
  const skin=tone(blush,paper,.41), obi=tone(gold,paper,.2)
  const etch=[0,3,8,10].includes(s)
  const soft=s===9
  const time=[4,9].includes(s)?Math.floor(t*(s===4?8:12))/(s===4?8:12):t
  // The couple wander a little way along the bank, lingering at the rail.
  const phase=time*.19-.7
  const center=207+48*Math.tanh(Math.sin(phase)*1.7)
  const walking=Math.cos(phase)**4
  const stride=(center-180)*.32
  const wind=Math.sin(time*1.7)
  function figure(female){
    const x=center+(female?23:-23),k=size(x)*(female?.99:1.175)*(soft?1.1:1)
    const y=edge(x)+size(x)*(female?66:100)
    const a=stride+(female?2.5:0)
    const step=Math.sin(a)*walking, sway=Math.sin(time*1.9+(female?0:1))*.35+step
    c.save();c.translate(x,y);c.scale(k,k)
    c.save();c.globalAlpha=s===11?.56:.36
    if(s===11){
      poly([10,-1,-9,-2,-63,12,-69,22,-97,23,-110,28,-91,33,-76,27,-48,27,-45,21],ink)
      if(female)oval(-136,38,42,10,ink,null,0,-.25)
    }else oval(-12,1,29,4,ink,null,0,.12)
    c.restore()
    for(const side of [-1,1]){
      const dx=side*step*6,u=side*5.7+dx,v=(-1+side*step)*2
      poly([u-3,v-13,u+3,v-12,u+2,v,u-3,v],paper,ink,.8)
      oval(u+1,v,5,1.7,ink,ink,.9)
      line([u-3,v-.7,u+3,v-.5],gold,.7)
    }
    c.translate(sway,-Math.abs(step)*1.5)
    if(s===5){
      c.save();c.translate(-4,3)
      path('M-10 -13 L-12 -42 L-23 -43 L-19 -77 L-10 -82 L-10 -102 L7 -105 L8 -84 L19 -76 L22 -41 L9 -41 L10 -6 Z',ink+'88')
      c.restore()
    }
    const cloth=female?red:dark,fold=female?shade:ink
    // Wrapped skirt, seams and folded hem.
    const drift=step*2+wind*1.5
    c.save();c.transform(1,0,-drift/53,1,-drift,0)
    path('M-10 -58 Q-15 -42 -13 -9 Q-2 -5 14 -9 L12 -48 L9 -57Z',volume(13,-13,-10,-13,female?pink:mid,cloth),ink,1.2)
    path('M-10 -56 L-13 -10 Q-8 -8 -3 -8 L-5 -46 L4 -11 L2 -53Z',fold)
    line([-12,-12,-2,-10,12,-12],female?obi:mid,1)
    line([7,-47,6,-11],fold,.97)
    if(etch)for(let i=-10;i<12;i+=3)line([i,-39,i*1.1,-13],female?red:mid,.55)
    c.restore()
    // Far sleeve.
    path('M9 -81 Q16 -83 17 -73 L23 -52 L20 -37 L9 -39Z',cloth,ink,1.2)
    if(!female)oval(19,-38,2.3,3.3,skin,ink,.8)
    path('M-14 -78 Q-8 -84 0 -85 Q10 -84 15 -78 L10 -51 L-11 -53Z',volume(15,-77,-8,-58,cloth,fold),ink,1.1)
    if(female){
      line([16,-52,22,-110],ink,2.8)
      line([16.5,-54,22.5,-109],gold,.8)
      oval(16,-55,2.65,4.3,skin,ink,.75,.3)
    }
    poly([-6,-93,5,-93,5,-82,2,-76,-6,-82],skin,ink,1)
    path('M-11 -82 L-6 -86 L2 -80 L8 -85 L12 -81 L2 -75Z',paper,ink,1)
    line([-10,-80,3,-73,10,-79],female?gold:mid,1.4)
    if(female){
      path('M-13 -66 L11 -65 L12 -52 Q0 -50 -13 -53Z',obi,ink,1.1)
      line([-11,-59,11,-58],shade,2.6)
      path('M-12 -66 L-2 -62 Q10 -69 9 -63 L7 -52 L-1 -56 L-11 -52Z',gold,shade,1.2)
      line([-9,-61,-2,-59,6,-61],paper,.9)
      poly([-4,-63,0,-63,1,-56,-4,-56],red,ink,.9)
    }else{
      path('M-13 -58 L11 -57 L12 -51 Q-2 -50 -13 -51Z',wood,ink,1.2)
      line([-10,-54,11,-53],obi,.8)
      poly([-13,-77,-6,-80,-1,-66,-5,-42,-14,-43],mid,ink,.95)
      poly([-4,-79,7,-80,12,-72,15,-42,-1,-40,-3,-63],dark,ink,1)
      line([0,-72,2,-43],mid,.7)
      oval(0,-73,1.9,1.9,paper,ink,.7)
    }
    // Near sleeve with swaying folds.
    c.save();c.translate(-13,-78);c.rotate(step*.125+wind*.032)
    oval(-2,36,3.1,4.7,skin,ink,.9)
    path('M3 0 Q-6 -2 -7 8 L-11 34 Q-3 37 4 37 L7 18 L7 7',volume(7,0,-8,0,cloth,fold),ink,1.2)
    path('M-7 8 L-4 29 L2 34 L-10 33Z',fold)
    line([-9,31,4,34],female?gold:mid,1.1)
    if(female){
      for(const [x,y] of [[-2,10],[2,23],[-4,21]]){
        for(let j=0;j<5;j++)oval(x+Math.cos(j*tau/5)*2,y+Math.sin(j*tau/5)*2,1.1,1.2,paper)
        oval(x,y,1,1,gold)
      }
    }else if(etch)for(let n=-6;n<5;n+=3)line([n+1,6,n-1,30],mid,.64)
    c.restore()
    if(female)for(const [x,y] of [[6,-25],[3,-15],[-6,-32],[-5,-20],[8,-34]]) {
      line([x-2,y+1,x+2,y-2],obi,1)
      for(let n=0;n<5;n++)oval(x+Math.cos(n*tau/5)*2.4,y+Math.sin(n*tau/5)*2.4,1.5,1.15,blush)
      oval(x,y,1,1,gold)
    }
    c.save(); c.translate(0,-89);c.rotate(.04*Math.sin(.8*time))
    if(soft)c.scale(1.35,1.28)
    if(s===4)c.scale(1.3,1.25)
    path('M-6 -7 Q-5 -17 7 -13 L9 -6 L11 -4 L9 -3 Q9 2 6 2 L0 1Z',skin,ink,1)
    line([7.5,-6,8.4,-6],ink,.85)
    path(female?'M9 -9 Q9 -17 0 -17 Q-11 -17 -10 -7 Q-9 0 -3 2 L3 1 L4 -5 L5 -11Z':'M9 -9 L11 -14 L8 -14 L9 -17 L3 -16 L-2 -19 L-1 -17 Q-12 -15 -10 -7 L-11 -4 L-8 -5 L-8 -1 L-6 -2 L-3 2 L3 1 L4 -5 L5 -11Z',ink,ink,1)
    path('M-9 -9 Q-8 -17 4 -15 L0 -14 L3 -14 Q-1 -13 -4 -11 L-3 -13Z',mid)
    oval(3,-4,1.7,2.6,skin,ink,.7)
    if(female){
      oval(-4,-17,6.4,5.5,ink,ink,1)
      line([-10,-15,-4,-13,2,-15],gold,1.6)
      line([-11,-20,-5,-13,8,-19],obi,1.2)
      for(const [x,y] of [[-9,-13],[-12,-10],[-8,-8]])oval(x,y,2.6,2.6,pink,shade,.6)
      line([-12,-8,-13,-2],gold,1.3)
      oval(-13,-1,1,2,red)
    }
    c.restore()
    if(s===11||s===9){
      path('M10 -81 Q16 -83 17 -73 L22 -53 M12 -31 L14 -10',null,gold+'bf',s===9?2.4:3.6)
      path('M8 -104 L9 -95 M-2 -106 L4 -105',null,blush+'e8',2.8)
    }
    if(female){
      c.save()
      c.translate(23,-122); c.rotate(.13+.038*wind+step*.04)
      // Wagasa canopy. Each bamboo spoke lies in the tilted ellipse.
      const w=soft?44:s===1?52:48,h=soft?14:s===5?6:10
      oval(0,0,w,h,shade,ink,1.3)
      for(let i=0;i<19;i++)line([0,-3,w*Math.cos(i/19*tau),h*Math.sin(i/19*tau)],wood,.78)
      line([0,0,0,20],ink,2.8)
      line([.6,0,.6,20],gold,.72)
      const panels=s===7?10:s===9?15:s===5?8:s===10?44:32
      for(let i=0;i<panels;i++){
        const a=Math.PI*i/panels,b=Math.PI*(i+1)/panels
        const x=w*Math.cos(a),y=h*Math.sin(a),u=w*Math.cos(b),v=h*Math.sin(b)
        const fill=tone(red,i<panels/2?gold:shade,Math.abs(i/panels-.45)*.73)
        poly([0,-21,x,y,(x+u)*.51,(y+v)*.5+1,u,v],fill,shade,.7)
        for(const z of [.77,.89])line([x*z,(y+21)*z-21,u*z,(v+21)*z-21],z>.8?ink:obi,z>.8?2:.85)
      }
      if(s===11||soft){
        const shine=c.createLinearGradient(-20,0,42,0)
        shine.addColorStop(0,ink+'63')
        shine.addColorStop(.58,red+'05')
        shine.addColorStop(1,paper+'a7')
        path('M-46 1 L0 -21 L46 0 Q8 20 -46 1',shine)
      }
      path('M-7 -18 L-3 -22 L-2 -25 L2 -25 L3 -22 L8 -18 Q2 -16 -7 -18Z',ink,ink,1)
      line([-4,-20,4,-20],gold,1.3)
      c.restore()
    }
    c.restore()
  }
  figure(false)
  figure(true)
  c.restore()
}
