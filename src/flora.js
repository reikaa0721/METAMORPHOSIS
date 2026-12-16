// Blossom boughs. Branches follow tapering, ridged ribbons. Rosettes are
// distributed in several depth planes, with the light coming from above.
export function flora(c,p,s,r) {
  const ink = s===1, oil=s===2, pencil=s===3, pixel=s===4, cut=s===5,
    cel=s===6, glass=s===7, blue=s===8, clay=s===9, copper=s===10, film=s===11
  const etch=pencil||copper, relief=clay||film, graphic=cut||glass||clay||blue
  const {PI,cos,sin,sqrt,hypot,floor}=Math, tau=PI*2
  const palette = [
    ['#a93d42','#dc5b56','#fa8c7c','#ffaf98','#ffd2b7','#fff0d7'],
    ['#454240','#77706b','#a49c92','#cdc3b3','#e1d7c4','#f8efd9'],
    ['#883354','#be485c','#ff7582','#ffae95','#ffe2ad','#fffad6'],
    [p.mid,p.light,p.light,p.paper,p.paper,p.paper],
    ['#75254f','#ac2859','#ed5272','#ff8884','#ffc4ad','#fff1c2'],
    ['#972436','#c43252','#e75164','#ff7e85','#ffab9c','#ffddba'],
    ['#95275c','#db4f83','#fa7f9c','#ffa4b8','#ffccca','#fff5e5'],
    ['#72152c','#b82145','#dc3045','#fc5547','#ff945d','#ffe694'],
    [p.dark,p.dark,p.dark,p.sky,p.sky,p.sky],
    ['#822341','#d94252','#f36277','#ff93a2','#ffc0ba','#ffe1ca'],
    [p.mid,p.light,p.light,p.paper,p.paper,p.paper],
    ['#5d1822','#a42c33','#e36659','#f9957d','#ffbf92','#fff5b7']
  ][s]
  const bark = s===0 ? '#172832':p.ink
  const twig = s===0 ? '#532927':p.shade
  const line = (coords,col,w=1,closed=false,edge=null) => {
    c.beginPath()
    for(let i=0;i<coords.length;i+=2) c.lineTo(coords[i],coords[i+1])
    if(closed) {
      c.closePath()
      c.fillStyle=col
      c.fill()
    }
    if(!closed||edge) {
      c.strokeStyle=edge||col
      c.lineWidth=w
      c.stroke()
    }
  }
  const dot = (x,y,a,col) => {
    c.fillStyle=col
    c.beginPath()
    c.arc(x,y,a,0,tau)
    c.fill()
  }
  const bough = (pts) => {
    const trace=[]
    for(let i=1;i<pts.length;i++){
      const [x,y,d]=pts[i-1], [X,Y,D]=pts[i], len=hypot(X-x,Y-y)
      const l=glass?1:Math.ceil(len/5)
      for(let j=0;j<l;j++){
        const t=j/l, w=(d+(D-d)*t)*(1+(r()-.5)*(clay?.02:.16))
        const nx=(Y-y)/len, ny=(x-X)/len
        const wobble = (r()-.5)*Math.min(2,w*.4)
        trace.push([x+t*(X-x)+nx*wobble,y+t*(Y-y)+ny*wobble,nx*w,ny*w])
      }
    }
    trace.push(pts.at(-1))
    function side(a,start=0,end=trace.length-2){
      const path=[]
      for(let i=start;i<end;i++){
        const [x,y,u,v]=trace[i]
        path.push(x+u*a,y+v*a)
      }
      return path
    }
    const ribbon=(a,b,col)=>{
      const path=side(a)
      path.push(...pts.at(-1).slice(0,2))
      const back=side(b)
      for(let i=back.length-2;i>=0;i-=2) path.push(back[i],back[i+1])
      line(path,col,blue?1.1:.5,true,blue?p.ink:bark)
    }
    const big=pts[0][2]>5
    ribbon(-1,1,blue?p.sky:bark)
    if(big&&!blue){
      ribbon(.3,.91,etch?p.light:p.dark)
      if(!etch) ribbon(.64,.87,s===0?'#894935':p.wood)
      if(relief||oil)ribbon(.69,.78,p.gold)
      if(!cut&&!glass&&!clay){
        for(let i=0;i<trace.length*(etch?1.5:.6);i++){
          const j=floor(r()*(trace.length-2)), a=r()*2-1
          line(side(a,j,Math.min(trace.length-2,j+2+floor(r()*9))),
            a>.4 ? (r()<.75?bark:p.gold):p.mid,(etch?.35:.5)+r()*.65)
        }
      }
    }
  }
  const rosette = new Path2D(), facets = new Path2D(), veins = new Path2D(), bead = new Path2D()
  for(let j=0;j<5;j++){
    const t=j*tau/5
    const pt=(a,w)=>[cos(t+a)*w,sin(t+a)*w]
    if(!j) rosette.moveTo(...pt(-.628,.43))
    rosette.bezierCurveTo(...pt(-.95,.84),...pt(-.15,1.17),...pt(-.08,.98))
    rosette.lineTo(...pt(0,.82))
    rosette.lineTo(...pt(.09,1.02))
    rosette.bezierCurveTo(...pt(.29,1.11),...pt(.82,.86),...pt(.628,.43))
    if(!j) bead.moveTo(...pt(-.628,.54))
    bead.bezierCurveTo(...pt(-.7,1.34),...pt(.7,1.34),...pt(.628,.54))
    facets.lineTo(...pt(-.63,.47))
    facets.lineTo(...pt(-.32,.91))
    facets.lineTo(...pt(.2,1.05))
    for(let k=-1;k<=1;k++){
      veins.moveTo(...pt(k*.25,.12))
      veins.lineTo(...pt(k*.31,k===0?.72:.46))
    }
  }
  rosette.closePath()
  facets.closePath()
  bead.closePath()
  function flower(x,y,a,tone,angle){
    const col=palette[tone], outline=blue?p.ink:etch||glass?p.ink:palette[0]
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    if(oil){
      for(let i=0;i<5;i++){
        c.fillStyle=palette[Math.min(5,tone+floor(r()*2))]
        c.beginPath()
        c.ellipse(a*.36,0,a*.92,a*(.22+r()*.2),.16,0,tau)
        c.fill()
        c.rotate(1.25)
      }
    }else{
      c.scale(a,a*(.68+.32*r()))
      const shape=glass?facets:clay?bead:rosette
      c.fillStyle=col
      if(relief){
        const l=-1.4-angle
        const g=c.createRadialGradient(.4*cos(l),.4*sin(l),0,0,0,1.06)
        g.addColorStop(0,palette[Math.min(5,tone+2)])
        g.addColorStop(.52,col)
        g.addColorStop(1,palette[Math.max(0,tone-(film?2:1))])
        c.fillStyle=g
      }
      if(ink||film) c.globalAlpha=.56+r()*.4
      if(cut||clay){
        c.save()
        c.translate(.24*sin(angle),.26*cos(angle))
        c.fillStyle='#31152582'
        c.fill(shape)
        c.restore()
      }
      c.fill(shape)
      if(!relief&&!cut&&!ink&&!cel&&!pixel){
        c.lineWidth=(glass?1.26:blue?.65:etch?.67:.44)/a
        c.strokeStyle=outline
        c.stroke(shape)
      }
      if(a>5&&tone>1){
        if(etch||blue||glass||(!clay&&!cut&&!cel&&!film&&a>6)){
          c.strokeStyle=outline
          c.lineWidth=(glass?.62:.42)/a
          c.stroke(veins)
        }
        if(clay){
          for(let k=0;k<5;k++){
            const a=k*tau/5
            dot(.74*cos(a)+.1*cos(-1.4-angle),.74*sin(a)+.11*sin(-1.4-angle),.104,'#fff3c298')
          }
        }
        dot(0,0,clay||glass?.24:.16,blue?p.gold:etch?p.ink:clay?p.gold:palette[1])
        if(a>8&&!etch&&!blue&&!clay&&!glass){
          for(let j=0;j<5;j++)dot(.31*cos(j*1.26),.31*sin(j*1.26),.06,p.paper)
        }
      }
    }
    c.restore()
  }
  function leaf(x,y,a,ang){
    c.save()
    c.translate(x,y)
    c.rotate(ang)
    const edge=blue?p.ink:p.ink
    line([0,0,a*.48,-a*.22,a,-a*.15,a*.68,a*.12,a*.33,a*.15],
      r()<.46?p.green:r()<.45?p.leaf:p.wood,glass?1.5:.6,true,edge)
    line([0,0,a*.83,-a*.08],edge,.55)
    c.restore()
  }
  const cluster=(x,y,d)=>{
    if(!graphic&&!pixel&&!oil){
      // Buds on curved red pedicels, on the outside of the spray.
      for(let i=0;i<4;i++){
        const t=r()*tau
        const x1=x+d*cos(t)*1.24, y1=y+d*sin(t)*.89
        line([x,y,(x+x1)*.5+d*(r()-.5)*.4,(y+y1)*.5,x1,y1],ink?bark:twig,.78)
        if(i===0) flower(x1,y1,d*(.1+.09*r()),3,t)
        else {
          dot(x1,y1,d*.075,ink?bark:palette[0])
          dot(x1+d*.04,y1-d*.04,d*.052,palette[2])
        }
      }
    }
    const n=ink?5:graphic?7:etch?12:oil?16:21
    for(let j=0;j<n;j++){
      const t=r()*tau, rad=sqrt(r())
      const u=rad*cos(t),v=rad*sin(t)
      const a=d*(.11+.19*r())*(graphic?1.67:ink?.82:oil?1.31:1)
      const px=x+d*u,py=y+d*v*.68
      const tone=Math.min(5,Math.max(0,floor(3.02-v*2+u*.68+2.7*(r()-.45))))
      flower(px,py,a,tone,t)
    }
  }
  function spray(x,y,d,ang){
    const cx=x+cos(ang)*d*.52, cy=y+sin(ang)*d*.4
    for(let i=0;i<5;i++){
      const t=ang+(r()-.5)*2.65
      const px=cx+d*cos(t)*(.48+.76*r()),py=cy+d*sin(t)*(.3+.68*r())
      line([x,y,cx,cy,(px+cx)*.5+d*(r()-.5)*.2,(py+cy)*.5,px,py],blue?p.ink:twig,.62+r()*.7)
      if(r()<.53) leaf(px,py,d*(.21+r()*.26),t-.8)
      if(!ink&&r()<.7) flower(px,py,2+d*r()*.11,2,t)
    }
    cluster(cx,cy,d*.77)
    cluster(x,y,d)
  }
  c.save()
  c.lineJoin='round'
  c.lineCap='round'

  c.save();c.translate(0,54);c.scale(1,.96)
  // upper left, bare wood in the negative spaces
  bough([[-144,657,65],[-60,457,54],[-3,388,42],[12,340,37],[68,284,29],[110,264,22],[156,210,17],[193,202,14],[239,165,11],[292,163,8],[334,137,6],[371,129,4],[412,105,3],[451,104,1.5],[496,77,0]])
  bough([[-72,435,34],[-1,319,24],[4,264,20],[44,190,14],[47,165,9],[90,133,5],[115,124,0]])
  bough([[-10,373,25],[57,359,22],[91,322,15],[144,318,11],[183,289,7],[245,283,4],[301,246,0]])
  bough([[67,282,11],[115,201,6],[102,171,3],[125,142,0]])
  bough([[161,212,10],[218,216,6],[247,205,4],[305,222,1],[338,209,0]])
  bough([[233,166,8],[255,140,5],[294,126,2],[312,102,0]])
  bough([[360,132,5],[380,153,4],[415,148,2],[444,167,0]])
  bough([[373,130,4],[386,97,3],[385,68,2],[414,62,0]])
  bough([[405,112,3],[465,126,1],[488,119,0]])
  bough([[30,360,9],[82,379,4],[127,370,0]])
  bough([[-74,495,24],[-17,457,14],[12,413,9],[62,421,3],[98,409,0]])
  bough([[147,315,4],[174,334,3],[212,335,1],[226,349,0]])
  bough([[181,285,5],[178,258,2],[193,235,0]])
  for(const pt of [
    [465,91,24,-.5],[403,76,24,-1.45],[417,74,19,.33],[314,112,16,-1.01],[438,106,19,.44],[420,154,22,.27],[384,142,19,.9],
    [390,86,28,-1.28],[374,88,29,-2.3],[349,131,36,.1],[294,120,22,-.85],
    [324,202,23,-.3],[277,212,26,.3],[239,190,34,.52],[226,155,29,-1],
    [153,183,39,-1.12],[110,153,35,-.5],[45,157,45,-.44],[-22,155,39,-1.51],
    [28,234,38,.05],[115,251,34,-.5],[191,259,24,-.82],[279,257,26,-.27],[310,249,16,-.25],
    [234,299,34,-.53],[211,339,19,.45],[125,324,27,.69],[80,351,33,.41],
    [28,410,44,-.22],[4,480,37,-.71],[-48,518,44,-.03]
  ])spray(...pt)

  c.restore()
  // The nearer bough, deliberately larger in scale
  for(let j=0;j<125;j++){
    const x=1430+r()*234,y=842+r()*162-(x-1430)*.77
    leaf(x,y,32+r()*67,-3.24+r()*2.28)
  }
  bough([[1745,985,60],[1594,890,38],[1568,799,32],[1502,760,24],[1464,690,15],[1407,672,11],[1389,633,6],[1346,629,3],[1316,602,0]])
  bough([[1568,799,18],[1551,735,12],[1518,701,9],[1540,627,6],[1511,574,2],[1512,549,0]])
  bough([[1527,777,12],[1481,785,10],[1453,764,8],[1395,762,5],[1368,731,2],[1320,719,0]])
  bough([[1466,690,7],[1466,661,5],[1432,636,3],[1422,592,0]])
  bough([[1626,919,26],[1562,867,17],[1471,852,13],[1421,829,6],[1353,838,0]])
  bough([[1620,848,11],[1640,711,9],[1585,645,6],[1581,604,2],[1595,580,0]])
  for(let j=0;j<53;j++){
    const x=1450+r()*189,y=820+r()*119-(x-1450)*.4
    leaf(x,y,15+r()*53,-3.3+r()*2)
  }
  for(const pt of [
    [1503,876,56,-2.37],[1600,885,62,-2.71],[1479,903,32,-2.34],[1352,840,29,2.71],[1315,718,19,3.37],
    [1522,588,42,-1.08],[1600,623,39,-1.9],[1537,661,44,-.47],
    [1366,626,34,-2.49],[1437,626,32,-2.04],[1414,679,36,-3.1],
    [1375,735,26,-2.3],[1458,748,43,-2.55],[1510,726,50,-.68],
    [1582,726,42,-.55],[1464,839,47,-2.94],[1531,826,58,-1.5],
    [1617,848,53,-1.67],[1518,897,41,-.42]
  ])spray(...pt)
  // Sparse flower spurs extend off the main mass. These run last so detail
  // changes above never affect placement of the underlying wood.
  for(const [x,y,angle] of [[460,124,-.09],[291,162,-.48],[204,213,-1.3],
    [298,247,-.63],[165,303,.38],[243,283,-.33],[61,155,-.85],
    [432,105,.34],[1358,839,3.6],[1379,743,3.6],[1432,636,3.91]]){
    c.save();if(x<600){c.translate(0,54);c.scale(1,.96)}
    const n=4, len=11
    let px=x,py=y
    for(let i=1;i<=n;i++){
      const a=angle+i*.056,x0=x+cos(a)*i*len,y0=y+sin(a)*i*len
      const b=angle+(i%2?.67:-.82), x1=x0+cos(b)*12,y1=y0+sin(b)*12
      line([px,py,x0,y0,x1,y1],bark,.92)
      px=x0
      py=y0
      if(i===2) leaf(x1,y1,14,b)
      else {
        flower(x1,y1,i===3?5.2:2.8,3,b)
        dot(x0,y0,1.8,blue?p.ink:palette[0])
      }
    }
    c.restore()
  }
  c.restore()
}
