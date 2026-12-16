// Bokashi sky. From zenith to horizon, sun, snow, snow shade, mountain, foothill, key.
const pigments = [
  ['#134559','#529aa4','#ffe0a8','#ffe3aa','#e84728','#fff0cb','#87afbc','#244968','#5c8791','#243e51'],
  ['#b2b9b1','#eae8d8','#ffffeb','#fffbe5','#bc3830','#fffde9','#b7beb5','#373f40','#687270','#262421'],
  ['#3757a3','#78bad6','#f7ba8c','#fed48b','#ffa329','#fff3be','#db95b5','#6665a9','#648690','#3b4979'],
  ['#d2cbbf','#efebdd','#f8f2e3','#faf5eb','#fff8ed','#fffaf0','#c5c3b9','#a4a29d','#aba9a3','#35322c'],
  ['#201450','#6748ab','#ff7372','#ffbb79','#ffb349','#ffe2b1','#d673a0','#47337f','#603e94','#201246'],
  ['#075161','#22a7af','#fbcf82','#ffcf8d','#f26040','#fff5d0','#aaceca','#25707a','#56928d','#183c4e'],
  ['#0853ac','#3bb4f7','#fffbdd','#fffccf','#fff9c0','#ffffff','#a4cff8','#3461ac','#4a93be','#293661'],
  ['#132552','#2268b1','#ffa74e','#ff8b33','#ff7237','#fff1b2','#8ad6de','#484699','#108296','#171727'],
  ['#09254b','#0f3461','#154579','#194872','#164071','#225584','#1b4a78','#0c315c','#134379','#9beaff'],
  ['#78a5c6','#88c6da','#f5dfcd','#ffe2c3','#ff9b40','#fff3db','#becadb','#6275a8','#7aa2a1','#32476d'],
  ['#bc8f6d','#ebcfa8','#fff0c3','#ffedc1','#ffeeb6','#fff5d8','#bca385','#936f58','#a68265','#402420'],
  ['#171e40','#685d85','#ed785f','#ffc367','#fff5b3','#ffe1ba','#a86b76','#48304d','#502a45','#291527']
]
const tau = Math.PI*2
const sq = x=>x*x

