import {rng} from './palette.js'

// Paint deposited along the local tangent of the underlying forms.
function impasto(c,w,h,r) {
  const {data}=c.getImageData(0,0,w,h)
  const v=i=>data[i]+data[i+1]*2+data[i+2]
  c.globalCompositeOperation='source-atop'
  c.lineCap='round'
  for(let pass=0;pass<2;pass++){
    const radius=pass?3:6
    for(let j=0;j<w*h/(radius*radius*1.65);j++){
      const x=5+(r()*(w-10)|0),y=5+(r()*(h-10)|0),i=(x+w*y)*4
      if(!data[i+3])continue
      const d=v(i+12)-v(i-12),e=v(i+12*w)-v(i-12*w)
      const a=(Math.abs(d)+Math.abs(e)>60?Math.atan2(-d,e):Math.sin(x/90)*.45+Math.cos(y/40)*.45)+(r()-.5)
      const dx=Math.cos(a)*radius*1.2,dy=Math.sin(a)*radius*1.2,l=(r()-.5)*36
      c.globalAlpha=pass?.49:.57
      c.strokeStyle='rgb('+(data[i]+l)+','+(data[i+1]+l)+','+(data[i+2]+l)+')'
      c.lineWidth=radius*(.6+r()*.66)
      c.beginPath();c.moveTo(x-dx,y-dy);c.quadraticCurveTo(x+dy*.43,y-dx*.43,x+dx,y+dy);c.stroke()
      c.strokeStyle=l>0?'#fff4ca':'#291e50'
      c.globalAlpha=.145;c.lineWidth=.88;c.stroke()
    }
  }
}
export function surface(c,s,front){
  const r=rng(897)
  const w=c.canvas.width,h=c.canvas.height
  c.save()
  if(s===2){
    c.resetTransform()
    impasto(c,w,h,r)
  } else if(s===7){
    c.globalCompositeOperation='source-atop'
    const pt=(x,y)=>[x+(r()-.5)*44,y+(r()-.5)*25]
    c.lineWidth=2.8;c.strokeStyle='#120f22aa'
    let last
    for(let j=-1;j<26;j++){
      const row=Array.from({length:35},(_,i)=>pt(i*65-280+j%2*25,j*45))
      if(last&&(front||j>=9))for(let i=1;i<row.length;i++){
        c.beginPath();c.moveTo(...last[i-1]);c.lineTo(...last[i])
        if(r()<.18)c.lineTo(...row[i-1])
        c.lineTo(...row[i]);c.lineTo(...row[i-1]);c.closePath()
        c.fillStyle=r()<.5?'#ffd56322':'#15065d38';c.fill();c.stroke()
      }
      last=row
    }
  } else if([3,8,10].includes(s)){
    c.globalCompositeOperation='source-atop'
    c.lineWidth=s===8?.64:.74
    c.strokeStyle=s===8?'#d1ffff45':s===3?'#372d2325':'#44201580'
    for(let j=0;j<2;j++){
      c.beginPath()
      for(let i=-1300;i<3100;i+=s===8?28:s===3?3:3.8){
        if(s===8){c.moveTo(i,0);c.lineTo(i,1000);c.moveTo(-200,i);c.lineTo(1800,i)}
        else if(s===10) {
          c.moveTo(-200,i)
          for(let x=-200;x<1800;x+=20)c.lineTo(x,i+5*Math.sin(x*.022+i*.023)+x*(j?.34:-.03))
        }else{c.moveTo(i+r()*3,0);c.lineTo(i+(j?810:-720)+r()*8,1000)}
      }
      c.stroke()
      if(s===8)break
      c.globalAlpha=.48
    }
  }
  c.restore()

  // Set the tooth of the paper once, including on the moving carriage.
  const tooth=[.14,.125,.06,.18,0,.07,.028,.095,.048,.045,.17,.085][s]
  if(!tooth)return
  const pixels=c.getImageData(0,0,w,h),d=pixels.data
  for(let i=0;i<d.length;i+=4){
    if(d[i+3]===0)continue
    const v=(r()-.5)*tooth
    for(let j=i;j<i+3;j++){
      const l=d[j]/255
      d[j]+=510*v*l*(1-l)
    }
  }
  c.putImageData(pixels,0,0)
}
