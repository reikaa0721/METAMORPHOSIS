import { chromium } from 'playwright'
import { mkdir,writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { titles } from '../src/palette.js'

const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
const url=process.env.URL||'http://localhost:3000'
const dir='evidence/'
await mkdir(dir,{recursive:true})
const stats={url,browser:browser.version(),errors:[],styles:[]}
const page=await browser.newPage({viewport:{width:1280,height:720}})
function monitor(p) {
  p.on('pageerror',e=>stats.errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)stats.errors.push([r.status(),r.url()])})
}
monitor(page)
await page.addInitScript(()=>{
  // Only the base pass sets the camera transform on the visible canvas.
  window.framesDrawn=[]
  const draw=CanvasRenderingContext2D.prototype.setTransform
  CanvasRenderingContext2D.prototype.setTransform=function(...a){
    if(this.canvas.id==="world"){
      framesDrawn.push(performance.now())
    }
    return draw.apply(this,a)
  }
})
const shot=async(name,p=page)=>p.screenshot({path:dir+name+'.jpg',quality:92})
const wait=ms=>page.waitForTimeout(ms)
const click=async id=>page.locator('#'+id).click()
const select=async i=>{await page.locator('#styles button').nth(i).click();await page.mouse.move(28,300)}
async function fps(){
  return page.evaluate(async()=>{
    const i=framesDrawn.length
    await new Promise(resolve=>setTimeout(resolve,3200))
    const a=framesDrawn.slice(i)
    return {frames:a.length,fps:+((a.length-1)*1000/(a.at(-1)-a[0])).toFixed(1),width:document.querySelector('canvas').width}
  })
}
try{
  stats.status=(await page.goto(url)).status()
  stats.build=await page.locator("script[type=module]").first().getAttribute("src")
  await page.waitForSelector('#world.ready')
  stats.firstMs=Math.round(await page.evaluate(()=>framesDrawn[0]))
  stats.styles.push(await page.textContent('b'))
  await shot('style0')
  for(const t of [2,5.4,6.8,8,10]){
    await page.waitForFunction(t=>performance.now()-framesDrawn[0]>=1000*t,t)
    await shot('intro'+t)
  }
  await wait(5200)
  stats.steady=await fps()
  console.log('intro',stats)
  for(let i=1;i<12;i++){
    await select(i)
    if(i===1||i===8) {
      await wait(520)
      const data=await page.evaluate(async()=>{
        const out=[],v=document.createElement('canvas')
        v.width=560;v.height=315
        const c=v.getContext('2d')
        let last=0
        while(out.length<9){
          await new Promise(requestAnimationFrame)
          if(framesDrawn.length===last)continue
          last=framesDrawn.length
          c.drawImage(document.querySelector('canvas'),0,0,560,315)
          out.push([last,framesDrawn.at(-1),v.toDataURL('image/jpeg',.85).split(',')[1]])
        }
        return out
      })
      stats['transition'+i]=data.map(a=>[a[0],Math.round(a[1])])
      for(const [n,t,d] of data)await writeFile(dir+'wave'+i+'-'+n+'.jpg',Buffer.from(d,'base64'))
    }
    await wait(2100)
    const label=await page.textContent('b')
    assert.equal(label,titles[i][0])
    stats.styles.push(label)
    await shot('style'+i)
    console.log(label)
  }
  await select(0);await wait(2100)
  await click('brush');await select(8)
  const drag=async (a,b,x,y)=>{
    await page.mouse.move(a,b)
    await page.mouse.down()
    await page.mouse.move(x,y,{steps:9})
    await page.mouse.up()
  }
  await drag(420,122,670,510)
  await shot('blue')
  await click('mix');await select(4);await drag(376,370,940,195)
  await shot('mix')
  stats.mix=await fps()
  await click('erase');await drag(430,244,646,312);await shot('erase')
  await click('undo');await shot('undo')
  await click('redo');await shot('redo');await click('undo')
  await click('reset');await shot('reset')
  await click('brush')
  await click('audio');assert.equal(await page.getAttribute('#audio','aria-pressed'),'true');await click('audio')
  await click('help');assert(await page.isVisible('dialog'));await click('close')
  await click('full');await wait(300);stats.full=await page.evaluate(()=>!!document.fullscreenElement);await click('full')
  await page.mouse.move(640,300);await page.mouse.wheel(0,-420);await drag(430,256,550,233);await shot('pan')
  await page.mouse.dblclick(500,300)
  const [download]=await Promise.all([page.waitForEvent('download'),click('save')])
  await download.saveAs(dir+'download.png')
  await click('auto');await wait(9000);stats.auto=await page.textContent('b');await click('auto')
  const phone=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true})
  await page.close()
  monitor(phone)
  await phone.goto(url)
  await phone.waitForSelector('.ready')
  await shot('phone',phone)
  await phone.tap('#brush')
  await phone.touchscreen.tap(170,300)
  await phone.waitForTimeout(2300)
  await shot('phonePaint',phone)
  await phone.tap('#brush')
  await phone.locator('#styles button').nth(10).tap()
  await phone.waitForTimeout(3500)
  await shot('phoneEtch',phone)
  stats.touch=await phone.textContent('b')
  assert.equal(stats.touch,titles[10][0])
  assert.equal(stats.errors.length,0)
  stats.completed=true
}finally {
  await writeFile(dir+'results.json',JSON.stringify(stats,null,2))
  console.log(stats)
  await browser.close()
}
