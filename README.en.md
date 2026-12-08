# usage-bar — your usage in one line above the prompt (Claude Code mod)

[한국어](README.md) · **English**

A mod that shows your 5-hour and weekly Claude Code usage in one centered line just above the prompt, each with a bar and its reset time. It leaves the backdrop and theme alone.

```
5시간 42% ■■■■■■■■■■  (수) 오전 3:20에 초기화   /   주간 6% ■■■■■■■■■■  (토) 오전 5:00에 초기화
```

![Colors change with usage: green under 50%, yellow from 50%, red from 80%](docs/colors.jpg)

- The bar has 10 cells; each 10% of usage fills one. Empty cells are the same ■ in dark gray.
- The percent and the bar are green under 50%, yellow from 50%, and red from 80%. The 5-hour and weekly parts are colored separately.
- The reset time shows the weekday, in your computer's time zone, and the line redraws every minute.

The line is written in Korean: `5시간` is the 5-hour limit, `주간` the weekly limit, and `(수) 오전 3:20에 초기화` means "resets Wed 3:20 AM".

Usage comes only from Claude Code's official values (`five_hour` and `seven_day` in `rateLimits`). The mod never calls a model, so it uses none of your usage.

## Install

In Claude Code in a terminal, type at the prompt:

```
/plugin install usage-bar --marketplace taehee33/claude-usage-bar
```

Or from your shell:

```bash
claude plugin install usage-bar --marketplace taehee33/claude-usage-bar
```

The `/plugin` command doesn't work in the desktop app. Install it there like this:

1. Click **+** next to the prompt → **Plugins** → **Add marketplace**.
2. Enter `taehee33/claude-usage-bar`.
3. Click **Add plugin**.

## Notes

- Usage values are available only on subscription accounts, and appear after the session's first reply.

## License

MIT — [LICENSE](LICENSE)
