// critters.ts - the bird and the lemon repulsors.

// The bird's flight and wake are updated in updateStreams (streams.ts),
// and touching a repulsor is handled inside surfStep (player.ts).
function drawBird(t: Image) {
    let x = sxp(bx), y = syp(by)
    let f = Math.floor(Math.sin(T * 16) * 2)
    t.fillRect(x - 2, y - 1, 5, 2, 8)
    t.fillRect(x - 3, y - 3 - f, 2, 2, 8)
    t.fillRect(x + 2, y, 2, 1, 5)
}

// a swirling lemon-scented cloud: touching it while surfing breaks your scent lock
function drawRepulsors(t: Image) {
    for (let r = 0; r < REPX.length; r++) {
        let cx = sxp(REPX[r]), cy = syp(REPY[r])
        if (cx < -30 || cx > 190) continue
        let rad = REPR[r] / SC
        for (let i = 0; i < 3; i++) {
            let rr = rad * (0.45 + i * 0.25)
            for (let k = 0; k < 20; k++) {
                let a = T * 2 + k * 0.31 + i * 2.1
                t.setPixel(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, (k + i) % 2 == 0 ? 7 : 5)
            }
        }
        t.drawCircle(cx, cy, rad, 7)
        t.fillCircle(cx, cy, 3, 5)
        t.setPixel(cx - 1, cy - 1, 1)
        t.setPixel(cx + 1, cy - 3, 7)
        t.setPixel(cx + 2, cy - 3, 7)
    }
}