export function sky(c,p,s,r) {
  c.save()
  const [high,sky,haze,horizon,sun,light,shade,rock,hill,ink]=pigments[s]
  const print=s===0, sumi=s===1, oil=s===2, sketch=s===3, pixel=s===4, cut=s===5,
    cel=s===6, glass=s===7, plan=s===8, clay=s===9, etch=s===10, film=s===11
  const monochrome=sketch || etch || plan
  const contour=glass?4:plan?1:etch||sketch||cel?1.2:print?1.55:0
  const grad=(brush,cols)=>{
    cols.forEach((col,i)=>brush.addColorStop(i/(cols.length-1),col))
    return brush
  }
  const wash=(a,b,...colors)=>grad(c.createLinearGradient(0,a,0,b),colors)
  const bloom=(x,y,r,...colors)=>grad(c.createRadialGradient(x,y,0,x,y,r),colors)
  const draw=(fill,line,width=1,a=1)=>{
    c.globalAlpha=a
    if(fill){c.fillStyle=fill;c.fill()}
    if(line&&width>0){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
    c.globalAlpha=1
  }
  const path=(pts,color,weight=0,a=1,fill=null)=>{
    c.beginPath()
    c.moveTo(pts[0],pts[1])
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
    draw(fill,color,weight,a)
  }
  const box=(x,y,w,h,color,a=1)=>{
    c.globalAlpha=a;c.fillStyle=color;c.fillRect(x,y,w,h);c.globalAlpha=1
  }
  const oval=(x,y,w,h,color,a=1,edge=0)=>{
    c.beginPath();c.ellipse(x,y,w,h,0,0,tau);draw(color,ink,edge,a)
  }
  function paper(on){
    if(!cut&&!clay)return
    c.shadowColor=on?'rgba(22,31,60,0.49)':'transparent'
    c.shadowOffsetY=on?6:0;c.shadowOffsetX=on?-4:0;c.shadowBlur=on?9:0
  }
  c.lineJoin='round';c.lineCap='round'
  box(-200,-140,2000,690,wash(-35,420,high,sky,haze,horizon))
  if(print||film||oil||cel){
    box(160,-140,1640,680,bloom(1020,210,film?530:398,sun+'b0',light+'42',sun+'00'))
  }
  if(print || film || oil){
    for(let i=0;i<(oil?2550:350);i++){
      const y=r()*480-60,x=r()*2000-200
      oval(x,y,r()*(oil?23:130)+3,oil?r()*4+1:r()*1.5,
        r()<0.55?light:high,oil?.09+r()*.21:.015+r()*.045)
    }
  }
  if(etch||sketch){
    for(let y=-140;y<375;y+=etch?3.3:5){
      const pts=[-200,y]
      for(let xx=-200;xx<1800;xx+=80)pts.push(xx+80,y+1.6*r())
      path(pts,ink,etch?1.45:r(),.07+.43*(1-y/380))
    }
  }
  if(pixel){
    for(let i=0;i<160;i++){
      const x=r()*2000-200,y=r()*204-30
      box(x,y,3,3,light,r()*.8)
      if(i%7===0){box(x-4,y,11,2,light);box(x,y-4,2,11,light)}
    }
  }
  if(glass) {
    c.save();c.translate(1020,210)
    const glassTints=['#fc951e','#ffc633','#f16930','#f6b234','#ffdf69','#ff8c1a']
    const skyTints=['#034693','#279aca','#1dbbcb','#02439d','#282373','#146cbf']
    const radii=[0,132,163,214,279,395,563,771,930,1240]
    for(let i=1;i<radii.length;i++) {
      const r0=radii[i-1], r1=radii[i], n=i<4?24:40, d=tau/n
      for(let j=0;j<n;j++) {
        const t=(j+i%2*.5)*d
        c.beginPath();c.arc(0,0,r1,t,t+d)
        c.arc(0,0,r0,t+d,t,true)
        c.closePath()
        let col=(i<3||i===3&&j%2===0?glassTints:skyTints)[(r()*6)|0]
        draw(grad(c.createLinearGradient(Math.cos(t)*r0,Math.sin(t)*r0,Math.cos(t+d)*r1,Math.sin(t+d)*r1),[col,col+'7b']),ink,3.5)
      }
    }
    c.restore()
  }
  if(plan){
    c.save();c.translate(1020,210)
    for(let i=0;i<40;i++){
      c.rotate(tau/40)
      path([0,0,1400,0],ink,.6,.36)
    }
    for(const radius of [139,189,259,340,440,572,775,1010]){
      oval(0,0,radius,radius,null,1,.7)
    }
    c.restore()
  }
  // Solar disc
  if(film||cel) {
    for(const radius of [400,205,140])box(1020-radius,210-radius,2*radius,2*radius,bloom(1020,210,radius,sun,sun+'00'),.7)
  }
  const disk=film?51:cel?64:103
  paper(true)
  oval(1020,210,disk,disk,clay?bloom(1052,163,147,light,sun,'#de5120'):
    wash(105,313,sun,(print?'#ff7940':pixel?'#ff7372':film?'#ffffff':sun)),1,monochrome||glass?contour:0)
  paper(false)
  if(glass){
    for(let i=0;i<12;i++) {
      const t=tau*i/12
      c.beginPath()
      c.moveTo(1020,210)
      c.arc(1020,210,103,t,t+tau/12)
      c.closePath()
      draw(i%2?'#ffb721':sun,ink,3.5)
    }
    oval(1020,210,56,56,bloom(1005,190,76,light,sun),1,4)
  }
  if(glass||plan)oval(1020,210,disk+9,disk+9,null,1,contour)
  if(plan){
    path([883,210,1157,210],ink,.9);path([1020,73,1020,347],ink,.9)
  }
  if(pixel){
    c.save()
    c.beginPath();c.arc(1020,210,disk,0,tau);c.clip()
    for(let i=0;i<7;i++)box(910,224+i*13,220,3+i,sky,.88)
    c.restore()
  }
  // Long, scalloped cloud banks with a fine second register.
  function cloud(x,y,w,h){
    if(print)h*=.84
    if(cel)h*=1.5
    const arcs=[]
    for(let t=0;t<1;){
      let u=Math.min(1,t+(print?.047:cel?.025:.058)+r()*.13)
      arcs.push([w*t,w*u,Math.pow(Math.sin(Math.PI*(u+t)/2),1.4)*h*(r()*.68+.41)])
      t=u
    }
    if(sumi||oil){
      for(const [a,b,v] of arcs){
        for(let i=0;i<17;i++) {
          const z=x+a+r()*(b-a),k=y-v*r()*.76
          oval(z,k,10+r()*(b-a),1+r()*v*.25,light,(sumi?.035:.09)*r()+.022)
        }
      }
      return
    }
    c.save();c.translate(x,y)
    function crest(){
      c.beginPath();c.moveTo(-.06*w,0)
      for(const [a,b,v] of arcs){
        if(pixel){c.lineTo(a,-Math.round(v/7)*7);c.lineTo(b,-Math.round(v/7)*7)}
        else if(glass){c.lineTo((a+b)/2,-v);c.lineTo(b,-v*.6)}
        else {
          const d=b-a
          const bias=print?.16:.05
          c.bezierCurveTo(a+d*bias,-v*1.16,b-d*(.17-bias*.5),-v*1.2,b,-v*(print?.48:.4))
        }
      }
      c.lineTo(w*1.09,0)
      c.closePath()
    }
    const col=plan?rock:pixel?'#e87196':print?'#ffeac1':light
    paper(true)
    crest()
    draw(clay?wash(-h,5,light,light,shade):cel?wash(-h,0,light,'#fffdee','#abddff'):col,ink,glass?4:print?.93:monochrome?.9:0,print?.93:.94)
    paper(false)
    if(print||sketch||etch||cel){
      c.clip()
      c.translate(1,h*.16)
      crest()
      draw(cel?shade:null,print?'#c9925e':ink,cel?0:1,.47)
      for(let i=0;i<(etch?50:18);i++){
        let px=r()*w
        box(px,-r()*h*.52,w*r()*.49,etch?.91:1,print?'#d59155':ink,etch?.44:.18)
      }
    }
    c.restore()
    if(print||etch||cut||sketch||pixel){
      for(let i=0;i<6;i++){
        let px=x+w*(r()-.26),k=y+r()*h*.34,l=w*(.2+r()*.52)
        oval(px,k,l*.5,.5+r()*1.45,col,.88)
      }
    }
  }
  if(!glass&&!film){
    cloud(1180,135,570,73)
    cloud(1126,167,187,23)
    cloud(-54,219,532,69)
    cloud(357,240,237,22)
    cloud(1115,249,696,93)
    cloud(914,279,335,12)
    cloud(91,319,457,49)
    cloud(1242,344,510,38)
  }
  if(etch){
    c.save();c.translate(1020,210)
    for(let i=0;i<300;i++) {
      c.rotate(tau/300)
      path([107,0,140+60*r(),0],ink,r()+.27,.56)
    }
    c.restore()
  }
  if(film)cirrus(c)
  if(print){
    oval(1108,230,90,1.4,'#ffecbf')
    oval(982,248,123,1,'#ffdea3',.81)
  }
  // Latitude v is the fall from the crater. Longitude u follows an individual ravine.
  const rng=n=>{let f=Math.sin(n*174.25+0.372)*56231;return f-Math.floor(f)}
  const peak=[[727,180],[730,177],[738,177],[741,173],[750,176],[759,175],[765,178],[769,176],[787,176],[792,174],[797,176],[803,180]]
  const point=(u,v,perturb=0)=>{
    const spread=38+v*1.06+v*v*.004
    const wobble=(clay||glass||cut)?0:
      Math.sin(1.5*u)*1.8*Math.sin(v*.22)+Math.sin(v*.6+u*7)*1.25+Math.sin(v+u)*.7
    const bend=u<0?-6*Math.sin(v*.034)*(1-Math.exp(-.09*v)):3*Math.sin(v*.036)
    let x=765+u*spread+wobble+bend+perturb
    let y=180+v
    if(pixel){x=4*Math.round(x/4);y=4*Math.round(y/4)}
    return [x,y]
  }
  const step=glass?61:cut?20:clay?6:pixel?4:2
  const mountain=[]
  for(let j=364;j>0;j-=step) mountain.push(...point(-1,j))
  for(const [x,y] of peak) mountain.push(x,y)
  for(let j=0;j<=370;j+=step) mountain.push(...point(1,j))
  mountain.push(1660,550,-226,550)
  let face=wash(185,453,rock,rock,hill,haze)
  if(cut||pixel||plan||glass)face=rock
  if(clay)face=grad(c.createLinearGradient(630,440,940,340),[rock,shade,hill])
  if(sumi)face=wash(169,421,rock,rock,shade,light)
  if(film)face=wash(170,487,ink,rock,shade)
  c.save()
  paper(true)
  path(mountain,null,0,1,face)
  paper(false)
  c.clip()
  // Colored moraine ridges and small erosion channels.
  const trail=(u,v,end,n=6,strength=1)=>{
    let pts=[]
    for(let i=0;i<=n;i++){
      const h=v+(end-v)*i/n
      const x=point(u,h,(r()-.5)*strength)
      pts.push(...x)
    }
    return pts
  }
  const flutes=glass?14:cut?21:clay?9:35
  for(let i=0;i<flutes;i++){
    const u=2*i/flutes-1
    const w=2/flutes
    const v=r()*31
    const end=glass?330:205+r()*165
    const n=glass||cut?2:11
    let ridge=[...trail(u,v,end,n,3),...trail(u+w*(.4+r()*.8),end,v,n,4)]
    let col=(i%2?ink:shade)
    if(glass)col=r()>.5?sky:rock
    if(cut)col=i%2?rock:hill
    if(film)col=i%2?ink:hill
    if(clay)col=bloom(...point(u,v+120),95,light,shade+'00')
    path(ridge,ink,glass?4:0,(glass||cut)?1:(.04+r()*.22),col)
  }
  if(!glass&&!cut&&!clay){
    for(let i=0;i<(etch?1250:film?550:330);i++){
      const u=r()*2-1,v=r()*166+37
      const v1=v+10+r()*(sumi?120:60)
      const n=sketch||sumi||film?10:4
      const color=etch?ink:r()>.5?ink:light
      path(trail(u,v,v1,n,film?5:2),color,sumi?r()*4:oil?r()*5:sketch?r()+.3:1,
        etch?.4:sumi?.11:film?.064:r()*.26)
    }
  }
  if(!glass&&!cut&&!plan&&!clay&&!sketch){
    box(-200,264,2000,260,wash(270,488,haze+'00',haze),film?.28:.66)
  }
  // Snow line, cut by the ravines.
  const snowAt=u=>63+sq(Math.cos(u*6+1))*15+Math.sin(u*17)*8+
    28*sq(Math.sin(u*10)) + (u>.3?13:0)-sq(u)*18
  const n=clay?14:cut?30:glass?17:pixel?32:92
  let snow=[510,135,504,267]
  for(let i=0;i<n;i++){
    const u=i/n*2-1,w=2/n,h=snowAt(u)
    let d=(rng(i)-.27)*53
    if(clay)d*=.22
    if(glass||cut)d*=.67
    if(clay||cut||glass||pixel) snow.push(...point(u,h+d))
    else {
      const g=h+d+24*sq(rng(i+73))
      snow.push(...trail(u,h*.73,g,7,2.6),...trail(u+w*.88,g-6,h*.69,4,2))
    }
  }
  snow.push(1055,253,1055,131)
  let snowColor=light
  if(print||oil||cel||film)snowColor=wash(176,334,light,light,film?shade:haze)
  if(clay)snowColor=wash(208,280,light,'#ded8cd')
  paper(true)
  path(snow,ink,glass?4:monochrome?.76:0,1,snowColor)
  paper(false)
  c.save()
  c.clip()
  const darkSide=[300,60,782,80,782,177,...trail(.21,0,191,glass?2:18,glass?0:7),320,386]
  path(darkSide,ink,glass?4:0,clay?.14:sketch?.43:1,
    glass||cut||pixel||plan?shade:wash(174,325,clay?light:shade,shade,rock))
  const rays=clay?5:glass?10:cut?14:27
  for(let i=0;i<rays;i++){
    const u=2*i/rays-1
    const w=2/rays
    const v=3+r()*26,h=84+r()*80
    const col=(i%2?shade:light)
    const m=glass?1:cut?2:12
    let ridge=[...trail(u,v,h,m,3),...trail(u+w*(.35+r()*.78),h,v,m,3)]
    path(ridge,ink,glass?3.5:0,glass||cut?1:.2+r()*.56,col)
  }
  if(!glass&&!cut&&!clay){
    for(let i=0;i<(film?460:sketch||etch?400:240);i++){
      const u=r()*2-1
      const v=Math.pow(r(),.75)*117+5
      const l=10+r()*61
      const color=etch||sketch?ink:r()<.49?rock:light
      const weight=film?.8:oil?4:pixel?5:1
      path(trail(u,v,l+v,9,film?4:1.8),color,weight,film?.13:r()*.55)
    }
  }
  c.restore()
  if(!clay&&!glass&&!plan){
    // Etched dark clefts under the ice.
    for(let i=0;i<(cut?12:34);i++){
      const u=r()*1.94-.97, w=(r()*.045+.015)
      const v=9+r()*58
      const end=v+34+r()*54
      let k=cut?1:13
      let spine=[...trail(u,v,end,k,clay?0:2),...trail(u+w,end-13,v+10,k,cut?0:3)]
      path(spine,ink,sketch?.55:0,.46+r()*.49,sketch?shade:rock)
      if(!cut)path(trail(u-.007,v+9,end,17,3),u<0?ink:light,.7,.72)
    }
  }
  c.restore()
  if(contour||sumi) path(mountain,ink,sumi?2.2:contour,sumi?.42:print?.7:1)
  if(sketch||sumi){
    for(let i=0;i<6;i++){
      c.save()
      c.translate(r()*6-3,r()*4-2)
      path(mountain,ink,sumi?4:r()+.5,sumi?.09:.22)
      c.restore()
    }
  }
  if(plan){
    c.setLineDash([7,6])
    path([765,124,765,454],ink,.8,.72)
    path([586,176,915,176],ink,.8,.72)
    path([586,166,586,481],ink,.8,.72)
    c.setLineDash([])
    c.fillStyle=ink;c.font='13px monospace';c.fillText('△ 3776.0 m',780,162)
    for(let y=202;y<468;y+=15){
      let x=point(-1,y-180)[0]
      let x1=point(1,y-180)[0]
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(765,y+22,x1,y)
      draw(null,ink,.8,.42)
    }
  }
  if(sumi||print||cel||oil||etch||sketch) {
    cloud(226,369,468,27)
    cloud(881,353,468,31)
    cloud(566,413,523,14)
  }
  if(film) {
    box(710,-40,640,570,bloom(1020,210,269,sun+'8a','#fda75e49','#ee9f4900'))
  }
  // Recurring silhouettes continue on both sides of the central valley.
  for(let layer=0;layer<4;layer++){
    const origin=[360,389,432,483][layer]
    const base=x=>origin+Math.cos((x-762)*.005)*27+
      Math.sin(x*.017+layer*5)*15+Math.sin(x*.039+layer*8)*4+
      Math.sin(x*.0093-layer*4)*11+Math.sin(x*.12+layer*4)*1.9
    const coast=[]
    let dx=clay?8:cut?7:glass?48:pixel?6:3
    for(let x=-201;x<=1859;x+=dx){
      let y=base(x)+r()*(2+layer)*(clay?.06:cut?.24:1.2)
      if(pixel)y=6*Math.round(y/6)
      coast.push(x,y)
      if(pixel)coast.push(x+6,y)
    }
    coast.push(1860,562,-202,562)
    const col=[shade,hill,hill,rock][layer]
    let forest=wash(origin-23,origin+100,col,haze)
    if(plan||glass||pixel||cut)forest=col
    if(clay)forest=wash(origin-60,origin+17,light,col)
    if(sumi)forest=wash(origin-35,origin+60,layer<2?hill:rock,light)
    if(film)forest=wash(origin-27,origin+82,layer<2?rock:ink,haze)
    paper(true)
    path(coast,ink,glass?4:monochrome?.92:print?.42:0,film?.48+layer*.16:glass||cut||plan?1:.77+layer*.07,forest)
    paper(false)
    if(etch||sketch||print||sumi||oil||film||cel){
      for(let i=0;i<(etch?700:290);i++){
        let x=r()*2000-200,y=base(x)+r()*(etch||sketch?19:6)
        let z=(layer+1)*.81*r()
        if(etch||sketch)path([x,y,x+16,y+31],ink,.75,.34)
        else if(layer>0)path([x-1,y+5,x,y-z*2.7,x+2,y+4],null,0,.29+r()*.41,col)
      }
    }
    if(layer===1&&(sumi||print||oil||cel)){
      cloud(193,422,489,13)
      cloud(892,433,509,21)
    }
  }
  c.restore()
}

// Thin windblown clouds with a warm rim facing the light.
function cirrus(c) {
  const w=640,h=150
  const plate=new OffscreenCanvas(w,h)
  const tile=plate.getContext('2d')
  const pixels=tile.createImageData(w,h)
  const grid=new Float32Array(65536)
  let n=971379
  for(let i=0;i<grid.length;i++) {
    n=(Math.imul(1664525,n)+1013904223)>>>0
    grid[i]=n/4294967296
  }
  const mix=(a,b,t)=>a+(b-a)*t
  const smooth=t=>t*t*(3-2*t)
  const sample=(x,y)=>{
    const ix=Math.floor(x),iy=Math.floor(y)
    const j=(iy*256+ix)&65535
    const dx=smooth(x-ix),dy=smooth(y-iy)
    return mix(mix(grid[j],grid[(j+1)&65535],dx),mix(grid[(j+256)&65535],grid[(j+257)&65535],dx),dy)
  }
  for(let j=0;j<h;j++){
    const v=j*1.6, depth=1+v*.003
    const slope=v*.072*depth
    for(let i=0;i<w;i++){
      const u=i*1.6, x=u*.012*depth
      const y=slope+Math.sin(.029*u+v*.069)*.2+Math.sin(.005*u-v*.01)*.56
      const f=sample(x*.39,y*.5)*.38+sample(x,y)*.33+sample(x*1.9,y*2)*.14+
        sample(x*4,y*4)*.09+sample(x*8,y*8)*.045+sample(x*16,y*16)*.05
      const b=Math.max(0,Math.min(1,(f-.48)*4))
      const a=Math.max(0,Math.min(1,(f-.4)*2.5))
      const rad=Math.exp(-sq((u-624)/126)-sq((v-107)/117))
      const k=(i+j*w)*4
      pixels.data[k]=mix(255,70,b)+rad*76
      pixels.data[k+1]=mix(167,49,b)+rad*64
      pixels.data[k+2]=mix(111,73,b)+rad*26
      pixels.data[k+3]=a*201*(1-rad*.76)*Math.min(1,(h-j)/38)
    }
  }
  tile.putImageData(pixels,0,0)
  c.drawImage(plate,-200,0,2000,470)
}
