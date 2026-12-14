// world.ts - terrain, scenery and the level layout.

function addPlat(x: number, y: number, w: number, roof: boolean, col: number) {
    plats.push({ x: x, y: y, w: w, roof: roof, col: col })
}

// builds the terrain and the scent streams (order matters: streams[3] is the bird wake)
function buildWorld() {
    // part 1
    addPlat(-400, 620, 1900, false, 0)
    addPlat(2300, 620, 1000, false, 0)
    addPlat(5700, 620, 2400, false, 0)
    addPlat(2950, 300, 1000, true, 3)
    addPlat(4900, 340, 800, true, 6)
    mk(0, [220, 596, 480, 586, 740, 598, 1000, 588, 1250, 596, 1480, 590], 68, 0)
    mk(1, [1420, 560, 1600, 440, 1850, 370, 2100, 420, 2400, 545], 64, 380)
    mk(2, [2870, 610, 2920, 520, 2840, 430, 2920, 340, 2890, 260], 70, 0)
    wake = mk(3, [0, 0, 0, 0], 60, 0)
    wake.ok = false
    mk(0, [5780, 596, 6100, 588, 6400, 598, 6700, 588, 7000, 596, 7300, 590, 7600, 598, 7850, 588, 8040, 592], 68, 0)
    // part 2: a second chasm, a second rooftop, a long draft, then the station
    addPlat(8900, 620, 1300, false, 0)
    addPlat(9640, 300, 1000, true, 3)
    addPlat(11500, 620, 1500, false, 0)
    mk(1, [8020, 560, 8200, 440, 8450, 370, 8700, 420, 9000, 545], 64, 380)
    mk(0, [8980, 596, 9120, 588, 9260, 598, 9400, 590, 9540, 596], 68, 0)
    mk(2, [9560, 610, 9610, 520, 9530, 430, 9610, 340, 9580, 260], 70, 0)
    mk(1, [10600, 265, 10800, 180, 11050, 215, 11300, 370, 11560, 570], 64, 380)
    mk(0, [11620, 596, 11880, 586, 12140, 598, 12400, 590], 68, 0)
}

function drawScene(t: Image) {
    // sky glow, sun, clouds
    t.fill(9)
    t.fillCircle(130, 16, 11, 5)
    t.fillCircle(130, 16, 8, 1)
    for (let i = 0; i < 6; i++) {
        let cx = ((i * 60 - camX * 0.01 + T * 1.2 * (1 + (i % 3) * 0.3)) % 260 + 260) % 260 - 50
        let cy = 8 + (i * 9) % 34
        t.fillCircle(cx, cy, 5, 1); t.fillCircle(cx + 7, cy - 2, 6, 1); t.fillCircle(cx + 14, cy, 5, 1)
    }
    // hills
    for (let layer = 0; layer < 2; layer++) {
        let f = layer == 0 ? 0.45 : 0.6
        let a = layer == 0 ? 60 : 40
        let b = layer == 0 ? 0.004 : 0.006
        let y0 = layer == 0 ? 520 : 565
        for (let x = 0; x < 160; x++) {
            let wx = x * SC + camX * f
            let h = Math.floor((y0 - camY * f * 0.5 + Math.sin(wx * b) * a + Math.sin(wx * b * 2.3) * a * 0.4) / SC)
            t.fillRect(x, h, 1, 120 - h, layer == 0 ? 7 : 7)
            if (layer == 1) t.setPixel(x, h, 6)
        }
    }
    // platforms
    for (let i = 0; i < plats.length; i++) {
        let p = plats[i]
        let x0 = sxp(p.x), x1 = sxp(p.x + p.w), y0 = syp(p.y)
        if (x1 < 0 || x0 > 160) continue
        if (p.roof) {
            t.fillRect(x0, y0, x1 - x0, 130, p.col)
            t.fillRect(x0, y0, x1 - x0, 2, 2)
            for (let wx = p.x + 24; wx < p.x + p.w - 20; wx += 44) {
                let sx = sxp(wx)
                if (sx < -4 || sx > 160) continue
                for (let wy = p.y + 40; wy < p.y + 520; wy += 60) {
                    if (rnd(wx * 0.37 + wy) > 0.45) t.fillRect(sx, syp(wy), 3, 4, 9)
                }
            }
        } else {
            t.fillRect(x0, y0, x1 - x0, 130, 14)
            t.fillRect(x0, y0, x1 - x0, 2, 13)
            t.fillRect(x0, y0 - 2, x1 - x0, 2, 7)
        }
    }
    // trees and flowers
    let k = 0
    for (let g = 0; g < SEGA.length; g++) {
        let a = SEGA[g]
        let b = SEGB[g]
        for (let wx = a + 60; wx < b - 40; wx += 70) {
            k++
            if (wx < camX - 90 || wx > camX + 960 + 90) continue
            let r = rnd(wx * 0.13)
            let gx = sxp(wx), gy = syp(620)
            if (k % 5 == 0 && !(wx > -20 && wx < 170) && !(wx > STX - 50 && wx < STX + 400)) {
                t.fillRect(gx, gy - 14, 2, 14, 14)
                t.fillCircle(gx + 1, gy - 18, 8, r > 0.5 ? 7 : 6)
                t.fillCircle(gx - 4, gy - 15, 5, 7); t.fillCircle(gx + 6, gy - 15, 5, 7)
            } else {
                let fx = sxp(wx + r * 40)
                t.setPixel(fx, gy - 3, r > 0.5 ? 3 : 5)
                t.setPixel(fx, gy - 4, 5)
            }
        }
    }
    // home and station
    t.fillRect(sxp(30), syp(500), 18, 20, 5)
    t.fillRect(sxp(24), syp(488), 20, 3, 2)
    t.fillRect(sxp(56), syp(530), 10, 15, 14)
    t.fillRect(sxp(STX), syp(430), 60, 32, 5)
    t.print("STATION", sxp(STX + 10), syp(440), 2)
    t.fillRect(sxp(STX + 200), syp(500), 8, 20, 8)
}