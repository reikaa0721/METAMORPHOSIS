// Far bank. Each landmark has its own random stream, so changing the amount of
// carving on the roofs never moves the houses (or anything else downstream).
export function town(c, p, s, random) {
  const seed = (random() * 0x7fffffff) | 0
  let state = seed
  const place = (id) => { state = seed ^ Math.imul(id, 0x9e3779b1) }
  const r = () => {
    state = Math.imul(1664525, state) + 1013904223
    return (state >>> 0) / 4294967296
  }
  const [print, wash, paint, pencil, pixel, paper, cel, glass, plan, clay, etched, film] =
    Array.from({length: 12}, (_, i) => i === s)
  const simple = glass || clay || paper || pixel
  const linear = pencil || etched || plan
  const strokeScale = [1, .75, 0, .79, .85, .18, .85, 1.65, .81, 0, .98, .08][s]
  const step = (x) => pixel ? Math.round(x/3)*3 : x
  const mix = (a,b,q) => {
    const x = parseInt(a.slice(1),16), y = parseInt(b.slice(1),16)
    const ch = (offset) => Math.round(((x>>offset)&255)*(1-q) + ((y>>offset)&255)*q)
    return '#'+((1<<24)+(ch(16)<<16)+(ch(8)<<8)+ch(0)).toString(16).slice(1)
  }
  const grad = (y,h,a,b) => {
    const g = c.createLinearGradient(0,y,0,y+h)
    g.addColorStop(0,a)
    g.addColorStop(1,b)
    return g
  }
  c.save()
  c.lineJoin = clay || print || wash || paint ? 'round' : 'miter'
  c.lineCap = 'round'
  const box = (x,y,w,h,color,round=0) => {
    c.fillStyle = color
    if (clay && round) { c.beginPath(); c.roundRect(x,y,w,h,round); c.fill() }
    else c.fillRect(step(x),step(y),pixel ? Math.max(2,step(w)) : w,pixel ? Math.max(2,step(h)) : h)
  }
  const finish = (fill,line,width) => {
    if (fill) { c.fillStyle = fill; c.fill() }
    if (line && width > 0) { c.lineWidth=width; c.strokeStyle=line; c.stroke() }
  }
  const poly = (v,fill,line,width=1) => {
    c.beginPath()
    c.moveTo(step(v[0]),step(v[1]))
    for (let j=2;j<v.length;j+=2) c.lineTo(step(v[j]),step(v[j+1]))
    if (fill) c.closePath()
    finish(fill,line,width)
  }
  const dot = (x,y,w,h,color,line,width=1) => {
    if (pixel) return box(x-w,y-h,w*2,h*2,color)
    c.beginPath()
    c.ellipse(x,y,w,h,0,0,Math.PI*2)
    finish(color,line,width)
  }
  const stripe = (x,y,u,v,color,w=1) => {
    c.beginPath()
    c.moveTo(step(x),step(y))
    c.lineTo(step(u),step(v))
    finish(null,color,w)
  }
  const {ink,dark,mid,light,gold,red,shade,wood,green,leaf,pink,blush} = p
  const ivory = p.paper
  const lit = plan ? light : wash || pencil ? ivory : gold
  const roof = mix(dark,mid,.42)
  const fir = mix(green,dark,.51)
  const edge = mix(ink,dark,.25)
  const black = ink
  const rim = plan ? ivory : mix(ivory,light,.5)
  const outline = (w) => w*strokeScale
  function pine(x,y,h,color,shine) {
    const w = h*(.085+.08*r())
    const dx = (r()-.5)*w, tip=x+dx
    const v=[tip,y-h]
    for(let sign=-1;sign<=1;sign+=2){
      const n = simple ? 3 : 12
      const pt = (t,q) => [x+dx*(1-t)+sign*q*w*(.3+.72*t),y-h+h*t*.93]
      const knots=[]
      for(let k=1;k<=n;k++){
        const t=k/n
        knots.push(...pt(t,(.59+r()*.7)),...pt(t-.035,.38))
      }
      if (sign>0) for(let i=knots.length-2;i>=0;i-=2) v.push(knots[i],knots[i+1])
      else v.push(...knots,x,y)
    }
    poly(v,color,glass||paper||linear ? black : null,outline(.65))
    if(h>23) {
      const bright = x>960 ? 1:-1
      poly([tip,y-h,x-bright*w*.85,y-h*.2,x,y-h*.25],shine)
      if (!simple) {
        stripe(tip,y-h*.88,x,y,color,h/50)
        for(let j=0;j<8;j++) {
          const t=.12+.095*j
          stripe(tip-dx*t,y-h*(1-t),tip-dx*t-w*(t+.15)*bright,y-h*(1-t-.065),color,.8)
        }
      }
    }
  }

  // Broken, scalloped contours like several registrations of a woodblock.
  function crown(x,y,w,h,bg,fg,bloom=false) {
    const n = glass ? 9 : paper || clay ? 14 : Math.ceil(w*2.58)
    const v=[]
    for(let i=0;i<n;i++) {
      const t=i/n*Math.PI*2
      const q= .93 + .09*Math.cos(7*t) + ((simple?.07:.26)*r())
      v.push(x+w*Math.cos(t)*q,y+h*Math.sin(t)*q)
    }
    let fill = bg
    if (film || clay || cel || wash || print) {
      const g=c.createRadialGradient(x-w*.29,y-h*.48,0,x,y,w*1.3)
      g.addColorStop(0,fg)
      g.addColorStop(.55,bg)
      g.addColorStop(1,print || cel ? mix(bg,edge,.42) : edge)
      fill=g
    }
    if(paper) poly(v.map((a,i)=>a+(i%2 ? 4: -2)),ink+'75')
    if(clay) dot(x,y,w,h,fill)
    else poly(v,fill,plan||pencil ? black : edge,outline(bloom?.64:.52))
    if(glass) {
      for(let i=0;i<n;i+=2){
        const j=(2*i+4)%v.length
        poly([x,y,v[i*2],v[i*2+1],v[(i*2+2)%v.length],v[(i*2+3)%v.length],v[j],v[j+1]],i%4?bg:fg,ink,1.4)
      }
      return
    }
    if(paper || clay) return
    const count = Math.ceil(w*(bloom?1.72:.78))
    for(let i=0;i<count;i++) {
      const t= Math.PI*(.89+r()*1.05)
      const q= .19+.92*r(), u=x+w*q*Math.cos(t), z=y+h*q*Math.sin(t)
      const l=paint || wash ? 2.8+r()*3 : bloom?.71+r()*1.42:.8+r()*1.7
      const color= i%9===0 && bloom ? ivory : i%4===0 ? bg : fg
      if(paint || etched || pencil) stripe(u,z,u+l,z-l*.76,color,paint?2.9:.65)
      else if(wash) dot(u,z,l,l*.56,fg+'52')
      else if (bloom && i%2) {
        dot(u,z,l*.9,l*.7,color)
        dot(u-l,z+1,l*.75,l*.75,color)
      } else poly([u-l,z,u+l*.32,z-l,u+l,z+.42*l],color)
    }
  }

  const ridge = (x,layer) => {
    const t=(x-780)/800
    return 425 - Math.pow(Math.abs(t),1.16)*(134-layer*31) +
      Math.sin(x*.014+layer*2.1)*12 + Math.sin(x*.034)*5 + Math.sin(x*.053)*3 + layer*14
  }
  for(let k=0;k<3;k++) {
    place(k+5)
    const tone=[mix(mid,light,.62),mid,fir][k]
    const top=[light,mix(light,leaf,.2),mix(mid,green,.49)][k]
    let coords=[-225,513]
    for(let x=-225;x<=1830;x+=5) coords.push(x,ridge(x,k)+r()*4)
    coords.push(1830,513)
    poly(coords,simple || linear ? tone:grad(310,170,tone,k===0?light:k===1?mid:dark),ink,outline(.74))
    for(let x=-215;x<1820;x+=3+r()*8) {
      place((k+1)*7230+Math.floor(x*7))
      const y=ridge(x,k)
      if (r()<.4) pine(x,y+8,(7+k*5)*(1+r()),tone,top)
      else if (k===0) dot(x,y,6,4+r()*4,tone)
      else crown(x,y+1,7+r()*8,6+r()*5,tone,top)
    }
    if(wash || print || film) for(let x=-200;x<1800;x+=23) {
      const y=ridge(x,k)+r()*25+12
      stripe(x,y,x+30+r()*98,y,ivory+(wash?'68':'24'),.45+r()*(wash?5:1.1))
    }
  }

  function grove(x,y,scale,flowers=false) {
    c.save()
    c.translate(x,y)
    c.scale(scale,scale)
    poly([-3,0,-3,-22,-12,-35,-1,-25,4,-44,4,-27,16,-36,3,-20,3,0],edge)
    const lean=r()*18-9, breadth=.72+r()*.7
    const rose=mix(pink,blush,r()*.53)
    const limbs=[]
    for(let i=0;i<9;i++) {
      const u=(i/8-.5)*58*breadth
      const v=-23-r()*21-10*Math.cos(i*Math.PI/4+Math.PI)
      const [a,b]=[lean+u,v]
      limbs.push([a,b,9+r()*8,6+r()*6])
      const k=u*.53+lean*.28
      poly([1,-11,k,-18+r()*4,a,b,k,-22,-1,-14],ink)
      poly([k,-20,k+(r()-.5)*19,-32,k,-19],ink)
    }
    for(let i=0;i<limbs.length;i++) {
      const [a,b,r,h]=limbs[i]
      const fg = flowers ? (i%3 ? blush:mix(rose,blush,.66)) : i%3 ? leaf:green
      const bg = flowers ? (i<3 ? mix(rose,wood,.2) : rose) : i<3 ? fir : green
      crown(a,b,r,h,bg,fg,flowers)
    }
    if (!simple) for(let i=0;i<24;i++) {
      const [a,b,w,h]=limbs[Math.floor(r()*limbs.length)]
      const t=2*Math.PI*r()
      dot(a+Math.cos(t)*w*1.16,b+Math.sin(t)*h*.98,.6+r(),.88,flowers ? (i%2 ? blush : rose) : leaf)
    }
    c.restore()
  }

  function lantern(x,y,q) {
    stripe(x,y-2*q,x,y+8*q,edge,q*.5)
    if (film) {
      const g=c.createRadialGradient(x,y+5*q,0,x,y+5*q,10*q)
      g.addColorStop(0,gold+'d0')
      g.addColorStop(1,gold+'00')
      dot(x,y+5*q,10*q,10*q,g)
    }
    dot(x,y+5*q,2.9*q,4*q,red,edge,outline(.67))
    box(x-1.7*q,y,3.4*q,q*1.6,edge)
    box(x-1.7*q,y+8*q,3.4*q,q*1.6,edge)
    stripe(x-q,y+2*q,x-q,y+6*q,lit,.86*q)
    if(!simple) stripe(x-q*2.9,y+5.4*q,x+q*2.9,y+5.4*q,shade,.46*q)
  }
  // Concave tile roof. Interpolate along both eaves, with a rising hip at
  // either end to give every course of tiles the same vanishing point.
  function tiles(x,y,w,h,shrine,topColor,baseColor,shift=0) {
    const inset = shrine ? w*(h>w*.24 ? .47 : .29) : 5
    const arch = shrine ? h*.54 + 1 : 2.2
    const roofAt = (t,d) => [
      x + w*t + ((1-2*t)*inset+shift)*(1-d),
      y - h*(1-d)*(1-d*.25) - (Math.abs(2*t-1)**(shrine?3:5))*arch*(.2+.8*d)
    ]
    const sample=(d,dy=0)=>{
      const v=[]
      const steps=shrine ? 24 : 6
      for(let i=0;i<=steps;i++){
        const pt=roofAt(i/steps,d)
        v.push(pt[0],pt[1]+dy)
      }
      return v
    }
    const reverse=(v)=>{
      const out=[]
      for(let i=v.length-2;i>=0;i-=2) out.push(v[i],v[i+1])
      return out
    }
    const lower=sample(1), upper=sample(0)
    const body=upper.concat(reverse(lower))
    const thickness=shrine?4.6:2.8
    poly(lower.concat(reverse(sample(1,thickness))),edge,black,outline(shrine?1.1:.72))
    const fill = simple && !clay ? baseColor : grad(y-h,h,topColor,baseColor)
    poly(body,fill,black,outline(shrine?1.6:.92))
    if(shrine) {
      poly(sample(1,2),null,red,1.9)
      poly(sample(1,3.5),null,lit,.79)
    }
    if (!paper && (shrine || w>38)) {
      const n = Math.floor(w/(glass ? 12:paint ? 4.6 : pixel || clay ? 5:shrine ? 3.1:3.7))
      for(let i=1;i<n;i++){
        const t=i/n
        const a=roofAt(t,.03), b=roofAt(t,1)
        stripe(...a,...b,glass ? ink : paint ? (i%2?topColor:light) : clay ? roof : edge,glass?1.5:paint||clay?2.1:.64)
        if (!simple && !paint) {
          stripe(a[0]+.9,a[1],b[0]+.9,b[1],plan||pencil?black+'90':rim+'96',.5)
          if (shrine || i%2===0) dot(b[0],b[1],.82,.63,shrine ? lit:rim)
        }
      }
    }
    if (linear || print) {
      for(let i=1;i<h/3;i++) poly(sample(i*3/h),null,plan ? black+'80':edge+'95',.42)
    }
    poly(upper,null,edge,shrine?3.1:1.92)
    poly(sample(0,-1),null,shrine?lit:rim,shrine?1.27:.71)
    if(shrine) for(const t of [0,1]) {
      let [u,v]=roofAt(t,1)
      dot(u,v,1.8,1.8,lit,edge,outline(.8))
      poly([u,v,u+(t?2:-2),v-5,u+(t?-6:6),v+2],edge)
      stripe(u,v+2,u,v+10,ink,.65)
      dot(u,v+10,1.4,1.7,gold,edge,outline(.67))
    }
  }

  function pagoda(x,y) {
    c.save()
    c.translate(x,y)
    // Sōrin, the finial with its nine rings and sacred jewel.
    const spike = -211
    poly([-3,spike+13,-1,spike-44,0,spike-50,1,spike-44,3,spike+13],ink)
    stripe(-.88,spike-41,-.88,spike+3,lit,.84)
    dot(0,spike-36,2.2,3,lit,edge,outline(.95))
    dot(0,spike-40,1.24,1.42,ink)
    for(let i=0;i<9;i++) {
      const h=spike-29+2.9*i
      const w=2.7+i*.33
      dot(0,h,w,1.26,shade,edge,outline(.86))
      stripe(-w,h-.34,w*.55,h-.34,lit,.74)
    }
    dot(0,spike+2,5.1,5.5,lit,edge,outline(1.3))
    dot(0,spike,6.1,1.45,edge)
    stripe(-5,spike+3,4,spike+3,ink,.78)
    for(let i=0;i<5;i++) {
      const w=76-i*7,b=-i*37
      box(-w*.5,b-31,w,36,shade,2)
      box(-w*.5,b-26,w*.71,24,red,2)
      box(-w*.49,b-24,w*.93,18,ink)
      for(let j=0;j<5;j++){
        const a=-w*.49+j*w*.19
        box(a+1,b-20,w*.16,12,j<3?mix(ivory,gold,.41):wood)
        if(!simple) {
          for(let k=1;k<5;k++) box(a+1+k*w*.03,b-20,.81,13,edge)
          stripe(a,b-14,a+w*.17,b-14,ink,.9)
        }
      }
      for(let j=0;j<=5;j++){
        const a=-w*.5+j*w*.19
        box(a-1.88,b-25,3.8,22,red,1)
        stripe(a-1.2,b-25,a-1.2,b-5,lit,.81)
      }
      const eave=b-32
      poly([-w*.88,eave-6,w*.88,eave-6,w*.54,eave+10,-w*.54,eave+10],shade,ink,outline(1.4))
      for(let j=-6;j<=6;j++) {
        const a=w*j*.111
        box(a-1.44,eave,2.88,8,red)
        box(a-2.5,eave+3,5,2,lit)
        box(a-2,eave+6,4,1.38,ink)
      }
      box(-w*.59,eave+8,w*1.18,2.6,red)
      box(-w*.59,eave+8,w*1.18,.93,gold)
      box(-w*.66,b-2,w*1.32,5,edge,1.4)
      box(-w*.64,b-4,w*1.28,3,red)
      for(let j=-6;j<=6;j++){
        const a=w*j*.099
        box(a-.86,b-11,1.73,8,red)
        dot(a,b-11,1.1,1.09,lit)
      }
      box(-w*.64,b-10,w*1.28,2.6,red)
      stripe(-w*.64,b-10,w*.64,b-10,lit,.72)
      tiles(-w*.98,eave,w*1.96,i===4?28:13,true,mid,dark)
    }
    if(plan) {
      c.setLineDash([6,2,1,2])
      stripe(0,-282,0,12,ivory,.63)
      c.setLineDash([])
      stripe(-99,-251,-99,-5,ivory,.58)
      for(let i=0;i<6;i++){
        stripe(-105,-i*37,-29,-i*37,ivory,.62)
        stripe(-102,-i*37+3,-96,-i*37-3,ivory,.8)
      }
    }
    c.restore()
  }

  function house(x,y,w,h,level) {
    c.save()
    c.translate(x,y)
    const tilt = x<790?1:-1
    if(tilt<0) c.scale(-1,1)
    const side = w*(.17+r()*.22)
    const a=-w/2, b=w/2-side, width=w-side
    const stories = h>30?2:1
    const wall = [ivory, mix(ivory,gold,.30),mix(blush,ivory,.64),mix(wood,ivory,.45),wood][Math.floor(r()*5)]
    const accent = [red,mid,dark,wood][Math.floor(r()*4)]
    const roofColor = [roof,dark,dark,mid,roof,mix(wood,shade,.52)][Math.floor(r()*6)]
    const height = Math.min(w*.28,8+h*.23)
    const over=level===0 ?2.6:4.7
    if(paper) box(a+3,-h+7,w,h,ink+'80')
    const wallFill = clay || film || wash ? grad(-h,h,mix(wall,shade,.56),wall) : wall
    poly([a,0,a,-h,b,-h,b,0],wallFill,black,outline(1.2))
    poly([b,0,b,-h,b+side*.59,-h-height,b+side,-h-2,b+side,0],mix(wall,dark,.59),black,outline(1.2))
    if(!simple) for(let j=1;j<side/2;j++) stripe(b+2*j,-h+6,b+2*j,0,edge+'a0',.57)
    for(let i=0;i<stories;i++) {
      const bot=-i*h/stories, top=bot-h/stories
      const count = Math.max(2,Math.round(width/(level===0?9:14)))
      const size = (width-4)/count
      box(a,top,width,3,edge)
      for(let j=0;j<count;j++) {
        const left=a+2+j*size
        const g = (bot-top)*.58
        const lightOn = r()< (film?.76:.39)
        const color = lightOn ? lit : (r()<.26 ? mid : dark)
        box(left,top+4,size-1,g+2,edge,1.5)
        box(left+1,top+5,size-3,g,color,1.35)
        if (!simple && level>0) {
          stripe(left,top+5+g*.4,left+size,top+5+g*.4,edge,.87)
          for(let k=1;k<(i?5:3);k++) {
            const d=left+k*size/(i?5:3)
            stripe(d,top+4,d,top+6+g,edge,i?.76:1.2)
          }
        }
      }
      box(a,bot-2,width,2,ink)
      if (i>0 && level>0) {
        box(a-1,bot-6,width+2,1.8,wood)
        stripe(a-1,bot-6,b+1,bot-6,edge,.86)
        if(!simple) for(let j=0;j<width;j+=3) stripe(a+j,bot-6,a+j,bot,wood,1)
        box(a-2,bot,width+4,3,dark)
        box(a-2,bot,width+4,.85,light)
      }
    }
    stripe(a,-h,a,0,edge,1.82)
    stripe(b,-h,b,0,edge,1.82)
    stripe(b+side*.57,-h-height*.83,b+side*.57,0,edge,1.38)
    stripe(b,-h+1,b+side,-h-1,edge,1.6)
    const run=side*.55
    poly([b-3,-h+3,b+run,-h-height+3,b+side+3,-h+1,b+run,-h-height+7],lit,edge,outline(1.25))
    poly([b+run-1,-h-height,b+side+3,-h-3],null,edge,3)
    tiles(a-over,-h,width+over*2,height,false,mix(roofColor,light,.47),roofColor,run)
    if(level>0 && r()<.57) {
      const start=-h/stories+5
      const panels=Math.floor(width/6)
      for(let i=0;i<panels;i++){
        const u=a+i*width/panels
        box(u,start,width/panels-.6,7,accent)
        if(i%2===1) dot(u+3,start+4,1,1,ivory)
      }
      box(a-1,start,width+2,2,ink)
    }
    if (level>0 && r()<.54) lantern(b,-h/stories+2,1.22)
    if(level>0 && r()<.37) {
      const sign = r()>.5 ? red:ivory
      box(a-6,-h+7,10,26,ink)
      box(a-5,-h+8,8,24,sign)
      c.fillStyle = sign===red ? ivory : ink
      c.font = 'bold 7px serif'
      const glyphs=['旅館','茶屋','酒処','本陣','山屋','薬師','桜屋'][Math.floor(r()*7)]
      for (let i=0;i<2;i++) c.fillText(glyphs[i],a-4.5,-h+18+i*8)
    }
    c.restore()
  }
  function street(level) {
    for(let x=-230,i=0;x<1850;i++) {
      place(347+level*511+i)
      const q = level===0 ? .61 : level===1 ? .94 : 1.38
      const w = (38+r()*43)*q
      const h = (21+r()*24)*q
      const y = [458,483,514][level] - Math.pow((x-800)/800,2)*(level===0?72:level===1?31:0) - (level===2?0:r()*14)
      house(x,y,w,h,level)
      x+=w*.86
    }
  }

  for(let i=0;i<93;i+=2) {
    place(i+980)
    const x = -180 + i*21
    const y = ridge(x,2)+52
    const h = 27+r()*41
    pine(x,y,h,dark,mix(mid,green,.4))
    if(r()<.41)grove(x,y+7,.59+r()*.53,r()<.27)
  }
  c.save()
  c.globalAlpha=.8
  street(0)
  for(let i=0;i<27;i+=2){
    place(i+4150)
    const x=i*79-175
    const y=453-((x-800)/800)**2*65
    grove(x,y,.6+r()*.94,r()<.51)
  }
  c.restore()
  for(let i=0;i<12;i++){
    place(i+67)
    const x=1250+(i%2?1:-1)*(42+r()*97)
    pine(x,433,63+r()*68,dark,green)
  }
  pagoda(1250,432)
  for(const [x,y,q] of [[188,384,1.5],[263,413,1.34],[385,440,1.15],[553,455,.86],[865,458,.78],[1124,429,1.6],[1178,430,.95],[1346,421,1.43],[1390,406,1.56],[1490,414,1.25]]) {
    place(x)
    grove(x,y,q,true)
  }
  street(1)
  if(!plan && !glass) {
    const haze = grad(376,92,ivory+'00',ivory+(wash?'90':film?'23':'33'))
    box(-200,376,2000,92,haze)
  }


  // Thin utility lines below the pagoda, crossing different roof planes.
  const poles = [[-52,391],[158,362],[348,344],[574,385],[756,420],[954,396],[1143,374],[1371,343],[1594,366],[1810,336]]
  c.save()
  c.globalAlpha = .72
  for(let i=0;i<poles.length;i++) {
    const [x,y]=poles[i]
    box(x-1.7,y,3.4,498-y,ink)
    stripe(x+.5,y,x+.5,489,wood,.78)
    for(let j=0;j<2;j++) {
      box(x-10,y+5+j*7,20,1.61,edge)
      for(let k=-1;k<=1;k+=2) {
        const u=x+k*7
        box(u-1,y+2+j*7,2,3,ink)
        dot(u,y+2+j*7,1.46,1.16,light,ink,.51)
        if(i>0 && (k===-1 || j===0)) {
          const [a,b]=poles[i-1]
          c.beginPath()
          c.moveTo(u,y+3+j*7)
          c.quadraticCurveTo((x+a)/2,(y+b)/2+26+j*7+k*6,a+k*7,b+3+j*7)
          finish(null,ink,(film||wash?.48:.69))
        }
      }
    }
  }

  c.restore()
  for(let i=0;i<21;i+=2) {
    place(i+717)
    const x=i*99-163
    grove(x,502,.68+r()*.95,r()<.52)
  }
  street(2)
  box(-230,500,2070,14,dark)
  box(-230,499,2070,2,ink)
  for(let i=0;i<2;i++){
    for(let x=-220;x<1830;) {
      const w=8+r()*14
      box(x,502+i*6,w,5,r()<.56?mid:roof,2)
      x+=w+1
    }
  }
  box(-230,512,2070,3,edge)
  c.restore()
}
