import {rng} from './palette.js'
const sin=Math.sin,cos=Math.cos
export function river(c,p,s,r) {
  const print=s===0, flat=[4,5,7,8].includes(s)
  const g=c.createLinearGradient(0,511,0,980)
  g.addColorStop(0,p.light)
  g.addColorStop(.31,p.water)
  g.addColorStop(1,p.dark)
  c.fillStyle=g
  c.fillRect(-200,510,2000,510)
  // The opposite bank reflected in broken bands
  const z=c.getTransform().a
  const copy=new OffscreenCanvas(c.canvas.width,Math.ceil(512*z))
  copy.getContext("2d",{willReadFrequently:true}).drawImage(c.canvas,0,0)
  for(let y=0;y<445;){
    let h=1+r()*(2+y*.024)
    c.globalAlpha=.56-y*.001
    c.drawImage(copy,0,(510-y*.7-h)*z,c.canvas.width,h*z,-200+(r()-.5)*(6+y*.23),510+y,2000,h+.4)
    y+=h
  }
  c.globalAlpha=.28
  c.fillStyle=p.ink
  c.fillRect(-200,510,2000,7)
  c.lineCap='round'
  for(let i=0;i<3800;i++){
    const x=r()*2000-200,y=514+500*r(),k=(y-450)/300
    const lit=Math.abs(x-1020)<(r()**2)*170*k
    c.globalAlpha=lit?r()*.85:r()*(print?.66:.45)
    c.strokeStyle=lit?(r()<.6?p.paper:p.gold):[p.dark,p.light,p.mid,p.water,p.paper][i%5]
    c.lineWidth=(.4+r()*(s===2?5:2))*k
    c.beginPath()
    c.moveTo(x,y)
    const w=(3+r()**2*80)*k
    if(flat)c.lineTo(x+w,y)
    else c.bezierCurveTo(x+w*.34,y-2*k,x+w*.79,y+1.6*k,x+w,y-.4)
    c.stroke()
  }
  if(print||s===10||s===8) {
    for(let i=0;i<90;i++) {
      const x=2000*r()-200,y=610+r()*388
      c.strokeStyle=i%3?p.ink:p.paper
      c.lineWidth=.8;c.globalAlpha=.44
      for(let n=0;n<4;n++) {
        c.beginPath()
        c.moveTo(x+n*5,y+n*3)
        for(let j=0;j<3;j++) c.quadraticCurveTo(x+30+j*60,y-6+n*4,x+60+j*60,y+n*3)
        c.stroke()
      }
    }
  }
  c.globalAlpha=1
}

export function current(c,p,s,t,train,trains) {
  c.save()
  const r=rng(191)
  // Thin mirrored slices scroll independently of the carriage.
  for(const x of trains)for(let i=0;i<34;i++) {
    const d=i/34
    c.globalAlpha=(1-d)*.44
    const dx=sin(2*t+i*3)*16+sin(i+t)*12
    c.drawImage(train,0,train.height*(.924-d*.76),train.width,train.height*.024,x-356+dx,647+i*2.6,800,2.55)
  }
  for(let i=0;i<330;i++){
    const y=598+390*r(), a=r()*6.28+t*(.8+r()*1.3)
    const lit=i<112
    const x=lit?1020+(r()-.5)*(y-500)*r()+11*sin(a):((r()*2000+18*t)%2000)-200
    c.globalAlpha=(.48+.47*sin(a))*(lit?.95:.62)
    c.fillStyle=lit?(i%3?p.paper:p.gold):i%2?p.light:p.dark
    const w=(1+18*r())*(1.2+sin(a))
    c.fillRect(x-w/2,y+3*sin(a),w,.6+2*r())
    if(lit&&i%5===0)c.fillRect(x,y-5+3*sin(a),1.5,12)
  }
  c.restore()
}

export function life(c,p,s,t,gust) {
  c.save()
  let r=rng(408)
  c.fillStyle=p.ink
  for(let i=0;i<13;i++){
    const x=1780-((810+39*t+r()*420)%2000)
    const y=122+r()*95+sin(i+t*.6)*7-52*sin(x/155)
    const w=4+r()*11,m=sin(4*t+i)*.48
    c.beginPath()
    c.moveTo(x-w,y-w*m);c.quadraticCurveTo(x-w*.4,y-w*(.43+m),x,y)
    c.quadraticCurveTo(x+w*.4,y-w*(.45+m),x+w,y-w*m-w*.22)
    c.quadraticCurveTo(x+w*.5,y-w*(.25+m),x+1,y+w*.2)
    c.quadraticCurveTo(x-w*.4,y-w*(.27+m),x-w,y-w*m)
    c.fill()
  }
  for(let i=0;i<115;i++) {
    const size=1.2+Math.pow(r(),3)*7, a=r()*7+t*(1.5+r()*1.5)
    const x=(r()*2100+(44+size*8)*t+gust*320)%2100-260+sin(a)*17
    const y=(r()*1200+(12+size*3)*t)%1200-162+33*cos(a*.49)+gust*50*sin(a*.4)
    c.save()
    c.translate(x,y); c.rotate(a*.7)
    c.fillStyle=i%3===0?p.pink:p.blush
    c.scale(size,size*(.22+.52*Math.abs(cos(a))))
    c.beginPath()
    if(s===4)c.rect(-1,-.5,2,1)
    else { c.moveTo(-1.25,0);c.bezierCurveTo(-.3,-1,1,-1,1,-.3);c.lineTo(.74,0);c.bezierCurveTo(1.7,.66,.1,1.3,-1.25,0) }
    c.fill(); c.restore()
  }
  c.restore()
}
