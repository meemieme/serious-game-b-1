// player.ts - dog movement: trot, hop, surf, snap, launch, respawn and the B button.

function respawn() {
    dX = CPX[cpIndex]; dY = CPY[cpIndex]; dVX = 0; dVY = 0
    surfing = false; cur = null; lockT = 0.3; buf = 0
    say("Lost the scent!")
    sfxRespawn()
}
function onSurf(s: Stream) {
    unlock(1)
    if (s.kind == 1) unlock(6)
    if (s.kind == 2) unlock(5)
    if (s.kind == 3) unlock(7)
    sfxCapture(s.kind)
}
function launch(kind: number) { // 0 manual, 1 edge, 2 crest
    if (kind == 1) unlock(3)
    if (kind == 0 && dVY < -120) { dVX *= 1.08; dVY *= 1.08 }
    surfing = false; cur = null; onGround = false; buf = 0.45
    lockT = kind == 2 ? 0.12 : (kind == 1 ? 0.35 : 0.2)
    sfxLaunch()
}
function findSnapStream(): Stream {
    let speed = Math.sqrt(dVX * dVX + dVY * dVY)
    let ddx = face, ddy = 0
    if (speed > 60) { ddx = dVX / speed; ddy = dVY / speed }
    let best: Stream = null, bestD = 1e9, bn: Near = null
    for (let q = 0; q < streams.length; q++) {
        let s = streams[q]
        if (!s.ok || s == cur) continue
        let n = nearest(s, dX, dY)
        if (n.d > 240) continue
        if (n.d > 25) {
            let c = ((n.x - dX) * ddx + (n.y - dY) * ddy) / n.d
            if (c < 0.7071) continue
        }
        if (n.d < bestD) { bestD = n.d; best = s; bn = n }
    }
    snapN = bn
    return best
}
function doSnap() {
    let s = findSnapStream()
    if (!s) { sfxBuzz(); return }
    let speed = Math.sqrt(dVX * dVX + dVY * dVY)
    cur = s; surfing = true
    dX = snapN.x; dY = snapN.y
    sp = Math.max(speed * 0.95, 260); vl = 0; snapFlash = 0.35
    onSurf(s); unlock(4)
    sfxSnap()
}

