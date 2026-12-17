import {rng,palettes} from './palette.js'

const icons={
 audio:'M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4',
 save:'M3 7h4l2-3h6l2 3h4q1 0 1 1v11q0 1-1 1H3q-1 0-1-1V8q0-1 1-1M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 full:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
 exit:'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2.3q-2 1.2-2 2.7m0 3h.01',
 prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
 auto:'M6 4.8q0-1.3 1.2-.7l12 7.2q1 .7 0 1.4l-12 7.2q-1.2.6-1.2-.7Z',
 pause:'M6 5h3v14H6zm9 0h3v14h-3z',
 brush:'M8 14Q9 10 19 3C22 1 23 2 21 5Q14 15 11 16M8 14C3 13 6 19 2 20C8 22 12 20 11 16Z',
 undo:'M9 5l-6 6 6 6M3 11h11q7 0 7 8',
 redo:"M15 5l6 6-6 6M21 11H10q-7 0-7 8",
 reset:'M4 7h16m-11 0V4h6v3M6 7l1 14h10l1-14M10 11v6m4-6v6',
 close:'M5 5l14 14M5 19L19 5'
}
export function icon(id,k=id){
 document.getElementById(id).innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
}
export function token(i) {
 const p=palettes[i],r=rng(450+i)
 const v=document.createElement('canvas')
 v.width=v.height=i===4?20:100
 const c=v.getContext('2d')
 c.scale(v.width/100,v.height/100)
 const g=c.createLinearGradient(0,0,0,85)
 g.addColorStop(0,i===11?'#2a163f':i===1?p.paper:p.sky)
 g.addColorStop(.76,[p.paper,p.light,p.pink,p.paper,p.pink,p.gold,p.light,p.sky,p.dark,p.paper,p.paper,'#f79047'][i])
 c.fillStyle=g;c.fillRect(0,0,100,100)
 function dot(x,y,r,col){
   c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=col;c.fill()
 }
 function path(d,col,line) {
   const a=new Path2D(d)
   if(col){c.fillStyle=col;c.fill(a)}
   if(line){c.strokeStyle=line;c.lineWidth=i===7?3:1.7;c.stroke(a)}
 }
 if(i===9){
   for(let j=0;j<8;j++)dot(10+r()*90,62+r()*40,22,p.green)
   for(let j=0;j<4;j++){
     const x=18+j*20,y=68-22*sin(j)
     const b=c.createRadialGradient(x-5,y-12,0,x,y,25)
     b.addColorStop(0,p.paper);b.addColorStop(1,j%2?p.red:p.gold);dot(x,y,23,b)
   }
   return v
 }
 const sun=[p.red,p.red,p.gold,p.paper,p.gold,p.red,p.paper,p.gold,p.dark,p.gold,p.gold,p.paper][i]
 dot(i===1?29:67,i===11?47:32,i===1?9:19,sun)
 const line=[3,8,10].includes(i)?p.ink:null
 path('M-5 80L35 29H43Q64 60 105 70V110H0Z',i===3?p.light:p.dark,line)
 path('M14 58L35 29H43L67 55L45 44L50 55L35 42L27 53L30 44Z',i===8?p.ink:p.paper,line)
 for(let j=0;j<3;j++) {
   const y=60+j*13
   path('M0 '+(y+8)+' q30 '+(j%2?24:-24)+' 56 6T107 '+y+'V110H0Z',[p.mid,p.water,i===5?p.red:p.ink][j],line)
 }
 if(i===7)for(let j=0;j<20;j++)path('M'+r()*100+' 0L'+r()*100+' 100',null,p.ink)
 if(i===8)for(let j=0;j<100;j+=16)path('M0 '+j+'h100M'+j+' 0v100',null,p.ink+'77')
 if(i===3||i===10)for(let j=0;j<170;j++) {
   const x=r()*100,y=r()*100
   path('M'+x+' '+y+'l-9 8',null,p.ink+'88')
 }
 if([1,2,6].includes(i))for(let j=0;j<135;j++){
   const x=r()*100,y=70+r()*38-40*Math.abs(x-50)/50
   dot(x,y,1+r()*5,[p.blush,p.pink,p.leaf,p.green,p.light][Math.floor(r()*5)])
 }
 if(i===2)for(let j=0;j<100;j++)dot(r()*100,r()*100,4,[p.gold,p.blush,p.mid,p.sky][j%4]+'8f')
 if(i===4) v.style.imageRendering='pixelated'
 return v
}
const sin=Math.sin
