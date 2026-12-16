import {sky} from './sky.js'
import {town} from './town.js'
import {bridge,train} from './rail.js'
import {bank} from './bank.js'
import {flora} from './flora.js'
import {river} from './river.js'
import {palettes,rng} from './palette.js'
import {surface} from './surface.js'

export function makePlates(s,q){
  const p=palettes[s], z=s===4?.32:q
  function plate(w,h,x,y,layers) {
    const canvas=new OffscreenCanvas(Math.round(w*z),Math.round(h*z))
    const c=canvas.getContext('2d',{willReadFrequently:true})
    c.scale(z,z)
    c.translate(x,y)
    for (const [draw,seed] of layers) {
      c.save()
      draw(c,p,s,rng(seed))
      c.restore()
    }
    surface(c,s,layers.length<3)
    return canvas.transferToImageBitmap()
  }
  const back=plate(2000,990,200,0,[[sky,99469],[town,233],[river,343],[bridge,766]])
  const car=plate(800,160,356,-405,[[train,42]])
  const front=plate(2000,990,200,0,[[bank,477],[flora,311]])
  return {back,car,front}
}
