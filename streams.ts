// streams.ts - scent streams: ribbon maths, wind and rain effects, ribbon drawing.

function mk(kind: number, pts: number[], w: number, cross: number): Stream {
    let s: Stream = { kind: kind, ax: [], ay: [], ox: [], oy: [], w: w, wm: w, air: kind != 0, ok: true, xs: [], ys: [], cum: [], len: 0, am: 1, cross: cross }
    for (let i = 0; i < pts.length; i += 2) { s.ax.push(pts[i]); s.ay.push(pts[i + 1]); s.ox.push(0); s.oy.push(0) }
    streams.push(s)
    return s
}
function cr(a: number, b: number, c: number, d: number, t: number) {
    let t2 = t * t, t3 = t2 * t
    return 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
}
function sample(s: Stream) {
    let n = s.ax.length
    s.xs = []; s.ys = []; s.cum = [0]
    for (let i = 0; i < n - 1; i++) {
        let i0 = Math.max(i - 1, 0), i3 = Math.min(i + 2, n - 1)
        for (let j = 0; j < 10; j++) {
            let t = j / 10
            s.xs.push(cr(s.ax[i0] + s.ox[i0], s.ax[i] + s.ox[i], s.ax[i + 1] + s.ox[i + 1], s.ax[i3] + s.ox[i3], t))
            s.ys.push(cr(s.ay[i0] + s.oy[i0], s.ay[i] + s.oy[i], s.ay[i + 1] + s.oy[i + 1], s.ay[i3] + s.oy[i3], t))
        }
    }
    s.xs.push(s.ax[n - 1] + s.ox[n - 1])
    s.ys.push(s.ay[n - 1] + s.oy[n - 1])
    for (let i = 1; i < s.xs.length; i++) {
        let ddx = s.xs[i] - s.xs[i - 1], ddy = s.ys[i] - s.ys[i - 1]
        s.cum.push(s.cum[i - 1] + Math.sqrt(ddx * ddx + ddy * ddy))
    }
    s.len = s.cum[s.cum.length - 1]
}
function nearest(s: Stream, px: number, py: number): Near {
    let best = 1e12, bi = 0, bt = 0, rx = 0, ry = 0, tx = 1, ty = 0
    for (let i = 0; i < s.xs.length - 1; i++) {
        let dx = s.xs[i + 1] - s.xs[i], dy = s.ys[i + 1] - s.ys[i]
        let l2 = dx * dx + dy * dy
        if (l2 < 0.0001) l2 = 0.0001
        let t = clamp(((px - s.xs[i]) * dx + (py - s.ys[i]) * dy) / l2, 0, 1)
        let cx = s.xs[i] + dx * t, cy = s.ys[i] + dy * t
        let d = (px - cx) * (px - cx) + (py - cy) * (py - cy)
        if (d < best) {
            best = d; bi = i; bt = t; rx = cx; ry = cy
            let l = Math.sqrt(l2); tx = dx / l; ty = dy / l
        }
    }
    return { d: Math.sqrt(best), x: rx, y: ry, tx: tx, ty: ty, s: s.cum[bi] + bt * (s.cum[bi + 1] - s.cum[bi]) }
}

