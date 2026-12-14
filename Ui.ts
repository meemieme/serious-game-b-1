// Ui.ts - Version B: adds Canine Calmness bar & stress indicator.

function say(m: string) { toast = m; toastT = 4 }

function unlock(i: number) {
    if (i < 0 || got[i]) return
    got[i] = true
    gotCount++
    queue.push(i)
    if (consentGiven) {
        say("New data " + gotCount + "/" + NFACTS)
    } else {
        say("New scent discovery!")
    }
    sfxUnlock()
}

function drawHud(t: Image) {
    // Top banner notification
    if (toastT > 0 && !paused) {
        t.fillRect(0, 0, 160, 10, 8)
        t.print(toast, Math.max(1, Math.floor((160 - toast.length * 6) / 2)), 1, 1)
    }

    // Version B: Canine Calmness Meter (top-left)
    t.print("CALM", 4, 12, 15)
    t.fillRect(30, 13, 46, 5, 8)
    let calmCol = calm > 60 ? 7 : (calm > 30 ? 5 : 2)
    t.fillRect(30, 13, Math.floor(46 * (calm / 100)), 5, calmCol)
    if (rainOn) t.print("RAIN!", 4, 21, 2)

    // Data counter (top-right)
    if (consentGiven) {
        t.print("DATA " + gotCount + "/" + NFACTS, 96, 12, 15)
    }

    // Progress bar (bottom-left)
    let pr = clamp((dX - 150) / (GOALX - 150), 0, 1)
    t.fillRect(8, 112, 90, 4, 8)
    t.fillRect(8, 112, Math.floor(90 * pr), 4, 5)
    t.fillRect(8 + Math.floor(90 * pr) - 1, 110, 3, 8, 4)

    // Scent lock (bottom-right)
    t.fillRect(106, 112, 46, 4, 8)
    let lk = surfing ? rho : 0
    t.fillRect(106, 112, Math.floor(46 * lk), 4, 5)
    t.print("LOCK", 106, 104, 15)
    t.print("TRAIL", 8, 104, 15)
}

// Draws one whole frame: world, ribbons, bird, dog, stress ring, rain, then HUD
function drawAll(t: Image, cam: scene.Camera) {
    drawScene(t)
    drawRibbons(t)
    drawRepulsors(t)
    drawBird(t)
    drawDog(t)

    // Visual stress/calming ring around the dog when stressed or decompressing
    if (overwhelmedT > 0) {
        t.drawCircle(sxp(dX), syp(dY) - 2, 10 + Math.floor(Math.sin(T * 12) * 2), 7)
    } else if (calm < 45) {
        t.drawCircle(sxp(dX), syp(dY) - 2, 9, 2)
    }

    if (rainOn) {
        for (let i = 0; i < 40; i++) {
            let rx = (i * 37 + Math.floor(T * 60) * 3) % 160
            let ry = (i * 53 + Math.floor(T * 120)) % 120
            t.drawLine(rx, ry, rx - 1, ry + 3, 9)
        }
    }
    drawHud(t)
}