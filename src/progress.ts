export interface Progress {
  correct: number
  wrong: number
  totalTime: number
}

export const progressStorageKey = 'tashihiki-progress'
export const emptyProgress: Progress = { correct: 0, wrong: 0, totalTime: 0 }

function nonNegativeNumber(value: unknown, integer = false): number {
  const number = Number(value)
  if (!Number.isFinite(number) || number < 0) return 0
  return integer ? Math.trunc(number) : number
}

function normalizeProgress(value: Partial<Progress>): Progress {
  return {
    correct: nonNegativeNumber(value.correct, true),
    wrong: nonNegativeNumber(value.wrong, true),
    totalTime: nonNegativeNumber(value.totalTime),
  }
}

export function readInitialProgress(): {
  progress: Progress
  fromShare: boolean
} {
  const params = new URLSearchParams(window.location.search)
  if (params.has('correct') || params.has('wrong') || params.has('totalTime')) {
    return {
      progress: normalizeProgress({
        correct: Number(params.get('correct')),
        wrong: Number(params.get('wrong')),
        totalTime: Number(params.get('totalTime')),
      }),
      fromShare: true,
    }
  }
  try {
    const stored = localStorage.getItem(progressStorageKey)
    if (stored) {
      const parsed = JSON.parse(stored)
      if (parsed && typeof parsed === 'object') {
        return { progress: normalizeProgress(parsed), fromShare: false }
      }
    }
  } catch {
    // Malformed or unavailable storage must not block a practice session.
  }
  return { progress: emptyProgress, fromShare: false }
}

export function hasStartedPractice(): boolean {
  try {
    return localStorage.getItem('hasStarted') === 'true'
  } catch {
    return false
  }
}

export function saveProgress(progress: Progress) {
  try {
    localStorage.setItem(progressStorageKey, JSON.stringify(progress))
  } catch {
    // The session remains usable when storage is disabled.
  }
}

export function rememberPracticeStarted() {
  try {
    localStorage.setItem('hasStarted', 'true')
  } catch {
    // The practice session does not depend on storage.
  }
}

export function makeShareUrl(progress: Progress): string {
  return `${window.location.origin}${window.location.pathname}?correct=${progress.correct}&wrong=${progress.wrong}&totalTime=${progress.totalTime.toFixed(3)}`
}
