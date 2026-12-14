// audio.ts - sound effects and background music.
// Sound effects are queued and played one after another, so they never talk over each other.
// To turn sound off, change SFX_ON or MUSIC_ON to false in config.ts.

function initAudio() {
    forever(function () {
        if (sfxQ.length >= 2) {
            let f = sfxQ.removeAt(0)
            let ms = sfxQ.removeAt(0)
            music.playTone(f, ms)
        } else {
            pause(5)
        }
    })
    forever(function () {
        if (MUSIC_ON) music.playMelody("C E G A G E D E C D E G E D C -", 130)
        else pause(500)
    })
}

function beep(freq: number, ms: number) {
    if (SFX_ON && sfxQ.length < 16) { sfxQ.push(freq); sfxQ.push(ms) }
}
function tones(f: number[], ms: number) {
    for (let i = 0; i < f.length; i++) beep(f[i], ms)
}

// called every frame: sniffing ticks, and a wind rush that rises in pitch with speed
function sfxLoop(dt: number) {
    sniffTick -= dt
    surfSfxT -= dt
    if (sniff && !surfing && sniffTick <= 0 && sfxQ.length < 4) { sniffTick = 0.15; beep(880, 12) }
    if (surfing && surfSfxT <= 0 && sfxQ.length < 3) { surfSfxT = 0.05; beep(170 + sp * 0.35, 35) }
}

function sfxHop() { tones([392, 523], 30) }
function sfxLand() { beep(120, 40) }
function sfxCapture(kind: number) {
    if (snapFlash > 0) return               // a snap has its own sound
    tones([440, 554, 659], 35)
    if (kind == 2) tones([250, 330, 420, 520], 25)   // warm updraft whoosh
}
function sfxCore() {
    if (coreDing) return
    coreDing = true
    tones([880, 1175], 40)
}
function sfxLaunch() { tones([600, 450], 30) }
function sfxSnap() { tones([900, 700, 500], 25) }
function sfxBuzz() { beep(200, 20) }
function sfxBark() { tones([220, 180, 130], 45) }
function sfxUnlock() { tones([659, 784, 988], 50) }
function sfxRepulsor() { tones([200, 150, 100], 60) }
function sfxRespawn() { tones([300, 220, 160], 50) }
function sfxRain() { tones([700, 640, 580, 520], 40) }
function sfxCheckpoint() { tones([523, 659], 60) }
function sfxHint() { beep(1000, 15) }
function sfxStart() { tones([392, 523, 659, 784], 70) }
function sfxWin() { tones([523, 659, 784, 1047], 120) }
function sfxRight() { tones([784, 988, 1175], 70) }
function sfxWrong() { tones([200, 150], 120) }