function updateStreams(dt: number) {
    bx += 450 * dt
    by = 250 + Math.sin(T * 1.7) * 18
    if (bx - blast > 64) {
        bhx.push(bx); bhy.push(by); blast = bx
        if (bhx.length > 26) { bhx.removeAt(0); bhy.removeAt(0) }
    }
    if (bx > 5800) { bx = 3300; bhx = []; bhy = []; blast = 3300 }
    let wx = Math.sin(T * 0.7) * 45 + Math.sin(T * 0.23) * 30
    let wy = Math.cos(T * 0.9) * 28
    windV = wx
    for (let q = 0; q < streams.length; q++) {
        let s = streams[q]
        if (s.kind == 3) {
            s.ax = []; s.ay = []; s.ox = []; s.oy = []
            for (let i = 0; i < bhx.length; i++) {
                if (bhx[i] < bx - 70) { s.ax.push(bhx[i]); s.ay.push(bhy[i]); s.ox.push(0); s.oy.push(0) }
            }
            s.ax.push(bx - 34); s.ay.push(by + 2); s.ox.push(0); s.oy.push(0)
            s.ok = s.ax.length >= 4
        } else {
            let amp = s.kind == 1 ? 1.6 : (s.kind == 2 ? 1.1 : 0)
            let n = s.ax.length
            let k = Math.min(1, dt * 3)
            for (let i = 0; i < n; i++) {
                let f = i / (n - 1) * (0.7 + 0.3 * Math.sin(i * 1.7 + T))
                s.ox[i] += (wx * amp * f - s.ox[i]) * k
                s.oy[i] += (wy * amp * f - s.oy[i]) * k
            }
        }
        s.wm = s.w * (rainOn ? (s.air ? 0.7 : 1.25) : 1)
        s.am = (rainOn && !s.air) ? 1.25 : 1
        if (s.ok) sample(s)
    }
}

function drawRibbons(t: Image) {
    let showAll = sniff || ping > 0
    for (let q = 0; q < streams.length; q++) {
        let s = streams[q]
        if (!s.ok) continue
        if (!showAll) {
            let n = nearest(s, dX, dY)
            if (n.d < 650) {
                for (let j = 0; j < 3; j++) {
                    let f = (T * 0.5 + j / 3) % 1
                    t.setPixel(sxp(n.x + (dX - n.x) * f), syp(n.y + (dY - n.y) * f), KC[s.kind])
                }
            }
            continue
        }
        let vis = ping > 0
        if (!vis) {
            for (let i = 0; i < s.xs.length; i += 6) {
                let ddx = s.xs[i] - dX, ddy = s.ys[i] - dY
                if (ddx * ddx + ddy * ddy < 1400 * 1400) { vis = true; break }
            }
        }
        if (!vis) continue
        let col = KC[s.kind]
        let rr = s.wm * 0.85
        let riding = surfing && cur == s && rho >= 0.8
        for (let i = 0; i < s.xs.length - 1; i++) {
            let ddx = s.xs[i + 1] - s.xs[i], ddy = s.ys[i + 1] - s.ys[i]
            let l = Math.sqrt(ddx * ddx + ddy * ddy)
            if (l < 0.01) continue
            let nx = ddy / l, ny = -ddx / l
            let x0 = sxp(s.xs[i]), y0 = syp(s.ys[i]), x1 = sxp(s.xs[i + 1]), y1 = syp(s.ys[i + 1])
            if ((x0 < -20 && x1 < -20) || (x0 > 180 && x1 > 180)) continue
            t.drawLine(x0, y0, x1, y1, riding ? 5 : col)
            if (riding) t.drawLine(x0, y0 + 1, x1, y1 + 1, 5)
            if (i % 2 == 0) {
                t.setPixel(sxp(s.xs[i] + nx * rr), syp(s.ys[i] + ny * rr), col)
                t.setPixel(sxp(s.xs[i] - nx * rr), syp(s.ys[i] - ny * rr), col)
            }
        }
        let ph = Math.floor(T * 40)
        for (let i = ph % 14; i < s.xs.length; i += 14) {
            let sx = sxp(s.xs[i]), sy = syp(s.ys[i])
            t.fillRect(sx - 1, sy - 1, 2, 2, 1)
        }
    }
    if (sniff) {
        let sn = findSnapStream()
        if (sn) t.drawCircle(sxp(snapN.x), syp(snapN.y), 3 + Math.floor((T * 8) % 2), 5)
    }
    if (ping > 0) t.drawCircle(sxp(dX), syp(dY), Math.floor((2.5 - ping) * 1100 / SC), 4)
}