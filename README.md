# usage-bar — 입력창 위 사용량 한 줄 (Claude Code mod)

**한국어** · [English](README.en.md)

Claude Code 입력창 바로 위 가운데에 5시간·주간 사용량을 막대와 초기화 시각과 함께 한 줄로 보여 주는 mod예요. 배경이나 테마는 바꾸지 않아요.

```
5시간 42% ■■■■■■■■■■  (수) 오전 3:20에 초기화   /   주간 6% ■■■■■■■■■■  (토) 오전 5:00에 초기화
```

![사용량에 따른 색 변화: 50% 미만 초록, 50% 이상 노랑, 80% 이상 빨강](docs/colors.jpg)

- 막대는 10칸이고, 사용량 10%마다 한 칸씩 색이 채워져요. 빈 칸은 같은 ■를 어두운 회색으로 그려요.
- 퍼센트와 막대 색은 50% 미만이면 초록, 50% 이상이면 노랑, 80% 이상이면 빨강이에요.
- 초기화 시각은 컴퓨터의 시간대 기준으로 요일과 함께 보여 줘요. 1분마다 다시 그려요.

사용량 값은 Claude Code가 주는 공식 값(`rateLimits`의 `five_hour`, `seven_day`)만 써요. 모델을 부르지 않아서 사용량을 쓰지 않아요.

## 설치

터미널에서 Claude Code를 실행한 뒤 프롬프트에 입력해요.

```
/plugin install usage-bar --marketplace taehee33/claude-usage-bar
```

셸에서 설치할 수도 있어요.

```bash
claude plugin install usage-bar --marketplace taehee33/claude-usage-bar
```

데스크톱 앱에서는 `/plugin` 명령이 동작하지 않아요. 대신 이렇게 설치해요.

1. 프롬프트 창 옆 **+** → **Plugins** → **Add marketplace**를 눌러요.
2. `taehee33/claude-usage-bar`를 입력해요.
3. **Add plugin**을 눌러요.

## 참고

- 사용량 값은 구독 계정에서만 나와요. 세션의 첫 응답을 받은 뒤부터 표시돼요.

## 라이선스

MIT — [LICENSE](LICENSE)
