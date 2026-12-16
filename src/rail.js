// The low-deck viaduct and a private railway's three-car electric set.
// Coordinates remain local to the vehicle so pantographs follow the contact line.
function kit(c,p,s) {
  const ink=p.ink, radius=[1,1,.9,.8,0,.35,1,.3,.7,1.9,.8,1][s]
  const lineWeight=[1,.84,1.1,.67,1,.65,.84,1.55,.7,.57,.77,.61][s]
  c.lineJoin=s===4?'miter':'round'
  c.lineCap=s===4?'square':'round'
  function finish(fill,color,w) {
    if(fill){c.fillStyle=fill;c.fill()}
    if(color && w){c.lineWidth=w*lineWeight;c.strokeStyle=color;c.stroke()}
  }
  function box(x,y,w,h,f,b,a=1,r=0) {
    c.beginPath()
    if(r && radius) c.roundRect(x,y,w,h,r*radius)
    else c.rect(x,y,w,h)
    finish(f,b,a)
  }
  function path(points,close) {
    c.beginPath()
    c.moveTo(points[0],points[1])
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    if(close)c.closePath()
  }
  function poly(pts,f,b,a=1){path(pts,true);finish(f,b,a)}
  function line(points,b=ink,a=1){path(points,false);finish(null,b,a)}
  function dot(x,y,r,f,b,a=1) {
    c.beginPath()
    c.arc(x,y,r,0,Math.PI*2)
    finish(f,b,a)
  }
  function grad(y,h,...stops) {
    const g=c.createLinearGradient(0,y,0,y+h)
    stops.forEach((stop,i)=>g.addColorStop(i/(stops.length-1),stop))
    return g
  }
  function label(x,y,size,msg,col,align='center'){
    c.fillStyle=col;c.font='bold '+size+'px "Noto Sans CJK JP",sans-serif'
    c.textAlign=align;c.fillText(msg,x,y)
  }
  return {box,line,poly,dot,grad,label}
}

