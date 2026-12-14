// gameloop.ts - Version B: Calmness actively controls speed, scent-snap focus, and pacing.

function gameUpdate() {
    if (paused || won) return
    let dt = Math.min(0.05, control.eventContext().deltaTime)
    T += dt
    sniff = controller.A.isPressed()
    sfxLoop(dt)
    if (sniff) unlock(0)
    if (dX > 8950) unlock(11)
    if (dX > 10300) unlock(12)
    ping = Math.max(0, ping - dt); pingCd = Math.max(0, pingCd - dt)
    snapFlash = Math.max(0, snapFlash - dt); toastT = Math.max(0, toastT - dt)

    // Weather cycle: rain every ~35 s for ~18 s
    rainT -= dt
    if (rainT <= 0) {
        rainOn = !rainOn
        rainT = rainOn ? 18 : 35
        if (rainOn) { unlock(9); say("Loud rain! Hold A to sniff & calm"); sfxRain() }
    }

    // --- VERSION B: ACTIVE CALMNESS MECHANICS ---
    // 1. Harsh lemon repulsors cause rapid sensory overload
    for (let i = 0; i < REPX.length; i++) {
        let rdx = dX - REPX[i]
        let rdy = dY - REPY[i]
        let distRep = Math.sqrt(rdx * rdx + rdy * rdy)
        if (distRep < REPR[i] + 35) {
            calm = Math.max(0, calm - 55 * dt)
            unlock(8)
        }
    }

    // 2. Rain and frantic sprinting without sniffing drain calmness
    if (rainOn && !sniff) {
        calm = Math.max(0, calm - 6 * dt)
    } else if (!sniff && Math.abs(dVX) > 160) {
        calm = Math.max(0, calm - 3.5 * dt)
    }

    // 3. Sniffing and scent-surfing actively decompress and restore calmness
    if (surfing) {
        calm = Math.min(100, calm + 16 * dt)
    } else if (sniff && onGround) {
        calm = Math.min(100, calm + 18 * dt)
    }

    // 4. Sensory overload freeze (0% calm) -> forced decompression sniff
    if (calm <= 0 && overwhelmedT <= 0) {
        overwhelmedT = 2.5
        dVX = 0
        say("Overwhelmed! Sniffing to calm...")
        music.playTone(180, 200)
    }
    if (overwhelmedT > 0) {
        overwhelmedT -= dt
        sniff = true
        dVX = 0
        calm = Math.min(50, calm + 22 * dt)
    }

    calmSum += calm
    calmFrames++
    // ---------------------------------------------

    updateStreams(dt)
    acc += dt
    while (acc >= 1 / 120) {
        step(1 / 120)
        // Apply Calmness speed modifier directly to physics velocity!
        if (calm >= 70) {
            dX += dVX * 0.22 * (1 / 120) // +22% confident stride & surf speed
        } else if (calm < 35) {
            dX -= dVX * 0.35 * (1 / 120) // -35% hesitant, stressed movement
        }
        acc -= 1 / 120
    }

    for (let i = 0; i < CPX.length; i++) {
        if (onGround && dX >= CPX[i] && i > cpIndex && Math.abs(dY - CPY[i]) < 8) { cpIndex = i; sfxCheckpoint() }
    }
    for (let i = 0; i < TX.length; i++) {
        if (!TD[i] && dX > TX[i]) { TD[i] = true; say(TM[i]); sfxHint() }
    }
    camX += (dX - 320 + clamp(dVX * 0.25, -200, 300) - camX) * Math.min(1, dt * 4)
    camY += (clamp(dY - 440, -150, 0) - camY) * Math.min(1, dt * 3)

    if (dX > STX + 100) {
        won = true
        paused = true
        sfxWin()
        let secs = Math.round((game.runtime() - tStart) / 1000)
        let pct = surfT > 0 ? Math.round(coreT / surfT * 100) : 0
        let avgCalm = calmFrames > 0 ? Math.round(calmSum / calmFrames) : 100

        control.runInParallel(function () {
            pause(200)
            game.splash("You found Arthur!", "Time " + secs + "s  Calm " + avgCalm + "%")
            if (consentGiven && queue.length > 0) {
                game.splash("Data log", "Read what you collected")
                for (let k = 0; k < queue.length; k++) {
                    let f = queue[k]
                    game.showLongText(FT[f] + ": " + FS[f], DialogLayout.Top)
                    game.showLongText("In the game: " + FG[f], DialogLayout.Top)
                }
            }
            runQuiz()
            if (consentGiven) {
                game.splash("Scent data collected", "" + gotCount + " of " + NFACTS + " (Core " + pct + "%)")
            }
            game.over(true)
        })
    }
}