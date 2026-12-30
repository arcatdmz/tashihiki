import { expect, test, type Page } from '@playwright/test'

const answerBox = (page: Page) => page.locator('[aria-label="こたえ"]')
const key = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true })
const submit = (page: Page) => page.getByRole('button', { name: 'こたえる' })
const feedback = (page: Page) =>
  page.getByRole('button', { name: /つぎのもんだいへ/ })

async function startCustomZeroProblem(page: Page) {
  await page.goto('./')
  await key(page, 'じぶんできめる').click()
  const min = page.getByLabel('いちばんちいさいかず')
  const max = page.getByLabel('いちばんおおきいかず')
  await min.fill('0')
  await min.blur()
  await max.fill('0')
  await max.blur()
  await key(page, 'ひきざんだけ').click()
  await key(page, 'はじめる').click()
  await expect(page.locator('main')).toContainText('0−1=')
}

test('０−１をマイナスボタンで正答でき、符号の切替と削除もできる', async ({
  page,
}) => {
  await startCustomZeroProblem(page)
  const minus = key(page, 'マイナス')
  const erase = key(page, 'けす')
  await minus.click()
  await expect(answerBox(page)).toHaveText('−')
  await expect(submit(page)).toBeDisabled()
  await key(page, '1').click()
  await expect(answerBox(page)).toHaveText('−1')
  await minus.click()
  await expect(answerBox(page)).toHaveText('1')
  await minus.click()
  await expect(answerBox(page)).toHaveText('−1')
  await erase.click()
  await expect(answerBox(page)).toHaveText('−')
  await erase.click()
  await expect(answerBox(page)).toHaveText('?')
  await minus.click()
  await key(page, '1').click()
  await submit(page).click()
  await expect(feedback(page)).toContainText('せいかい！')
  await feedback(page).click()
  await expect(answerBox(page)).toHaveText('?')
  await expect(submit(page)).toBeDisabled()
  await key(page, 'おわる').click()
  await expect(page.getByRole('heading', { name: 'けっか' })).toBeVisible()
  const progress = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('tashihiki-progress')!)
  )
  expect(progress.correct).toBe(1)
  expect(progress.wrong).toBe(0)
  expect(progress.totalTime).toBeGreaterThanOrEqual(0)
})

test('負数の誤答表示と物理キーボード入力', async ({ page }) => {
  await startCustomZeroProblem(page)
  await page.locator('[aria-label="こたえ"]').click()
  await page.keyboard.press('1')
  await page.keyboard.press('Enter')
  await expect(feedback(page)).toContainText('こたえは −1')
  await feedback(page).click()
  await answerBox(page).click()
  await page.keyboard.press('-')
  await page.keyboard.press('2')
  await page.keyboard.press('Backspace')
  await page.keyboard.press('1')
  await expect(answerBox(page)).toHaveText('−1')
  await page.keyboard.press('Enter')
  await expect(feedback(page)).toContainText('せいかい！')
  await expect(feedback(page)).not.toBeVisible({ timeout: 4000 })
  await expect(answerBox(page)).toHaveText('?')
  const progress = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('tashihiki-progress')!)
  )
  expect(progress.correct).toBe(1)
  expect(progress.wrong).toBe(1)
})

test('正の足し算、タイマーの表示、設定への往復、結果共有を維持する', async ({
  page,
}) => {
  await page.goto('./')
  await key(page, 'たしざんだけ').click()
  await key(page, 'ひょうじしない').click()
  await key(page, 'はじめる').click()
  await expect(page.getByText('びょう', { exact: false })).not.toBeVisible()
  let equation = await answerBox(page).locator('..').innerText()
  let numbers = equation.match(/\d+/g)!.map(Number)
  for (const digit of String(numbers[0] + numbers[1]))
    await key(page, digit).click()
  await submit(page).click()
  await expect(feedback(page)).toContainText('せいかい！')
  // Opening the settings while feedback is pending must not advance a stale quiz.
  await page.getByRole('button', { name: 'たしひきのせっていをひらく' }).click()
  await expect(
    page.getByRole('heading', { name: 'せってい', exact: true })
  ).toBeVisible()
  await key(page, 'ひょうじする').click()
  await key(page, 'もどる').click()
  await key(page, 'はじめる').click()
  await expect(page.getByText(/\d+びょう/)).toBeVisible()
  equation = await answerBox(page).locator('..').innerText()
  numbers = equation.match(/\d+/g)!.map(Number)
  for (const digit of String(numbers[0] + numbers[1]))
    await key(page, digit).click()
  await submit(page).click()
  await expect(feedback(page)).toContainText('せいかい！')
  await feedback(page).click()
  await key(page, 'おわる').click()
  await expect(page.getByText(/correct=2&wrong=0&totalTime=/)).toBeVisible()
  await expect(page.getByText('100%')).toBeVisible()
})

test('共有URLを結果画面に復元し、以前の保存形式を読み込める', async ({
  page,
}) => {
  await page.goto('./?correct=5&wrong=2&totalTime=4.259')
  await expect(page.getByRole('heading', { name: 'けっか' })).toBeVisible()
  await expect(page.getByText('71%')).toBeVisible()
  await expect(
    page.getByText(/correct=5&wrong=2&totalTime=4\.259/)
  ).toBeVisible()
  expect(new URL(page.url()).search).toBe('')
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('tashihiki-progress')!)
  )
  expect(saved).toEqual({ correct: 5, wrong: 2, totalTime: 4.259 })
  await key(page, 'リセット').click()
  await expect(
    page.getByText(/correct=0&wrong=0&totalTime=0\.000/)
  ).toBeVisible()
  await page.evaluate(() => {
    localStorage.setItem(
      'tashihiki-progress',
      JSON.stringify({ correct: 3, wrong: 1, totalTime: 6 })
    )
    localStorage.setItem('hasStarted', 'true')
  })
  await page.reload()
  await key(page, 'はじめる').click()
  await key(page, 'おわる').click()
  await expect(
    page.getByText(/correct=3&wrong=1&totalTime=6\.000/)
  ).toBeVisible()
})

test('スマホ幅の負数入力ボタン・フィードバック・SVGが画面内に収まる', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await startCustomZeroProblem(page)
  await expect(page.locator('svg.app-icon').first()).toBeVisible()
  const minusBox = await key(page, 'マイナス').boundingBox()
  const zeroBox = await key(page, '0').boundingBox()
  expect(minusBox!.x).toBeLessThan(zeroBox!.x)
  expect(minusBox!.y).toBe(zeroBox!.y)
  expect(minusBox!.width).toBeGreaterThan(44)
  await key(page, 'マイナス').click()
  await key(page, '1').click()
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(320)
  await submit(page).click()
  await expect(feedback(page).locator('svg')).toBeVisible()
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(320)
})

test('アプリ配下のサービスワーカーで再読み込みとオフライン練習ができる', async ({
  page,
  context,
}) => {
  await page.goto('./')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await expect
    .poll(() =>
      page.evaluate(() => navigator.serviceWorker.controller?.scriptURL)
    )
    .toContain('/tashihiki/sw.js')
  const scope = await page.evaluate(
    async () => (await navigator.serviceWorker.ready).scope
  )
  expect(scope).toContain('/tashihiki/')
  await context.setOffline(true)
  await page.reload()
  await expect(key(page, 'はじめる')).toBeVisible()
  await key(page, 'はじめる').click()
  await expect(key(page, 'マイナス')).toBeVisible()
})