export function bridge(c,p,s,r) {
  c.save()
  const {box,line,poly,dot,grad,label}=kit(c,p,s)
  const {ink,dark,mid,light,wood,gold,paper}=p
  const bp=s===8, shadow=s===5, model=s===9, glass=s===7
  const realistic=model||s===11, etch=s===3||s===10
  // Catenary hangs in scallops from a messenger wire, the contact wire is level.
  for(let x=-460;x<1800;x+=500) {
    c.strokeStyle=ink;c.lineWidth=bp?.68:1.25
    c.beginPath();c.moveTo(x,403);c.quadraticCurveTo(x+250,445,x+500,403);c.stroke()
    c.lineWidth=.85
    c.beginPath();c.moveTo(x,413);c.quadraticCurveTo(x+250,436,x+500,413);c.stroke()
    for(let n=1;n<10;n++) {
      let t=n*.1,z=x+t*500
      line([z,403+84*t*(1-t),z,433],ink,.77)
      box(z-2,432,4,2,ink)
    }
  }
  for(let x=40;x<=1540;x+=500) {
    const a=x<800?1:-1
    c.save();c.translate(x,0);c.scale(a,1)
    poly([-4,553,-2,393,2,393,4,553],dark,ink)
    line([-2,396,-3,546],gold,1.3)
    for(const y of [395,404,430,518,524])box(-4,y,8,2.6,ink)
    line([-16,403,41,433,-3,433,-3,440,17,433],ink,1.65)
    line([-9,413,33,413,-1,397],ink,1.65)
    for(const y of [403,413]) {
      box(-15,y-1,26,2.8,ink)
      for(let q=1;q<4;q++)box(7,y-q*2.5,5.5,2,paper,ink,.52,1)
    }
    box(-4.8,526,9.6,26,dark,ink)
    if(!bp)for(let i=0;i<3;i++)poly([-3.8,528+i*6,3.8,531+i*6,3.8,534+i*6,-3.8,531+i*6],gold)
    c.restore()
  }
  line([-230,433,1830,433],ink,1.42)
  // The deck occludes the sky in a narrow strip of water beside its piers.
  if(!bp) {
    box(-210,613,2020,47,grad(613,47,ink+'00',ink+'36',ink+'44',ink+'00'))
    for(let x=-210;x<=1800;x+=250) {
      c.globalAlpha=.28
      poly([x-23,640,x+27,640,x+6,656,x-65,656],ink)
      c.globalAlpha=1
    }
  }
  // Cutwaters and blockwork. Reflections break into narrow horizontal lines.
  for(let x=-210;x<=1800;x+=250) {
    c.save();c.translate(x,0)
    const side=x<800?-1:1
    c.scale(side,1)
    for(let i=0;i<43;i++) {
      let y=649+r()*32
      c.globalAlpha=(681-y)/49
      box(-34+r()*53,y,r()*38,.6+r()*3.8,(i%5)?dark:light)
    }
    c.globalAlpha=1
    const stones=realistic?grad(598,50,ink,mid,light,dark):mid
    poly([-18,596,19,596,24,646,-24,646],stones,ink,1.4)
    c.save();c.clip()
    for(let j=0;j<6;j++) {
      for(let k=-2;k<2;k++) {
        let q=k*18+(j%2)*9,y=599+j*8
        c.globalAlpha=r()*.4+.15
        box(q,y,18,8,[light,dark,wood,mid][Math.floor(r()*4)],ink,1,.8)
        c.globalAlpha=.6;line([q+1,y+.8,q+16,y+.8],paper,.66)
      }
    }
    c.globalAlpha=1
    poly([9,597,19,597,28,648,13,648],dark)
    poly([-19,601,20,601,22,624,10,613,-20,608],dark)
    line([-19,608,-23,644],gold,2)
    if(etch)for(let j=0;j<40;j++)line([-20+j,643,-13+j,624],ink,.48)
    c.restore()
    box(-26,639,52,10,dark,ink,1.2,2)
    box(-26,639,36,2,light)
    box(-23,598,46,6,dark,ink,1.3,1)
    box(-28,592,56,7,mid,ink,1.3,1)
    box(-26,596,52,3,ink)
    for(let j=0;j<9;j++)box(-41+r()*64,647+r()*8,8+r()*25,.5+r(),j%2?paper:light)
    c.restore()
  }
  // Warren lattice girders, with a second bracing plane visible behind the first.
  for(let x=-210;x<1800;x+=250) {
    for(let j=0;j<5;j++) {
      let a=x+j*50
      const span=[a,592,a+25,562,a+50,592]
      if(glass)poly(span,(j%2)?mid:light,ink)
      line([a,562,a+25,592,a+50,562],dark,3)
      line([a+25,564,a+25,590],ink,1.8)
      line(span,ink,7.5)
      line(span,model?mid:dark,4.5)
      line([a-.6,590,a+24.5,561],light,1.25)
      for(let z of [a,a+50]) {
        poly([z-10,592,z,581,z+10,592],dark,ink,1)
        dot(z,587,1,light)
      }
    }
    box(x-5,559,10,35,dark,ink,1.6)
    line([x-3,562,x-3,592],light,1)
    if(bp) {
      line([x,602,x,630],ink)
      line([x,624,x+250,624],ink,.8)
      poly([x,624,x+10,622,x+10,626],ink)
      poly([x+250,624,x+240,622,x+240,626],ink)
      label(x+125,620,9,'18 500',ink)
    }
  }
  box(-220,590,2050,6,dark,ink,1.5)
  box(-220,590,2050,1,light)
  box(-220,594,2050,2,ink)
  box(-220,551,2050,11,dark,ink,1.4)
  box(-220,558,2050,1.9,mid)
  box(-220,551,2050,1.7,gold)
  for(let x=-210;x<1810;x+=12.5) {
    box(x,553,8,3,ink)
    box(x,552,8,1,wood)
    box(x-1,558,2,5,ink)
    dot(x,559,.77,light)
  }
  // Alternate span construction by medium.
  if(shadow||model)for(let x=-210;x<1800;x+=250) {
    if(shadow) {
      c.shadowColor='#37120abb';c.shadowBlur=3;c.shadowOffsetY=5
      poly([x,558,x+250,558,x+250,603,x+220,601,x+167,585,x+83,585,x+30,601,x,603],dark)
      c.shadowColor='transparent'
      poly([x,562,x+250,562,x+221,580,x+29,580],mid)
      for(let j=0;j<7;j++) {
        let z=x+29+j*28
        poly([z,580,z+26,580,z+13,562],dark)
        poly([z+13,562,z+26,580,z+22,580],light)
      }
      poly([x,556,x+32,580,x,603],light)
      poly([x+250,556,x+218,580,x+250,603],mid)
      poly([x-15,566,x,554,x+15,566,x,578],gold)
      poly([x-15,566,x,554,x,578],paper)
    } else {
      box(x-1,554,252,43,grad(554,43,dark,mid,mid,dark),ink,1,4)
      line([x+5,561,x+245,561],light,3.7)
      for(let j=0;j<6;j++) {
        let z=x+21+j*41.6
        dot(z,578,14,grad(564,28,dark,light),ink,.8)
        dot(z,578,11.5,grad(566,24,ink,dark,mid))
      }
      box(x-5,557,10,40,grad(557,40,light,mid,dark),ink,1,2)
    }
  }
  if(glass)for(let x=-210;x<1800;x+=50) {
    dot(x+25,577,7,gold,ink,1.6)
    dot(x+25,577,3,p.red,ink,.9)
  }
  if(s===1||s===2)for(let i=0;i<680;i++) {
    const x=r()*2000-200,y=552+r()*46
    c.globalAlpha=r()*(s===2?.7:.42)
    line([x,y,x+r()*24,y+r()*3-1.5],[light,ink,mid,gold][i%4],r()*2.7)
  }
  if(s===11)for(let x=-210;x<1800;x+=250) {
    for(let z=x+25;z<x+250;z+=50)box(z,560,11,.55,gold)
    dot(x,557,2,paper)
    let glow=c.createRadialGradient(x,557,1,x,557,21)
    glow.addColorStop(0,'#ffdd8c99');glow.addColorStop(1,'#ff612800')
    box(x-22,535,44,44,glow)
  }
  c.restore()
}

