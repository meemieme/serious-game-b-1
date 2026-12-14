// main.ts - starts the game.
// Every other file only DEFINES things. This runs the startup in the same order as the
// single-file version, but waits until all files have finished loading first.
control.runInParallel(function () {
    initAudio()
    scene.setBackgroundColor(9)
    buildWorld()
    scene.createRenderable(0, drawAll)
    controller.B.onEvent(ControllerButtonEvent.Pressed, onBPressed)
    game.onUpdate(gameUpdate)
    paused = true
    game.splash("Scent-Stream Surfing", "Follow the trail to Arthur")
    game.showLongText("MISSION: Arthur has gone to the train station and only your nose can find him. On the way, collect scent DATA: sniff, surf, snap and explore. Each new discovery adds to your DATA count at the top right.", DialogLayout.Center)
    while (!game.ask("Do you allow us to collect the game's data?", "A = Yes   B = No")) {
        game.showLongText("Arthur is counting on you! Let's ask again.", DialogLayout.Center)
    }
    sfxStart()
    game.showLongText("Arrows: move and steer. Up: hop. Hold A: sniff and ride scent ribbons. B while sniffing: Scent-Snap. B alone: bark echo-ping.", DialogLayout.Center)
    paused = false
})