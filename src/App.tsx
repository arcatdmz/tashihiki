import { useEffect, useState } from 'react'
import './App.css'
import QuizScreen from './components/QuizScreen'
import Results from './components/Results'
import Settings from './components/Settings'
import Welcome from './components/Welcome'
import Icon from './components/Icon'
import type {
  ConfigurationControls,
  Difficulty,
  NumberRange,
  OperatorMode,
} from './quiz'
import {
  emptyProgress,
  hasStartedPractice,
  makeShareUrl,
  readInitialProgress,
  rememberPracticeStarted,
  saveProgress,
} from './progress'

type Screen = 'welcome' | 'quiz' | 'settings' | 'results'

function App() {
  const [initialProgress] = useState(readInitialProgress)
  const [progress, setProgress] = useState(initialProgress.progress)
  const [screen, setScreen] = useState<Screen>(() => {
    if (initialProgress.fromShare) return 'results'
    if (hasStartedPractice() && (progress.correct > 0 || progress.wrong > 0))
      return 'quiz'
    return 'welcome'
  })
  const [difficulty, setDifficulty] = useState<Difficulty>('easy')
  const [operatorMode, setOperatorMode] = useState<OperatorMode>('both')
  const [showTimer, setShowTimer] = useState(true)
  const [customRange, setCustomRange] = useState<NumberRange>({
    min: 1,
    max: 10,
  })
  const [showStartDimmer, setShowStartDimmer] = useState(screen === 'quiz')
  const [startTime, setStartTime] = useState<number | null>(null)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [isFeedbackDimmer, setIsFeedbackDimmer] = useState(false)

  const controls: ConfigurationControls = {
    difficulty,
    setDifficulty,
    operatorMode,
    setOperatorMode,
    showTimer,
    setShowTimer,
    customRange,
    setCustomRange,
  }

  useEffect(() => {
    if (
      screen !== 'quiz' ||
      showStartDimmer ||
      isFeedbackDimmer ||
      startTime === null
    )
      return
    const interval = setInterval(
      () => setElapsedTime(Math.floor((Date.now() - startTime) / 1000)),
      1000
    )
    return () => clearInterval(interval)
  }, [screen, showStartDimmer, isFeedbackDimmer, startTime])

  useEffect(() => {
    if (initialProgress.fromShare)
      window.history.replaceState({}, '', window.location.pathname)
  }, [initialProgress.fromShare])

  useEffect(() => saveProgress(progress), [progress])

  const recordAnswer = (correct: boolean, milliseconds: number) => {
    setProgress((prev) => ({
      correct: prev.correct + Number(correct),
      wrong: prev.wrong + Number(!correct),
      totalTime: prev.totalTime + milliseconds / 1000,
    }))
  }

  const handleStart = () => {
    rememberPracticeStarted()
    window.scrollTo(0, 0)
    setScreen('quiz')
    setShowStartDimmer(false)
  }

  const returnToQuiz = () => {
    setScreen('quiz')
    setShowStartDimmer(true)
    setElapsedTime(0)
  }

  const totalCount = progress.correct + progress.wrong

  return (
    <div className="app">
      <header
        className={`app-header ${screen === 'welcome' ? '' : 'app-header--clickable'}`}
        onClick={screen === 'welcome' ? undefined : () => setScreen('settings')}
      >
        <h1 className="app-title">
          {screen === 'welcome' ? (
            <>
              <Icon name="abacus" /> たしひき
            </>
          ) : (
            <button
              className="app-title-button"
              type="button"
              aria-label="たしひきのせっていをひらく"
              onClick={(event) => {
                event.stopPropagation()
                setScreen('settings')
              }}
            >
              <Icon name="abacus" /> たしひき
            </button>
          )}
        </h1>
        {showTimer && screen === 'quiz' && (
          <div className="timer-in-header">
            <Icon name="timer" /> {elapsedTime}びょう
          </div>
        )}
      </header>
      <main className="app-main">
        {screen === 'welcome' && (
          <Welcome {...controls} onStart={handleStart} />
        )}
        {screen === 'quiz' && (
          <QuizScreen
            onCorrect={(time) => recordAnswer(true, time)}
            onWrong={(time) => recordAnswer(false, time)}
            onFinish={() => setScreen('results')}
            difficulty={difficulty}
            customRange={customRange}
            operatorMode={operatorMode}
            showStartDimmer={showStartDimmer}
            onDimmerStart={() => setShowStartDimmer(false)}
            startTime={startTime}
            setStartTime={setStartTime}
            setElapsedTime={setElapsedTime}
            onDimmerChange={setIsFeedbackDimmer}
          />
        )}
        {screen === 'settings' && (
          <Settings {...controls} onBack={returnToQuiz} />
        )}
        {screen === 'results' && (
          <Results
            correctCount={progress.correct}
            wrongCount={progress.wrong}
            averageTime={totalCount > 0 ? progress.totalTime / totalCount : 0}
            shareUrl={makeShareUrl(progress)}
            onReset={() => setProgress(emptyProgress)}
            onBack={returnToQuiz}
          />
        )}
      </main>
    </div>
  )
}

export default App
