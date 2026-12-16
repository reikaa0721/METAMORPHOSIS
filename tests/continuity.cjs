const {chromium}=require("playwright")
const assert=require("node:assert/strict")
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
 try{
 const page=await b.newPage({viewport:{width:1024,height:640}})
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 await page.goto(process.env.DEV_URL||'http://localhost:3000')
 await page.waitForSelector('.ready')
 await page.mouse.move(550,260)
 await page.mouse.wheel(0,-380)
 await page.waitForTimeout(300)
 const start=await page.evaluate(()=>world.state)
 const turns=await page.evaluate(async()=>{
   const records=[]
   for(const s of [4,1,11,5,3,8,0,4,7,6,8,1]){
      world.select(s)
      await new Promise(r=>setTimeout(r,165))
      const {elapsed,desired,zoom}=world.state
      records.push([elapsed,desired,zoom])
   }
   return records
 })
 await page.waitForFunction(()=>world.state.base===1&&!world.state.transition)
 const end=await page.evaluate(()=>world.state)
 assert(turns.every(([t,s,z],i)=>z===start.zoom&&t>(i?turns[i-1][0]:start.elapsed)))
 assert(start.zoom>1&&start.zoom===end.zoom)
 assert.equal(errors.length,0)
 console.log(JSON.stringify({start,turns,end,errors},null,2))
 }finally{await b.close()}
})()
