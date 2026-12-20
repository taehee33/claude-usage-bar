import { expect, test } from 'claude-code/testing'

import { bandParts, bandText, darkBarColor } from './register'

const AT = Date.parse('2026-12-08T10:00:00Z')
const LIMITS = [
  { kind: 'five_hour', percentUsed: 23.5, resetsAt: '2026-12-08T11:12:00Z' },
  { kind: 'seven_day', percentUsed: 41, resetsAt: '2026-12-11T14:30:00Z' },
]

test('the line reads like the app', async () => {
  expect(bandText(bandParts(LIMITS))).toBe(
    '5시간 23.5% ■■■■■■■■■■  (화) 오후 8:12에 초기화   /   주간 41% ■■■■■■■■■■  (금) 오후 11:30에 초기화',
  )
  expect(bandParts(LIMITS).map(p => p.filled)).toEqual([2, 4])
  expect(bandParts([{ kind: 'seven_day', percentUsed: 0.4 }])[0]?.filled).toBe(1)
  expect(bandParts([])).toEqual([])
})

test('the colour follows the usage', async () => {
  expect(darkBarColor(10)).toBe('#5dff95')
  expect(darkBarColor(39)).toBe('#5dff95')
  expect(darkBarColor(40)).toBe('#ffd84d')
  expect(darkBarColor(69)).toBe('#ffd84d')
  expect(darkBarColor(70)).toBe('#ff6b5b')
})

test('the band reads the official rate limits, on one line', async ($, on) => {
  on('session.usage', () => ({
    value: { startedAt: AT, context: { window: 200000 }, rateLimits: LIMITS },
  }))
  on('clock.now', () => ({ value: AT }))
  on('clock.every', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const ui = await $.ui.mount({
    plugin: 'usage-bar',
    component: 'AbovePrompt',
    requestId: 'band',
    surface: 'desktop',
    props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 120 },
  } as never)
  const band = await ui.find({ type: 'Text', text: /^5시간/ })
  expect(band?.text).toBe(bandText(bandParts(LIMITS)))
  await ui.unmount()
})
