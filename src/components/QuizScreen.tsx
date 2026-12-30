import { useState, useEffect, useCallback, useRef } from 'react'
import {
  displayAnswer,
  generateProblem,
  isCompleteAnswer,
  toggleMinus,
} from '../quiz'
import type { Difficulty, NumberRange, OperatorMode } from '../quiz'
import Icon from './Icon'
import styles from './QuizScreen.module.css'

interface QuizScreenProps {
  onCorrect: (time: number) => void
  onWrong: (time: number) => void
  onFinish: () => void
  difficulty: Difficulty
  customRange: NumberRange
  operatorMode: OperatorMode
  showStartDimmer: boolean
  onDimmerStart: () => void
  startTime: number | null
  setStartTime: (t: number) => void
  setElapsedTime: (t: number) => void
  onDimmerChange: (show: boolean) => void
}

function QuizScreen({
  onCorrect,
  onWrong,
  onFinish,
  difficulty,
  customRange,
  operatorMode,
  showStartDimmer,
  onDimmerStart,
  startTime,
  setStartTime,
  setElapsedTime,
  onDimmerChange,
}: QuizScreenProps) {
  const [userAnswer, setUserAnswer] = useState('')
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null)
  const makeProblem = useCallback(
    () => generateProblem(difficulty, customRange, operatorMode),
    [difficulty, customRange, operatorMode]
  )
  const [problem, setProblem] = useState(makeProblem)
  const feedbackTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const feedbackButtonRef = useRef<HTMLButtonElement>(null)

  const nextProblem = useCallback(() => {
    if (feedbackTimeoutRef.current !== null) {
      clearTimeout(feedbackTimeoutRef.current)
      feedbackTimeoutRef.current = null
    }
    setProblem(makeProblem())
    setUserAnswer('')
    setFeedback(null)
    onDimmerChange(false)
    setStartTime(Date.now())
    setElapsedTime(0)
  }, [makeProblem, onDimmerChange, setStartTime, setElapsedTime])

  useEffect(() => {
    if (showStartDimmer) {
      window.scrollTo(0, 0)
    } else {
      // The problem was generated once on mount. Starting the timer must not
      // replace a problem the learner can already see.
      setStartTime(Date.now())
      setElapsedTime(0)
    }
  }, [showStartDimmer, setStartTime, setElapsedTime])

  useEffect(
    () => () => {
      if (feedbackTimeoutRef.current !== null) {
        clearTimeout(feedbackTimeoutRef.current)
        feedbackTimeoutRef.current = null
      }
      onDimmerChange(false)
    },
    [onDimmerChange]
  )

  useEffect(() => {
    if (feedback) feedbackButtonRef.current?.focus()
  }, [feedback])

  const blocked = showStartDimmer || feedback !== null
  const checkAnswer = useCallback(() => {
    if (
      blocked ||
      feedbackTimeoutRef.current !== null ||
      !isCompleteAnswer(userAnswer)
    )
      return
    const isCorrect = Number(userAnswer) === problem.answer
    const responseTime = startTime !== null ? Date.now() - startTime : 0
    setFeedback(isCorrect ? 'correct' : 'wrong')
    onDimmerChange(true)
    if (isCorrect) onCorrect(responseTime)
    else onWrong(responseTime)
    feedbackTimeoutRef.current = setTimeout(
      nextProblem,
      isCorrect ? 1500 : 2000
    )
  }, [
    blocked,
    userAnswer,
    problem.answer,
    startTime,
    onDimmerChange,
    onCorrect,
    onWrong,
    nextProblem,
  ])

  const enterDigit = (digit: number) => setUserAnswer((prev) => prev + digit)
  const eraseDigit = () => setUserAnswer((prev) => prev.slice(0, -1))
  const changeSign = () => setUserAnswer(toggleMinus)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        blocked ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.isComposing ||
        event.repeat
      )
        return
      const target = event.target
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || target.matches('input, textarea, select'))
      )
        return
      // Native Enter/Space activation of a focused button must still work.
      if (
        event.key === 'Enter' &&
        target instanceof HTMLElement &&
        target.closest('button')
      )
        return
      if (/^\d$/.test(event.key)) setUserAnswer((prev) => prev + event.key)
      else if (['-', '−', 'ー', '－'].includes(event.key))
        setUserAnswer(toggleMinus)
      else if (event.key === 'Backspace')
        setUserAnswer((prev) => prev.slice(0, -1))
      else if (event.key === 'Delete') setUserAnswer('')
      else if (event.key === 'Enter') checkAnswer()
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [blocked, checkAnswer])

  return (
    <>
      <div className={styles['quiz-screen']}>
        <div className={styles.problem}>
          <div className={styles['problem-inner']}>
            <span className={styles.number}>
              {showStartDimmer ? '?' : problem.num1}
            </span>
            <span className={styles.operator}>
              {showStartDimmer ? '+' : displayAnswer(problem.operator)}
            </span>
            <span className={styles.number}>
              {showStartDimmer ? '?' : problem.num2}
            </span>
            <span className={styles.equals}>=</span>
            <span
              className={styles['answer-box']}
              aria-label="こたえ"
              aria-live="polite"
            >
              {showStartDimmer ? '?' : displayAnswer(userAnswer) || '?'}
            </span>
          </div>
        </div>
        <div className={styles['number-pad']}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              className={styles['number-button']}
              disabled={blocked}
              onClick={() => enterDigit(num)}
            >
              {num}
            </button>
          ))}
          <button
            className={`${styles['number-button']} ${styles.minus}`}
            disabled={blocked}
            onClick={changeSign}
            aria-label="マイナス"
            aria-pressed={userAnswer.startsWith('-')}
          >
            −
          </button>
          <button
            className={styles['number-button']}
            disabled={blocked}
            onClick={() => enterDigit(0)}
          >
            0
          </button>
          <button
            className={`${styles['number-button']} ${styles.delete}`}
            disabled={blocked}
            onClick={eraseDigit}
          >
            <Icon name="erase" /> けす
          </button>
        </div>
        <button
          className={styles['check-button']}
          onClick={checkAnswer}
          disabled={blocked || !isCompleteAnswer(userAnswer)}
        >
          <Icon name="correct" /> こたえる
        </button>
        <button
          className={styles['finish-button']}
          disabled={blocked}
          onClick={onFinish}
        >
          <Icon name="stop" /> おわる
        </button>
      </div>
      {feedback && (
        <button
          ref={feedbackButtonRef}
          className={styles['feedback-dimmer']}
          onClick={nextProblem}
          aria-label={
            feedback === 'correct'
              ? 'せいかい！ つぎのもんだいへ'
              : `ざんねん！こたえは ${displayAnswer(String(problem.answer))} だよ。つぎのもんだいへ`
          }
        >
          <span
            className={`${styles['feedback-overlay']} ${styles[feedback]}`}
            role="status"
          >
            <span className={styles['feedback-icon']}>
              <Icon name={feedback} />
            </span>
            <span className={styles['feedback-message']}>
              {feedback === 'correct'
                ? 'せいかい！'
                : `ざんねん！こたえは ${displayAnswer(String(problem.answer))} だよ`}
            </span>
          </span>
        </button>
      )}
      {showStartDimmer && (
        <div className={styles['start-dimmer']}>
          <button
            className={styles['start-dimmer-button']}
            onClick={onDimmerStart}
          >
            <Icon name="play" /> はじめる
          </button>
        </div>
      )}
    </>
  )
}

export default QuizScreen
