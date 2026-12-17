// A shallow river skiff. The blade, wrists and shoulders share a sweep phase.
export function ferry(c,p,s,t) {
  const x=1070-16*t+Math.floor((16*t+970)/2440)*2440
  const y=679+Math.sin(t*.35)*5
  const beat=Math.sin(2*t), sway=beat*2
  c.save()
  c.translate(x,y)
  c.lineCap='round'
  c.lineJoin='round'
  const mark=(d,fill,line=p.ink,w=1.35)=>{
    const path=new Path2D(d)
    if(fill){c.fillStyle=fill;c.fill(path)}
    if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(path)}
  }
  const rip=(x,y,w,h,a,color)=>{
    c.globalAlpha=a;c.strokeStyle=color;c.lineWidth=1
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.stroke()
  }
  for(let i=0;i<12;i++){
    const k=(t*.45+i/12)%1
    rip(50+k*110,2+k*8,15+k*56,2+9*k,(1-k)*.76,p.paper)
  }
  for(let i=0;i<14;i++){
    const a=Math.sin(i*5+t*2)
    rip(a*7,i*2,62-i*3+a*6,1.2,.52-i*.03,i%4?p.ink:p.gold)
  }
  c.globalAlpha=1
  c.rotate(.016*Math.sin(t*1.6))
  mark('M-91 -21 Q-66 -1 -51 1 Q2 6 61 1 L81 -15 Q9 -8 -91 -21Z',p.wood)
  mark('M-82 -14 Q-20 0 71 -8 L60 1 Q-13 8 -61 -1Z',p.dark)
  mark('M-78 -14 Q-20 -3 69 -9',null,p.gold,1)
  mark('M-92 -21 Q-24 -11 81 -15',null,p.ink,3)
  mark('M-92 -22 Q-24 -12 81 -16',null,p.paper,.95)
  // Reed canopy, ties, shadowed cabin and vermilion lantern.
  mark('M-47 -17 V-37 H2 V-14Z',p.ink)
  mark('M-43 -18 V-35 H-24 V-16Z',p.shade)
  mark('M-54 -31 Q-52 -47 -40 -45 L-1 -43 Q8 -41 8 -29Z',s===8?p.dark:p.gold)
  for(let j=0;j<10;j++)mark('M'+(-46+5*j)+' -43 q-4 4 -5 12',null,j%4?p.wood:p.ink,j%4?.8:2)
  mark('M-51 -31 H7 M-20 -31 V-15 M-4 -30 V-14',null,p.wood,2)
  mark('M-45 -31 C-54 -29 -53 -18 -45 -18 C-38 -18 -38 -29 -45 -31Z',p.red)
  mark('M-47 -28 V-22',null,p.gold,2)
  c.translate(38,0)
  mark('M-11 -14 L-6 -36 H6 L11 -14Z',p.ink)
  c.translate(sway,0)
  mark('M-8 -30 L-6 -51 L1 -55 L8 -50 L6 -31Z',p.mid)
  mark('M-5 -51 L2 -39 L5 -51 M-7 -33 L6 -33',null,p.paper,1.5)
  mark('M-6 -60 H4 V-50 H-4Z',p.wood)
  mark('M-14 -56 L-1 -65 L11 -57 Q1 -54 -14 -56Z',p.gold)
  mark('M-10 -57 L-1 -63',null,p.paper,.9)
  const end=33+beat*20, grip=-12-beat*6
  mark('M'+grip+' -47 L'+end+' 2',null,p.ink,2.7)
  mark('M'+grip+' -48 L'+end+' 1',null,p.gold,1)
  mark('M3 -45 L-1 -38 L'+grip+' -46',null,p.ink,6)
  mark('M3 -46 L-1 -39 L'+grip+' -47',null,p.mid,4)
  rip(end,3,10+4*beat,2,.9,p.paper)
  c.restore()
}
