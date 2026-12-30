export type Difficulty = 'easy' | 'medium' | 'hard' | 'custom'
export type OperatorMode = 'both' | 'plus' | 'minus'
export interface NumberRange {
  min: number
  max: number
}

export interface QuizConfiguration {
  difficulty: Difficulty
  operatorMode: OperatorMode
  showTimer: boolean
  customRange: NumberRange
}

export interface ConfigurationControls extends QuizConfiguration {
  setDifficulty: (difficulty: Difficulty) => void
  setOperatorMode: (mode: OperatorMode) => void
  setShowTimer: (show: boolean) => void
  setCustomRange: (range: NumberRange) => void
}

export interface Problem {
  num1: number
  num2: number
  operator: '+' | '-'
  answer: number
}

const ranges = {
  easy: { min: 1, max: 10 },
  medium: { min: 1, max: 20 },
  hard: { min: 1, max: 50 },
}

export function generateProblem(
  difficulty: Difficulty,
  customRange: NumberRange,
  mode: OperatorMode,
  random = Math.random
): Problem {
  const range = difficulty === 'custom' ? customRange : ranges[difficulty]
  const operator =
    mode === 'both' ? (random() > 0.5 ? '+' : '-') : mode === 'plus' ? '+' : '-'
  const randomInteger = (min: number, max: number) =>
    Math.floor(random() * (max - min + 1)) + min
  const num1 = randomInteger(range.min, range.max)
  // Preserve the usual non-negative subtraction exercises. A custom range
  // containing zero can also give 0 - 1, which must be answerable.
  const num2 =
    operator === '+'
      ? randomInteger(range.min, range.max)
      : Math.floor(random() * num1) + 1
  return {
    num1,
    num2,
    operator,
    answer: operator === '+' ? num1 + num2 : num1 - num2,
  }
}

export function toggleMinus(answer: string): string {
  return answer.startsWith('-') ? answer.slice(1) : `-${answer}`
}

export function isCompleteAnswer(answer: string): boolean {
  return /^-?\d+$/.test(answer)
}

export function displayAnswer(answer: string): string {
  return answer.replace(/^-/, '−')
}
