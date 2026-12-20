import { atom, read, update } from 'claude-code'
import type { Register, SessionRateLimit } from 'claude-code'

import type { Limit } from '../types'

// A single centred line above the prompt:
// "5시간 51% ■■■■■□□□□□  (수) 오전 3:20에 초기화   /   주간 7% ■□□□□□□□□□  (토) 오전 5:00에 초기화"
// Only Claude Code's own rate-limit readings (`$.session.usage()` and
// `session.measure`) are used; nothing is estimated.

const limits = atom({ plugin: 'usage-bar', key: 'limits' } as const, [], { shape: 'limits-1' })
const now = atom({ plugin: 'usage-bar', key: 'now' } as const, 0)

const toLimits = (list: SessionRateLimit[]): Limit[] =>
  list.map(({ kind, percentUsed, resetsAt }) => (resetsAt === undefined ? { kind, percentUsed } : { kind, percentUsed, resetsAt }))

const LABELS: Record<string, string> = { five_hour: '5시간', seven_day: '주간' }

// The reset moment in the machine's own time zone, as the app writes it: "(토) 오전 5:00".
export const resetAt = (resetsAt: string | undefined) => {
  if (resetsAt === undefined) {
    return undefined
  }
  const t = Date.parse(resetsAt)
  return Number.isNaN(t) ? undefined : new Date(t).toLocaleString('ko-KR', { weekday: 'short', hour: 'numeric', minute: '2-digit' })
}

export type BandPart = { name: string; pct: string; filled: number; percent: number; when?: string }

export const BAR = 10

export const bandParts = (list: Limit[]): BandPart[] =>
  ['five_hour', 'seven_day'].flatMap(kind => {
    const l = list.find(x => x.kind === kind)
    if (l === undefined) {
      return []
    }
    const p = Math.min(100, Math.max(0, l.percentUsed))
    const filled = p > 0 ? Math.max(1, Math.round(p / 10)) : 0
    const when = resetAt(l.resetsAt)
    return [{ name: LABELS[kind] ?? kind, pct: `${l.percentUsed}%`, filled, percent: p, ...(when === undefined ? {} : { when }) }]
  })

// The words use theme keys, which the app paints to suit its own light or dark mode.
export type Palette = { text: string; muted: string; sep: string; empty: string; bar: (p: number) => string }
const SEP = '   /   '
// Green under 40 percent, yellow from 40, red from 70: the bar and its percent.
// Filled and empty cells are the same square, told apart by colour alone.
export const darkBarColor = (p: number) => (p >= 70 ? '#ff6b5b' : p >= 40 ? '#ffd84d' : '#5dff95')

export const palette: Palette = {
  text: 'text',
  muted: 'subtle',
  sep: 'subtle',
  // The percent and its bar keep the same colours in both modes.
  empty: '#454d61',
  bar: darkBarColor,
}

const resetWords = (part: BandPart) => (part.when === undefined ? undefined : `${part.when}에 초기화`)

export const bandText = (parts: BandPart[]) =>
  parts
    .map(p => {
      const words = resetWords(p)
      return `${p.name} ${p.pct} ${'■'.repeat(BAR)}${words === undefined ? '' : `  ${words}`}`
    })
    .join(SEP)

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const usage = await $.session.usage()
    await update($, limits, () => toLimits(usage.rateLimits))
    const at = await $.clock.now()
    await update($, now, () => at)

    // The band redraws once a minute so the reset day and time stay current.
    $.clock.every(60_000, () => {
      void $.clock.now().then(t => update($, now, () => t))
    })

    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('rateLimits')) {
      const list = toLimits(e.rateLimits)
      await update($, limits, () => list)
      const at = await $.clock.now()
      await update($, now, () => at)
    }
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) {
      return next(e)
    }
    const { Box, Text } = $.ui.resolve(e)
    await read($, now)
    const parts = bandParts(await read($, limits))
    const c = palette

    // One Text with coloured runs inside, so the band stays a single line.
    return (
      <Box flexDirection="row" justifyContent="center" flexGrow={1}>
        <Text color={c.text} wrap="truncate-end">
          {parts.length === 0 ? '사용량: 첫 응답을 받으면 표시돼요' : null}
          {parts.map((part, i) => {
            const words = resetWords(part)
            return (
              <Text key={part.name}>
                {i > 0 ? (
                  <Text color={c.sep} weight="bold">
                    {SEP}
                  </Text>
                ) : null}
                <Text weight="medium">{part.name}</Text>
                <Text weight="medium" color={c.bar(part.percent)}>{` ${part.pct} `}</Text>
                <Text color={c.bar(part.percent)}>{'■'.repeat(part.filled)}</Text>
                <Text color={c.empty}>{'■'.repeat(BAR - part.filled)}</Text>
                {words === undefined ? null : <Text color={c.muted}>{`  ${words}`}</Text>}
              </Text>
            )
          })}
        </Text>
      </Box>
    )
  })
}