function surfStep(dt: number) {
    let s = cur
    if (!s.ok || !sniff) { launch(sniff ? 1 : 0); return }
    let n = nearest(s, dX, dY)
    let tx = n.tx, ty = n.ty, nx = ty, ny = -tx
    let rn = (dX - n.x) * nx + (dY - n.y) * ny
    let wd = s.wm
    rho = clamp(1 - (n.d / wd) * (n.d / wd), 0, 1)
    if (n.s > s.len - 8) { launch(2); return }
    if (n.d >= wd) { launch(1); return }
    for (let r = 0; r < REPX.length; r++) {
        let rdx = dX - REPX[r], rdy = dY - REPY[r]
        let rd = Math.sqrt(rdx * rdx + rdy * rdy)
        if (rd < 1) rd = 1
        if (rd < REPR[r]) {
            dVX = rdx / rd * 650 + dVX * 0.3
            dVY = rdy / rd * 650 - 150 + dVY * 0.3
            surfing = false; cur = null; lockT = 0.7; buf = 0.2
            unlock(8); say("Repulsor!"); sfxRepulsor()
            return
        }
    }
    surfT += dt
    if (rho > 0.85) coreT += dt
    if (rho < 0.25) unlock(3)
    core = rho > 0.85 ? core + dt : Math.max(0, core - 2 * dt)
    if (core >= 1.2) { unlock(2); sfxCore() } else coreDing = false
    let vm = s.kind == 2 ? 700 : 1280
    let cap = 380 + (vm - 380) * Math.min(1, core / 1.2)
    sp += (420 + 1500 * Math.pow(rho, 1.5) * s.am) * dt
    if (sp > cap) sp -= (sp - cap) * Math.min(1, 5 * dt)
    if (rho < 0.25) sp *= (1 - (0.25 - rho) * 8 * dt)
    sp = Math.max(sp, 100)
    let ux = (controller.right.isPressed() ? 1 : 0) - (controller.left.isPressed() ? 1 : 0)
    let uy = (controller.down.isPressed() ? 1 : 0) - (controller.up.isPressed() ? 1 : 0)
    let ul = Math.max(1, Math.sqrt(ux * ux + uy * uy))
    let st = clamp((ux * nx + uy * ny) / ul, -1, 1)
    vl += (st * 1100 - 7 * rn - 5 * vl + s.cross * Math.sin(T * 1.3)) * dt
    if (rho < 0.2) vl += Math.sin(T * 35) * 140 * 6 * dt
    dVX = tx * sp + nx * vl
    dVY = ty * sp + ny * vl
    dX += dVX * dt; dY += dVY * dt
    if (Math.abs(dVX) > 20) face = dVX > 0 ? 1 : -1
}
function freeStep(dt: number) {
    let a = (controller.right.isPressed() ? 1 : 0) - (controller.left.isPressed() ? 1 : 0)
    let spd = sniff ? 150 : 250
    if (onGround) {
        if (Math.abs(dVX) > spd + 10) dVX *= (1 - 2.5 * dt)
        else dVX += (a * spd - dVX) * Math.min(1, 12 * dt)
        if (controller.up.isPressed() && !sniff) { dVY = -560; onGround = false; sfxHop() }
    } else {
        if (Math.abs(dVX) < 330 || a * dVX <= 0) dVX += a * 900 * dt
        if (Math.abs(dVX) > 330) dVX *= (1 - (buf > 0 ? 0.1 : 0.6) * dt)
    }
    dVY = Math.min(dVY + 1800 * dt, 1500)
    let pf = dY + 22
    let wasG = onGround
    let fall = dVY
    dX += dVX * dt; dY += dVY * dt
    onGround = false
    for (let i = 0; i < plats.length; i++) {
        let p = plats[i]
        if (dVY >= 0 && dX > p.x - 8 && dX < p.x + p.w + 8 && pf <= p.y + 16 && dY + 22 >= p.y) {
            dY = p.y - 22; dVY = 0; onGround = true
        }
    }
    if (onGround && !wasG && fall > 350) sfxLand()
    if (Math.abs(dVX) > 20) face = dVX > 0 ? 1 : -1
    if (onGround) dist += Math.abs(dVX) * dt
    if (sniff && lockT <= 0) {
        let bs: Stream = null, bd = 1e9, bn: Near = null
        for (let q = 0; q < streams.length; q++) {
            let s = streams[q]
            if (!s.ok) continue
            let n = nearest(s, dX, dY)
            if (n.d < s.wm && n.d < bd) { bd = n.d; bs = s; bn = n }
        }
        if (bs) {
            cur = bs; surfing = true
            sp = Math.max(dVX * bn.tx + dVY * bn.ty, 180); vl = 0; core = 0
            onSurf(bs)
        }
    }
    if (dY > 900) respawn()
}
function step(dt: number) {
    lockT -= dt; buf -= dt
    let px = dX
    if (surfing) surfStep(dt)
    else freeStep(dt)
    // buildings are solid from the side
    for (let i = 0; i < plats.length; i++) {
        let p = plats[i]
        if (p.roof && dY + 20 > p.y + 6 && dX > p.x - 30 && dX < p.x + p.w + 30) {
            dX = px < p.x + p.w / 2 ? p.x - 30 : p.x + p.w + 30
            if (!surfing) dVX = 0
        }
    }
}

// B button: Scent-Snap while sniffing, Bark Echo-Ping otherwise
function onBPressed() {
    if (paused || won) return
    if (controller.A.isPressed()) doSnap()
    else if (pingCd <= 0) { ping = 2.5; pingCd = 4; unlock(10); sfxBark() }
}