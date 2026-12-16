import {makePlates} from './plates.js'
self.onmessage=({data:{s,q}})=>{
  const p=makePlates(s,q)
  self.postMessage({s,...p},Object.values(p))
}
