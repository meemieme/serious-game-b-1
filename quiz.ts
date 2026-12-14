// quiz.ts - five true/false questions about dogs, shown after you reach Arthur.
// A = True, B = False.
function runQuiz() {
    game.splash("Dog quiz!", "5 quick questions")
    sfxStart()
    quizScore = 0
    for (let i = 0; i < QQ.length; i++) {
        let ans = game.ask(QQ[i], "A = True   B = False")
        if (ans == QA[i]) {
            quizScore++
            sfxRight()
            game.showLongText("Correct! " + QE[i], DialogLayout.Bottom)
        } else {
            sfxWrong()
            game.showLongText("Not quite. " + QE[i], DialogLayout.Bottom)
        }
    }
    game.splash("Quiz score", "" + quizScore + " out of " + QQ.length)
}