export function train(c,p,s,r) {
  c.save()
  const {box,line,poly,dot,grad,label}=kit(c,p,s)
  const {ink,dark,mid,light,paper,blush,gold,pink}=p
  const plan=s===8, pencil=s===3, etch=s===10, wash=s===1
  const clay=s===9, film=s===11, lead=s===7, cut=s===5, pix=s===4, oil=s===2
  const real=film||clay, technical=pencil||plan
  const red=technical?paper:wash?mid:p.red
  const scarlet=technical?light:wash?dark:p.shade
  const cream=plan?dark:paper
  const body=real?grad(463,77,p.shade,red,red,pink,red,red,p.shade):red
  const roof=real?grad(458,11,paper,light,dark):light
  const band=real?grad(476,38,gold,cream,cream,blush):cream
  const window=film?grad(481,28,mid,gold,blush,gold):technical?cream:grad(481,27,ink,dark,mid)
  function wheel(x) {
    dot(x,544,7.2,ink,ink)
    dot(x,544,5,dark,mid,.9)
    dot(x,544,2.2,mid,ink)
  }
  function pantograph(x) {
    c.save();c.translate(x,0)
    for(const z of [-13,13])box(z-2,451,4,7,mid,ink)
    box(-21,450,42,3,dark,ink)
    line([0,450,-23,442,0,434,23,442,0,450],ink,2.15)
    line([-13,450,11,442,-8,434],ink,1.5)
    line([-20,437,-15,434,15,434,20,437],ink,1.7)
    line([-12,434,12,434],dark,2.6)
    c.restore()
  }
  // Each window has a separate stream, so changing paint algorithms cannot
  // reseat the passengers or turn them in their seats.
  const manifest=(r()*4294967295)>>>0
  let carriage
  function passenger(x,y,seat) {
    c.save();c.translate(x,y);c.scale(seat()>.5?1:-1,1)
    dot(0,0,3.25,ink)
    poly([-2,.2,3,-1,4,1,3,2,2,3.7,-1,3.7],ink)
    if(seat()>.62)dot(-3,0,2.4,ink)
    box(-5,3,10,11,ink,null,0,4)
    c.restore()
  }
  function pane(x,y,w,h,cab=false) {
    let n=(manifest+Math.imul(x+carriage*313,0x9e3779b9))>>>0
    const seat=()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296)
    box(x-1,y-1,w+2,h+2,clay?grad(y,h,dark,light,paper):mid,ink,1.2,clay?6:2.1)
    box(x,y,w,h,window,ink,1,clay?5:1.5)
    c.save();c.clip()
    if(!plan&&!pencil) {
      box(x,y+1,w,2,ink)
      box(x+1,y+2,w-2,1.3,gold)
      c.globalAlpha=film?.74:.33
      box(x+1,y+6,w-2,h-8,(r()>.45)?gold:light)
      c.globalAlpha=1
    }
    if(w>15 && !cab && !clay) {
      line([x+6,y+2,x+6,y+8],ink,.9)
      dot(x+6,y+8,1.38,null,ink,.6)
    }
    if(!cab && w>=16) {
      if(seat()>.12)passenger(x+w*.29,y+h-10-seat()*3,seat)
      if(seat()>.46)passenger(x+w*.73,y+h-9-seat()*3,seat)
    }
    if(cab && w>11 && x<220) {
      passenger(x+w*.43,y+h-11,seat)
      box(x+w*.43-4,y+h-14,9,2,ink)
    }
    if(clay) {
      line([x+3,y+6,x+6,y+4],paper,2.5)
      dot(x+2.6,y+9,.85,paper)
    } else if(lead) {
      poly([x,y,x+w,y,x+w,y+h],gold,ink)
      line([x+w,y,x,y+h],ink)
    } else if(!pix) {
      c.globalAlpha=film?.15:.32
      poly([x+w*.8,y,x+w,y,x+w*.23,y+h,x,y+h],paper)
      c.globalAlpha=.2
      poly([x+w*.42,y,x+w*.62,y,x,y+h*.95,x,y+h*.66],paper)
      c.globalAlpha=1
    }
    c.restore()
    line([x,y+h+1,x+w,y+h+1],gold,.84)
    if(w>=16&&!cab&&!clay) {
      box(x+w/2-1,y,2,h,ink)
      box(x,y+h*.28,w,1.2,ink)
    }
  }
  function lamp(x,y) {
    dot(x,y,4,ink,paper,.65)
    dot(x,y,2.9,gold)
    dot(x-.35,y-.35,2.1,paper)
    if(film) {
      const glow=c.createRadialGradient(x,y,0,x,y,24)
      glow.addColorStop(0,'#fffdda');glow.addColorStop(.22,'#ffbd5699');glow.addColorStop(1,'#ff903000')
      box(x-24,y-24,48,48,glow)
    }
  }
  // Three cars share the same rig. Leading cab reveals the rounded return face.
  for(let i=0;i<3;i++) {
    carriage=i
    c.save()
    c.translate(-338+i*216,0)
    if(i<2) {
      box(204,474,19,58,ink)
      for(let j=0;j<3;j++)box(209+j*2.8,476,1.4,52,mid)
      box(207,538,10,4,dark,ink)
    }
    box(5,531,201,10,ink)
    box(54,539,100,9,dark,ink,1.2,1.1)
    for(let j=0;j<9;j++)box(57+j*11,541,8,5,ink)
    for(let x of [32,178]) {
      wheel(x-12);wheel(x+12)
      box(x-18,538,36,7,mid,ink,1,2)
      box(x-6,540,12,7,ink)
      for(let z of [-1,1])dot(x+12*z,543,2.2,dark,ink,.8)
    }
    if(i!==1)pantograph(i?48:160)
    const nose=i===2
    for(const x of [25,88,114,nose?164:183]) {
      box(x-11,454,22,7,mid,ink,1.15,3)
      box(x-9,454,18,1.8,paper)
      for(let j=-7;j<9;j+=4)box(x+j,456,2,3,dark)
    }
    const w=nose?242:210
    box(0,458,nose?216:w,77,body,ink,1.8,clay?13:9)
    c.save();c.clip()
    box(-1,457,w+2,10,roof,ink,1.4)
    for(let x=9;!clay&&x<w;x+=17) {
      line([x+2,458,x,466],mid,.76)
      if(etch)for(let j=0;j<13;j+=3)line([x+j,459,x+j-1,463],ink,.55)
    }
    box(1,465,w,2,dark)
    box(0,469,w,1.25,pink)
    box(-1,477,w+2,36,band,ink,.95)
    box(0,513,w,2.25,scarlet)
    box(0,517,w,1.9,cream)
    box(0,530,w,5,scarlet)
    if(clay) {
      box(8,469,w-16,5,grad(469,5,blush,pink),null,0,3)
      box(8,514,w-16,5,grad(514,5,paper,gold),null,0,3)
    }
    if(etch||pencil) {
      for(let x=-8;x<w;x+=2.3)line([x,531,x+7,520],ink,etch?.87:.46)
    }
    if(oil||wash)for(let k=0;k<130;k++) {
      c.globalAlpha=.25*r()
      let x=r()*207,y=466+r()*69
      line([x,y,x+5+r()*14,y-1],(k%2)?pink:ink,r()*2.6)
    }
    c.globalAlpha=1
    c.restore()
    box(4,533,202,4,dark,ink,1,1.5)
    box(7,533,199,1,gold)
    // Paired passenger doors, with individual thresholds.
    for(let x of [12,92,172]) {
      if(clay) {
        box(x,473,26,59,grad(473,59,dark,red,light),null,0,6)
        box(x+1,475,24,57,grad(475,57,paper,blush,red),null,0,5)
        pane(x+5,482,16,24)
        dot(x+19,511,2,gold,scarlet,1.2)
        continue
      }
      box(x,473,26,59,null,ink,1.15,2.3)
      box(x+.8,474,1.1,56,scarlet)
      line([x+13,474,x+13,531],ink)
      for(let a of [x+3,x+15])pane(a,482,8,23)
      box(x-1,530,28,2,gold,ink,.76)
      box(x+9.5,510,2,3,ink);box(x+14,510,2,3,ink)
      dot(x+13,470,1.38,gold,ink,.6)
    }
    for(let x of [43,67,123,147])pane(x,482,20,25)
    for(let x of [42,121]) {
      line([x,509,x+46,509],scarlet,.82)
      line([x,511,x+46,511],dark,.73)
    }
    if(!clay) {
      label(145,527.8,6.3,'モ ハ  '+(630+i),technical?ink:cream)
      dot(65,524,4.2,null,cream,1)
      line([59,525,63,525,65,522,67,525,71,525],cream,1)
      for(let z=0;z<3;z++)box(79,523+z*2,9,1,scarlet)
      box(46,469,23,6,ink,null,0,.8)
      label(57.5,474,4.72,'富 士 見',paper)
    } else {
      dot(65,525,5,gold,scarlet,1.5)
      dot(64,524,2.4,paper)
    }
    if(!i) {
      box(2,479,6,24,dark,ink,.8,1.2)
      dot(5,523,1.75,gold,ink,.7)
    }
    if(nose) {
      c.save()
      const tilt=pix||plan?0:-.135
      c.transform(1,tilt,0,1,0,-203*tilt)
      const curve=clay?11:7
      box(203,458,39,17,roof,ink,1.3,curve)
      line([198,459,235,459],paper,1.3)
      box(203,465,39,69,scarlet,ink,1.45,curve)
      box(205,466,36,64,body,null,0,curve)
      box(203,477,39,36,band,ink,.85,2.4)
      if(!technical) {
        c.globalAlpha=.2
        box(203,465,39,69,ink,null,0,curve)
        c.globalAlpha=1
        line([240,472,240,512],gold,1.5)
      }
      box(208,468,27,8,ink,gold,.52,2)
      label(221.5,474.4,6.5,'富士見',paper)
      pane(206,481,14,25,true);pane(225,481,13,25,true)
      line([218,508,211,499],ink,1)
      line([236,508,229,499],ink,1)
      box(204,517,37,2,cream)
      lamp(211,519);lamp(234,519)
      box(218,523,10,5,scarlet,ink,.55,1)
      box(206,532,34,7,dark,ink,1.14,2)
      box(214,535,17,9,mid,ink,1.1,1.3)
      box(219,537,9,5,ink)
      line([240,477,247,477,247,485],ink,1.65)
      box(245,483,4,7,mid,ink,.95,1.7)
      c.restore()
      if(film) {
        const beam=c.createLinearGradient(235,0,341,0)
        beam.addColorStop(0,'#ffdf9680');beam.addColorStop(1,'#fff7db00')
        poly([235,514,341,504,341,549,235,516],beam)
      }
    }
    if(cut) {
      poly([0,531,205,531,198,536,8,536],'#321c163d')
      poly([3,466,199,466,191,474,13,474],'#370b1930')
      for(let x of [12,92,172])poly([x+26,473,x+31,479,x+31,529,x+26,531],'#341e234d')
    }
    if(s===6 || film) {
      c.globalAlpha=.24
      poly([155,468,182,468,127,531,114,531],paper)
      poly([145,468,148,468,108,531,105,531],paper)
      c.globalAlpha=1
      line([7,459,201,459],paper,1.3)
    }
    if(plan) {
      line([1,468,1,442,w,442,w,470],ink,.84)
      label(w/2,439,7,'15 920',ink)
    }
    c.restore()
  }
  c.restore()
}
