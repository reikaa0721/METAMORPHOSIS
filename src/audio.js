// Sources are synthesized on the listener's first gesture. The sustained
// sounds use separate passes through a single, circular noise buffer.
let ctx, master, air, track, train, scheduler, sleep
let active = false, style = 0, x = 800, last = -1, lastBell = -1
let nextNote = 0, nextBird = 3, nextAxle = 0, step = 0
const brightness = [1, .48, .89, .61, 1.2, .79, 1.07, 1.45, .63, .86, .69, 1.15]
const choose = a => a[Math.floor(Math.random() * a.length)]
const scale = [0,1,5,7,8] // D, Eb, G, A, Bb
const pitch = n => 146.832 * 2 ** (Math.floor(n/5) + scale[n%5]/12)

function gain(value, into) {
  const g = ctx.createGain()
  g.gain.value = value
  g.connect(into)
  return g
}

function pan(value, into) {
  const p = ctx.createStereoPanner()
  p.pan.value = value
  p.connect(into)
  return p
}

function initialize() {
  ctx = new (window.AudioContext || window.webkitAudioContext)()
  master = gain(0, ctx.destination)
  air = gain(1, master)
  // A soft, dark echo behind the plucks, as if returning from the far bank.
  const delay = ctx.createDelay()
  const low = ctx.createBiquadFilter()
  low.frequency.value = 1760
  delay.delayTime.value = .348
  air.connect(delay).connect(low).connect(gain(.22,master))
  low.connect(gain(.26,delay))

  train = pan(0, master)
  track = gain(0, train)
  const noise = ctx.createBuffer(1, 5 * ctx.sampleRate, ctx.sampleRate)
  const data = noise.getChannelData(0)
  for (let i=0; i<data.length; i++) data[i] = Math.random()*2 - 1
  function bed(hz, volume, rate, out) {
    const n = ctx.createBufferSource()
    const b = ctx.createBiquadFilter()
    const sway = ctx.createOscillator()
    const volumeNode = gain(volume, out)
    n.buffer = noise
    n.loop = true
    b.type = 'bandpass'
    b.frequency.value = hz
    b.Q.value = .84
    sway.frequency.value = rate
    sway.connect(gain(volume*.27, volumeNode.gain))
    n.connect(b).connect(volumeNode)
    n.start(0, Math.random()*5)
    sway.start()
  }
  bed(510, .087, .153, pan(-.64,master))
  bed(1560, .032, .22, pan(.65,master))
  bed(93, .6, .53, track)
  bed(745, .056, .79, track)
}

function partial(out, when, hz, end, peak, decay, attack=.004) {
  const o = ctx.createOscillator()
  const g = gain(0, out)
  o.frequency.setValueAtTime(hz, when)
  o.frequency.exponentialRampToValueAtTime(end, when + decay*.33)
  g.gain.setValueAtTime(0, when)
  g.gain.linearRampToValueAtTime(peak, when + attack)
  g.gain.exponentialRampToValueAtTime(.00001, when + decay)
  o.connect(g)
  o.start(when)
  o.stop(when + decay + .01)
}

function pluck(at, degree, amount) {
  const out = pan(-.25 + degree*.036, air)
  const f = pitch(degree), v = amount * .119
  // Inharmonic upper partials and the short pitch fall of a taut string.
  ;[1,2.002,3.009,4.021,5.046].forEach((multiple,i) => {
    const a = i ? brightness[style] * .46/i : 1
    partial(out, at, f*multiple*1.012, f*multiple, v*a, 2.9/(1+i*.92))
  })
  partial(out, at, f*1.07, f, v*.33, .067, .001)
}

function bell(at, degree) {
  const out = pan(.39, air), f = pitch(degree+10)
  partial(out, at, f, f, .029, 4.1, .012)
  partial(out, at, f*2.72, f*2.72, .008, 1.9)
  partial(out, at, f*4.16, f*4.16, .004, .98)
}

const song = [
  [3, .5], [5, .78], [7, .23], [8, 1.7], [7, .66], [5, 1.16], [3, 3.3],
  [0, 1.26], [3, .53], [5, .19], [6, .24], [5, .76], [3, .94], [2, 1.7], [0, 4.4]
]

function tick() {
  const t = ctx.currentTime
  if (nextNote < t+.18) {
    const at = Math.max(t+.02,nextNote)
    const [degree,duration] = song[step++ % song.length]
    pluck(at, degree, .7+Math.random()*.26)
    if (duration>3) bell(at+1.65, choose([0,3,5]))
    nextNote = at + duration * (.96 + Math.random()*.11)
  }
  if (t >= nextBird) {
    const out = pan(Math.random()*1.6-.8,air)
    const f = 1840+Math.random()*400
    partial(out,t,f,f*1.31,.012,.19,.037)
    partial(out,t+.21,f*1.41,f*1.06,.01,.26,.035)
    nextBird = t + 5 + Math.random()*10
  }
  if (nextAxle < t+.18) {
    const at = Math.max(t+.02,nextAxle)
    if (x>-280 && x<1880) {
      for (const offset of [0,.123]) {
        partial(track,at+offset,237,98,.055,.135)
        partial(track,at+offset,1380,772,.012,.068)
      }
    }
    nextAxle = at+.515
  }
}

export function position(value) {
  x = value
  if (!active || ctx.currentTime-last < .05) return
  last = ctx.currentTime
  const dx = (x-800)/1100
  track.gain.setTargetAtTime(Math.max(0,1-dx*dx)**2, last, .16)
  train.pan.setTargetAtTime(Math.min(.87,Math.max(-.87, dx)), last, .13)
}

export function changeStyle(s) {
  if (s===style) return
  style = s
  if (!active || ctx.currentTime-lastBell < .44) return
  lastBell = ctx.currentTime
  bell(lastBell+.025, [0,2,3,5][s%4])
}

export function sound(on) {
  if (on === active) return
  if (on && !ctx) initialize()
  active = on
  clearTimeout(sleep)
  clearInterval(scheduler)
  master.gain.setTargetAtTime(on ? .83 : 0, ctx.currentTime, on ? .16 : .064)
  if (on) {
    ctx.resume()
    position(x)
    tick()
    scheduler = setInterval(tick, 90)
  } else {
    sleep = setTimeout(() => ctx.suspend(), 500)
  }
}
