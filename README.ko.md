[English](README.md) · **한국어**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/header-dark.svg">
  <img alt="Design mode: 날것의 자료에서 검증된 사이트까지, 한 단계씩" src="docs/images/header-light.svg" width="100%">
</picture>

# Design mode

**코딩 에이전트를 위한 디자인 파이프라인을 오픈 Agent Skills 표준으로 묶었습니다.** 명령 하나로 시작하면, 날것의 자료에서 검증된 배포 사이트까지 한 단계씩 진행합니다.

```
1. Design mode 설치 (Claude Code, Codex, Cursor, Antigravity — 아래 설치 섹션 참고)
2. 처음 한 번 /setup-design-mode 로 Node 20+와 Playwright 환경 확인
3. /design-mode 로 사이트 작업 시작·재개 (무엇을 쓸지 헷갈릴 땐 /design-help)
```

[Before / After](#before--after) · [12단계](#12단계) · [단계마다 보게 되는 화면](#단계마다-보게-되는-화면) · [설치](#설치) · [스킬](#스킬) · [자주 묻는 질문](#자주-묻는-질문)

[![YC's Head of Design Shows You How To Design With AI](https://img.youtube.com/vi/VbqaL_eHhKY/maxresdefault.jpg)](https://youtu.be/VbqaL_eHhKY)

Design mode는 YC 디자인 총괄이 [이 영상](https://youtu.be/VbqaL_eHhKY)에서 보여 주는 작업 방식을 바탕으로 만든 하네스입니다. 자료를 다 모으고, 레퍼런스를 보고, 완성된 시안을 여러 개 만들고, 좋은 부분에 핀을 꽂고, 하나로 합치고, 손으로 다듬는 흐름입니다. Design mode는 이 단계마다 코딩 에이전트가 실행하는 스킬을 두고, 영상에서 다루지 않는 단계(내용 정의, 출시, 검증)를 더했습니다.

프로젝트에 대해 가진 자료를 전부 넘겨 주세요. 인터뷰를 하고, 마음에 드는 레퍼런스를 모아 움직임까지 재고, 페이지의 완성된 시안을 여러 개 만들고, 갤러리에서 좋은 것에 핀을 꽂게 하고, 한 파트를 보드에서 여러 형태로 보여 주고, 실제 사이트를 만들고, 느낌대로 맞출 수 있는 조절 손잡이를 주고, 실제 화면 크기에서 검사합니다. 여섯 군데에서 멈추고 여러분의 승인을 기다립니다. Claude Code, Codex, Cursor, Antigravity 같은 코딩 에이전트에서 동작합니다.

**비공식 커뮤니티 프로젝트입니다. Y Combinator가 만들거나 보증하거나 검토하지 않았습니다.**

## Before / After

같은 회사의 웹사이트를 두 가지 방법으로 만들었습니다.

<img src="docs/images/before-after/hero.webp" width="100%" alt="두 사이트의 첫 화면: 왼쪽이 Before, 오른쪽이 After">

| 첫 화면 | |
|---|---|
| **Before** | 깔끔하고 쓸 만하지만, 제목("일하던 방식 그대로, 우리 회사 시스템이 됩니다")은 어느 회사에나 붙일 수 있는 문장이고, 첫 화면에는 지어낸 견적 요청 화면이 들어 있습니다. |
| **After** | 대표가 직접 쓴 제목과 실제 서비스("기업 맞춤형 AI 업무 시스템 구축", "기본 교육부터 DX 나아가 AX까지")가 들어가고, 배경의 점 움직임은 레퍼런스를 재서 정한 값입니다. |

<img src="docs/images/before-after/process.webp" width="100%" alt="일하는 방식: Before의 4단계 줄과 After의 가격이 붙은 서로FDE 루프">

| 일하는 방식 | |
|---|---|
| **Before** | 어느 에이전시에나 맞을 법한 4단계(듣기 / 정하기 / 만들기 / 넓히기)입니다. |
| **After** | 회사의 실제 서비스인 서로FDE 루프(실무자와 직접 소통 → 프로토타입 모듈 개발 → 피드백 반영 → 업무 적용)와 실제 공개 가격을 브랜드의 클레이 캐릭터로 그렸습니다. |

<details>
<summary>페이지 전체 나란히 보기</summary>

| Before | After |
|---|---|
| <img src="docs/images/before-after/before-full.webp" width="100%" alt="Before 페이지 전체"> | <img src="docs/images/before-after/after-full.webp" width="100%" alt="After 페이지 전체"> |
| 서비스, 역할 분담표, 자주 묻는 질문, 문의 양식까지 갖춘 깔끔한 페이지입니다. 다만 안의 내용은 어느 개발사든 할 수 있는 말입니다. | 회사가 실제로 겪는 문제, 제품, 루프, 숫자, 자주 묻는 질문이 대표가 승인한 순서대로 들어 있습니다. |

</details>

**각각 이렇게 만들었습니다.**

- **Before.** 빈 폴더에서 새로 연 Claude Code 세션입니다. 파일도, 스킬도, 프로젝트 맥락도 없습니다. 받은 것은 이 프롬프트 하나뿐입니다.

  > 서로AI 웹사이트 만들어줘. 기업 맞춤형 업무 시스템 만들어주고, 컨설팅 자문, FDE 개발, 개발 외주 동행해주는 서비스야.

  여기에 "index.html 한 파일로 저장하고, 외부 이미지나 폰트 CDN은 쓰지 말 것"만 덧붙였습니다. 만들어진 페이지는 [`docs/before-after/before.html`](docs/before-after/before.html)에 있습니다. 괜찮은 일반적인 페이지이고, 비교의 요점이 바로 그것입니다.
- **After.** 같은 회사의 사이트를 Design mode로 만든 것으로, 첫 실제 실행(2026년 12월)입니다. 인터뷰, 콘텐츠 맵, 잰 레퍼런스, 시안 8개, 갤러리 핀, 합치기, 빌드를 거쳤습니다. 캡처에서 고객사 로고는 가렸습니다.

## 12단계

```mermaid
flowchart TD
    classDef gate fill:#fff4c2,stroke:#b8860b,stroke-width:2px,color:#000
    classDef auto fill:#eef2ff,stroke:#6b7bd6,color:#000

    S01["01 Soul<br/>내가 확인"]:::gate
    S02["02 콘텐츠 맵<br/>내가 승인"]:::gate
    S03["03 무드보드<br/>내가 확인"]:::gate
    S04["04 Diverge<br/>시안 8개"]:::auto
    S05["05 갤러리<br/>내가 핀"]:::gate
    S06["06 Converge<br/>내가 승인"]:::gate
    PV["파트 변형<br/>한 파트를 6~8가지로"]:::auto
    S07["07 DESIGN.md"]:::auto
    S08["08 스테이징에 빌드"]:::auto
    DP["디테일 패스<br/>짚은 곳을 고침"]:::auto
    S09["09 튜닝<br/>내가 조정"]:::gate
    S10["10 에이전트용 페이지"]:::auto
    S11["11 출시"]:::auto
    S12["12 검증"]:::auto

    S01 --> S02 --> S03 --> S04 --> S05 --> S06
    S06 -. "다른 형태가 필요한 파트" .-> PV
    PV -. "하나 고르기" .-> S06
    S06 --> S07 --> S08
    S08 -. "페이지를 검토" .-> DP
    DP -. "모든 페이지에 반영" .-> S08
    S08 --> S09 --> S10 --> S11 --> S12
```

노란 상자가 여섯 개의 승인 지점입니다. 여기서는 여러분이 분명히 "좋다"고 해야 다음으로 넘어갑니다. 파란 상자는 알아서 진행됩니다. 점선은 필요할 때 부르는 곁가지 단계입니다.

`/design-mode`로 시작하거나 이어 갑니다. 프로젝트의 `.design/state.json`을 읽고, 끝나지 않은 첫 단계를 찾아 실행합니다. 여섯 군데에서 멈추고 기다리며, 대신 정하라고 맡긴 경우에만 멈추지 않습니다(맡긴 내용은 `.design/state.json`에 기록되어 새 세션에서도 유지됩니다). 각 단계가 만든 것은 모두 프로젝트의 `.design/` 아래에 남기 때문에, 새 세션에서 이어서 할 수 있습니다.

| # | 단계 | 스킬 | 결과물 | 승인 |
|---|---|---|---|---|
| 01 | 자료 모으기와 인터뷰 | `soul` | `.design/soul.md` | 내가 확인 |
| 02 | 내용 정하기 | `content-map` | `.design/content-map.md` | 내가 승인 |
| 03 | 레퍼런스 모으고 읽기 | `moodboard` | `.design/moodboard/analysis.md` | 내가 확인 |
| 04 | 시안 여러 개 한 번에 | `diverge` | `.design/variations/` | auto |
| 05 | 둘러보고 핀 꽂기 | `gallery` | `.design/pins.json` | 내가 핀 |
| 06 | 기준 고르고 접붙이기 | `converge` | `.design/converge.md` | 내가 승인 |
| 07 | 규칙 정하기 | `design-md` | `DESIGN.md` | auto |
| 08 | 스테이징에 실제로 만들기 | `build` | `.design/build.md` | auto |
| 09 | 손으로 디테일 맞추기 | `tuning-panel` | `.design/params.json` | 내가 조정 |
| 10 | 에이전트용 판 쓰기 | `machine-page` | `.design/machine-page.md` | auto |
| 11 | 실제 배포용으로 만들기 | `build` | `.design/release.md` | auto |
| 12 | 실제 화면에서 검증 | `verify` | `.design/verify.md` | auto |

02, 11, 12단계는 영상에 없습니다. 하지만 이 단계 없이는 나머지를 판단할 수 없습니다.

## 단계마다 보게 되는 화면

<details open>
<summary><b>이해하기</b> (01~03)</summary>

| | |
|---|---|
| <img src="docs/images/stages/01-soul.webp" width="100%" alt="01단계, soul"> | **01 · Soul.** 짧은 질문에 하나씩 답하면, 답이 내 말 그대로 기록됩니다. 예전 자료와 내 말이 다를 때는 "지금 유효한 것"으로 결정표에 남습니다. |
| <img src="docs/images/stages/02-content-map.webp" width="100%" alt="02단계, 콘텐츠 맵"> | **02 · 콘텐츠 맵.** 사이트가 무엇을 어떤 순서로 말할지 읽고 승인합니다. 사이트가 있는 이유, 누구를 위한 것인지, 홈 구역마다 들어갈 글자 그대로를 정합니다. |
| <img src="docs/images/stages/03-moodboard.webp" width="100%" alt="03단계, 무드보드"> | **03 · 무드보드.** 좋아하는 사이트를 녹화하고 재서, 막연한 형용사 대신 실제 숫자 표(튀는 정도, 시간, 곡선)를 보고 승인합니다. |

</details>

<details>
<summary><b>탐색하기</b> (04~06)</summary>

| | |
|---|---|
| <img src="docs/images/stages/04-diverge.webp" width="100%" alt="04단계, diverge"> | **04 · Diverge.** 같은 내용으로 서로 다르게 만든 첫 시안 여덟 개가 한 번에 나옵니다. 아직 고를 것은 없습니다. |
| <img src="docs/images/stages/05-gallery.webp" width="100%" alt="05단계, 갤러리"> | **05 · 갤러리.** 시안을 열어 보고 마음에 드는 부분에 핀을 꽂은 뒤 내 말로 메모합니다. 예: "질문 답 파트는 2번, 루프는 7번". |
| <img src="docs/images/stages/06-converge.webp" width="100%" alt="06단계, converge"> | **06 · Converge.** 꽂은 핀을 합쳐 한 페이지로 만듭니다. 구역마다 확인하고, 이대로 만들 시안으로 승인합니다. |

</details>

<details>
<summary><b>만들기</b> (07~08)</summary>

| | |
|---|---|
| <img src="docs/images/stages/07-design-md.webp" width="100%" alt="07단계, DESIGN.md"> | **07 · DESIGN.md.** 승인한 모습을 규칙(색, 글자, 간격, 움직임)으로 적어 둡니다. 이후의 모든 페이지와 에이전트가 같은 규칙을 따릅니다. |
| <img src="docs/images/stages/08-build.webp" width="100%" alt="08단계, 빌드"> | **08 · 빌드.** 실제 사이트를 스테이징에 만듭니다. 페이지와 문의 양식이 실제로 동작하고, 공개 전에 방문자처럼 눌러 봅니다. |

</details>

<details>
<summary><b>다듬고 내보내기</b> (09~12)</summary>

| | |
|---|---|
| <img src="docs/images/stages/09-tune.webp" width="100%" alt="09단계, 튜닝"> | **09 · 튜닝.** 페이지 위에 조정 패널이 열립니다. 튀는 정도, 빠르기, 크기를 슬라이더로 느낌이 맞을 때까지 맞추면, 고른 값이 코드에 그대로 들어갑니다. |
| <img src="docs/images/stages/10-machine-page.webp" width="100%" alt="10단계, 에이전트용 페이지"> | **10 · 에이전트용 페이지.** 사람용 페이지마다 AI 에이전트용 글만 있는 판과 `llms.txt` 색인이 붙습니다. ChatGPT나 Claude가 사이트를 정확히 읽을 수 있습니다. |
| <img src="docs/images/stages/11-release.webp" width="100%" alt="11단계, 출시"> | **11 · 출시.** 공개 전에 참이어야 하는 것들(검사 통과, 약관 확인, 시험 문의 도착)을 짧은 목록으로 확인하고, 그다음에 실제 사이트를 내보냅니다. |
| <img src="docs/images/stages/12-verify.webp" width="100%" alt="12단계, 검증"> | **12 · 검증.** 공개된 페이지를 휴대폰부터 넓은 화면까지 여러 너비에서 자동으로 검사합니다(넘침, 겹침, 대비, 빠진 글자). 결과는 통과/실패가 적힌 짧은 보고서로 받습니다. |

</details>

01~08의 이미지는 첫 실제 실행에서 나온 것입니다. 그 실행은 08단계에서 멈췄기 때문에, 09~12는 같은 도구로 데모나 실제 사이트 자료를 써서 만들었습니다. 09는 실제 조정 패널을 붙인 데모 페이지, 10은 사이트 글로 쓴 에이전트용 페이지, 11은 프로젝트의 실제 출시 체크리스트, 12는 실제 `layout-audit` 실행 결과입니다.

### 진행하며 쓰게 되는 도구

| | |
|---|---|
| <img src="docs/images/gallery.webp" width="100%" alt="시안 갤러리: 완성된 첫 화면을 컴퓨터와 휴대폰 너비로, 핀과 메모와 함께"> | **갤러리.** 모든 시안을 컴퓨터와 휴대폰 너비로 봅니다. 핀과 메모는 링크에 담겨 함께 전달됩니다. |
| <img src="docs/images/board.webp" width="100%" alt="파트 보드: 한 첫 화면을 실제 구역 안에서 여러 버전으로"> | **파트 보드.** 한 파트를 실제 구역 안에서 여러 버전으로 봅니다. 다시 재생, 느리게 보기, 핀, 섞기 상자가 있습니다. |
| <img src="docs/images/cta.webp" width="100%" alt="작은 파트 모드: 버튼의 기본, 마우스 올림, 누름 상태"> | **작은 파트.** 정지 화면 하나가 아니라 모든 상태(기본, 마우스 올림, 누름)를 보여 줍니다. |

## 설치

쓰고 있는 코딩 에이전트에 맞게 설치한 뒤, 처음 한 번 `/setup-design-mode`를 실행하고 `/design-mode`로 시작하세요.

**Claude Code 플러그인** (Claude Code 권장):

```
/plugin marketplace add builder-seoro/Design_mode
/plugin install design-mode@design-mode
```

**Cursor 플러그인:**

저장소를 클론한 뒤 폴더를 플러그인으로 추가하세요(`.cursor-plugin/plugin.json`이 `skills/`를 가리킵니다).

**Antigravity:**

```sh
agy plugin install https://github.com/builder-seoro/Design_mode
```

**Codex CLI / Desktop:**

저장소를 한 번 클론하고 각 스킬을 `~/.agents/skills/`에 심볼릭 링크한 뒤 `$setup-design-mode`, `$design-mode`로 실행합니다(심볼릭 링크를 쓰면 `owner/`·`library/` 상대 경로가 그대로 유지됩니다). 수동 호출 전용 스킬마다 `agents/openai.yaml`(`allow_implicit_invocation: false`)이 들어 있어 평소 일반 코딩 세션에는 끼어들지 않습니다.

```sh
git clone --single-branch --depth 1 https://github.com/builder-seoro/Design_mode.git ~/.design-mode
mkdir -p ~/.agents/skills
ln -sfn ~/.design-mode/skills/* ~/.agents/skills/
```

<details>
<summary>직접 클론, AGENTS.md, npx skills CLI</summary>

**직접 클론 (모든 에이전트):**

```sh
git clone --single-branch --depth 1 https://github.com/builder-seoro/Design_mode.git ~/Design_mode
```

`SKILL.md`를 직접 읽지 않는 에이전트라면 [`AGENTS.md`](AGENTS.md)를 읽게 하세요. [`llms.txt`](llms.txt)에는 모든 스킬이 한 줄씩 정리되어 있습니다.

**[`skills`](https://github.com/vercel-labs/skills) CLI:**

```sh
npx skills add builder-seoro/Design_mode
```

`skills/` 아래 폴더를 Claude Code, Codex, Cursor, OpenCode 등에 복사합니다. 다만 `owner/`(기본 취향)와 `library/`(표준 컴포넌트 문서)는 빠지므로 01~12단계 전체 실행에는 플러그인이나 전체 클론을 권장합니다.

</details>

**필요한 것**

- Node.js 20 이상.
- 검사용 [Playwright](https://playwright.dev)와 Chromium: 무드보드 녹화·측정, 갤러리·보드 캡처, `layout-audit`, `scrolling`, `motion` 플릭 테스트, `verify`에 씁니다. 대상 프로젝트에서 `npm i -D playwright && npx playwright install chromium`으로 설치하거나 기존 경로를 `NODE_PATH`로 지정하세요. `/setup-design-mode`가 자동으로 확인해 줍니다.
- `ffmpeg`(선택): 레퍼런스 녹화를 프레임 시트로 바꿉니다(`moodboard/scripts/frames.mjs`).
- 이 팩 안에는 아무 패키지도 설치하지 않습니다. 실행 패키지는 프로젝트의 `.design/kit/`에 들어갑니다.

**업데이트:** `/plugin marketplace update design-mode`, 또는 클론 폴더에서 `git pull`.

**삭제:** `/plugin uninstall design-mode@design-mode`, 또는 클론 폴더를 지우세요.

## 스킬

`/design-mode` 하나로 12단계 전체를 순서대로 진행하거나, 필요한 스킬만 따로 부를 수 있습니다.

| 명령 | 이럴 때 |
|---|---|
| `/setup-design-mode` | 새 컴퓨터나 새 프로젝트에서 Node, Playwright, 언어·기본값을 한 번 점검할 때. |
| `/design-mode` | 12단계 웹사이트 디자인 프로젝트 전체를 시작하거나 이어 갈 때. |
| `/design-help` | 어떤 스킬을 써야 할지 물어보거나, 막힌 실행을 풀고 싶을 때. |
| `/detail-pass` | 페이지의 한 곳이 보기에, 또는 느낌이 이상할 때. 스크린샷이나 한마디를 보내세요. |
| `/part-variations` | 한 파트가 자리는 맞는데 모양이 아닐 때. 6~8가지 버전을 나란히 비교합니다. |
| `/moodboard` | 좋아하는 사이트가 있고, 그 패턴과 움직임을 숫자로 재고 싶을 때. |
| `/gallery` | 여러 시안을 넘겨 보며 좋은 부분에 핀을 꽂고 싶을 때. |

파이프라인: `design-mode`가 `soul`, `content-map`, `moodboard`, `diverge`, `gallery`, `converge`, `design-md`, `build`, `tuning-panel`, `machine-page`, `verify`를 차례로 실행합니다. 그 곁에 보조 스킬 16개(`setup-design-mode`, `design-help` 포함)와 짧은 원칙 6개가 있습니다.

<details>
<summary>전체 34개 스킬</summary>

| 스킬 | 이럴 때 |
|---|---|
| [setup-design-mode](skills/setup-design-mode/SKILL.md) | 처음 실행 전 Node 20+, Playwright, 언어·프로젝트 기본값을 점검할 때. |
| [design-mode](skills/design-mode/SKILL.md) | 12단계 디자인 실행 전체를 시작하거나 이어 갈 때. |
| [design-help](skills/design-help/SKILL.md) | 사용법 질문, 상황별 스킬 추천, 실행 문제 해결이 필요할 때. |
| [soul](skills/soul/SKILL.md) | 프로젝트에 대해 아는 것을 모두 한 파일에 모을 때. 이후의 모든 결정이 이 파일을 읽습니다. |
| [grill](skills/grill/SKILL.md) | 프로젝트에 짐작으로 남은 것이 없을 때까지 한 번에 한 질문씩 인터뷰할 때. |
| [logo](skills/logo/SKILL.md) | 로고가 있는지 확인하고 상표 검토 후 필요하면 함께 만들 때. |
| [content-map](skills/content-map/SKILL.md) | 사이트 형태, 무엇을 어떤 순서로 말할지, 절대 말하지 않을 것을 정할 때. |
| [moodboard](skills/moodboard/SKILL.md) | 레퍼런스의 패턴을 읽고 움직임을 숫자로 잴 때. |
| [diverge](skills/diverge/SKILL.md) | 같은 실제 내용으로 페이지의 완성된 버전을 여러 개 만들 때. |
| [gallery](skills/gallery/SKILL.md) | 시안을 넘겨 보며 좋은 부분에 핀을 꽂을 때. |
| [converge](skills/converge/SKILL.md) | 핀 중에서 기준을 고르고 나머지의 좋은 점을 접붙일 때. |
| [part-variations](skills/part-variations/SKILL.md) | 한 파트를 실제 구역 안에서 6~8가지 버전으로 비교할 때. |
| [design-md](skills/design-md/SKILL.md) | 방향이 승인된 뒤 `DESIGN.md`와 `.design/params.json`을 고정할 때. |
| [build](skills/build/SKILL.md) | 승인된 디자인을 실제 코드베이스에 스테이징과 배포용으로 만들 때. |
| [tuning-panel](skills/tuning-panel/SKILL.md) | 실시간 조절 장치로 디테일을 느낌대로 맞추고 `params.json`에 저장할 때. |
| [machine-page](skills/machine-page/SKILL.md) | AI 에이전트용 마크다운 판과 `llms.txt`, 복사 버튼을 붙일 때. |
| [verify](skills/verify/SKILL.md) | 완성된 배포 빌드를 실제 화면 크기에서 증거와 함께 검사할 때. |
| [detail-pass](skills/detail-pass/SKILL.md) | 짚은 한 곳을 재현하고 근본부터 모든 페이지에서 고칠 때. |
| [component-sources](skills/component-sources/SKILL.md) | 라이선스를 확인한 라이브러리에서 역할마다 기성 파트를 고를 때. |
| [motion](skills/motion/SKILL.md) | 사이트에 하나의 움직임 기준(속도, 곡선, 구역 전환, 나타나기)을 줄 때. |
| [scrolling](skills/scrolling/SKILL.md) | 사이트에 하나의 스크롤 기준과 `Scroll` / `PageScroll` 컴포넌트를 줄 때. |
| [scroll-scene](skills/scroll-scene/SKILL.md) | 스크롤 위치에 따라 결정론적으로 움직이는 구역을 만들 때. |
| [product-replica](skills/product-replica/SKILL.md) | 실제 고객 정보 없이 제품 화면을 움직이는 복제본으로 보여 줄 때. |
| [blog-post](skills/blog-post/SKILL.md) | 조사한 글을 전제·발행 승인 절차를 거쳐 쓸 때. |
| [layout-audit](skills/layout-audit/SKILL.md) | 깨진 줄, 넘침, 대비 부족, 겹침을 Playwright 스크립트로 찾을 때. |
| [ground-check](skills/ground-check/SKILL.md) | 만들기 전에 브랜치 차이, 배포 방식, 실제 운영 데이터를 확인할 때. |
| [page-sessions](skills/page-sessions/SKILL.md) | 큰 멀티페이지 사이트를 워크트리 기반 페이지별 병렬 세션으로 나눌 때. |
| [reposition](skills/reposition/SKILL.md) | 콘텐츠 승인 뒤 대상 고객이나 사업 모델이 바뀌었을 때 깔끔히 되돌릴 때. |
| [principle-build-disposable-tools](skills/principle-build-disposable-tools/SKILL.md) | 그렇지 않으면 하나씩 눈으로 골라야 할 때. |
| [principle-dump-dont-summarize](skills/principle-dump-dont-summarize/SKILL.md) | 자료를 모으거나 에이전트에게 넘길 때. |
| [principle-handmade-where-intent-matters](skills/principle-handmade-where-intent-matters/SKILL.md) | 누군가 모든 디테일을 의도했다는 것이 결과물 가치의 전부일 때. |
| [principle-one-source-of-parameters](skills/principle-one-source-of-parameters/SKILL.md) | 같은 시각 처리가 여러 곳에 나올 때. |
| [principle-real-content](skills/principle-real-content/SKILL.md) | 시안, 목업, 프로토타입을 만들 때. |
| [principle-taste-from-references](skills/principle-taste-from-references/SKILL.md) | 시각적 방향을 고르거나 설명할 때. |

</details>

초기 설정용 `/setup-design-mode`만 자연어 요청("디자인 모드 설정해줘")으로 자동 실행될 수 있습니다. 나머지 모든 스킬은 `disable-model-invocation: true`(Claude Code·Cursor·Antigravity)와 `agents/openai.yaml`(`allow_implicit_invocation: false`, Codex)을 모두 적용해 평소 작업에는 끼어들지 않고, `/design-mode`를 실행하거나 스킬 이름을 직접 불렀을 때만 따라옵니다.

## 자주 묻는 질문

<details>
<summary><b>사이트를 대신 만들어 주나요?</b></summary>

시안, 빌드, 검사는 만들어 줍니다. 결정 여섯 가지는 여러분이 합니다. 프로젝트에 대해 무엇이 사실인지, 사이트가 무엇을 말할지, 어떤 레퍼런스를 쓸지, 어디에 핀을 꽂을지, 합친 디자인을 승인할지, 디테일이 어떤 느낌이어야 할지입니다. 승인 없이는 어떤 승인 지점도 넘어가지 않습니다.

</details>

<details>
<summary><b>로고나 사진, 숫자를 지어내나요?</b></summary>

아니요. 여러분의 실제 글, 이름, 숫자만 씁니다. 로고, 사진, 인용, 수치가 없으면 표시된 빈자리를 남기고 선택지를 제안한 뒤 기다립니다. 로고가 없는 프로젝트라면 `logo` 스킬이 여러분과 함께 만듭니다.

</details>

<details>
<summary><b>어떤 에이전트에서 쓸 수 있나요?</b></summary>

Claude Code, Codex(`$design-mode`), Cursor, Antigravity가 오픈 Agent Skills 형식으로 스킬을 바로 불러옵니다. 그 외 에이전트는 [`AGENTS.md`](AGENTS.md)를 따라 진행합니다. 자동 검사 스크립트에는 Node 20 이상과 Playwright(Chromium)가 필요합니다.

</details>

<details>
<summary><b>한 번 실행하는 데 얼마나 걸리나요?</b></summary>

대부분 승인 지점에서 얼마나 빨리 답하느냐에 달려 있습니다. 모든 단계가 결과를 `.design/` 아래에 저장하므로, 중간에 멈췄다가 며칠 뒤 새 세션에서 이어서 할 수 있습니다.

</details>

<details>
<summary><b>스킬 하나만 쓸 수도 있나요?</b></summary>

네. 모든 스킬은 따로 동작합니다. 한 곳을 고칠 때는 `/detail-pass`, 한 파트를 여러 형태로 볼 때는 `/part-variations`, 레퍼런스를 잴 때는 `/moodboard`, 여러 버전 중에 핀을 꽂을 때는 `/gallery`, 뭘 써야 할지 모르겠을 때는 `/design-help`를 쓰세요.

</details>

## 저장소 구조

```
skills/
  design-mode/        오케스트레이터: SKILL.md, stages/01-soul.md … 12-verify.md, worker.md, references/
  setup-design-mode/  최초 환경·언어·설정 점검
  design-help/        상황별 스킬 안내 및 문제 해결
  <skill>/            스킬마다 폴더 하나: SKILL.md, agents/openai.yaml, 필요하면 scripts/·references/
owner/                범용 기본 취향(taste.md)과 프로젝트별 메모(projects/)
library/              표준 파트(Scroll, Section Pager, Reveal) 라이브 문서
maintainers/replay/   실제 기록으로 스킬을 회귀 시험하는 도구
docs/                 README 이미지와 Before 페이지
pipeline.json         12단계 단일 기준 목록
scripts/validate.mjs  구조 및 스킬 품질 검사기
AGENTS.md             SKILL.md를 직접 읽지 않는 에이전트용 시작 문서
```

01~12단계 전체를 실제 프로젝트에서 처음부터 끝까지 실행하고 실제 서비스 배포까지 검증했습니다. 각 스킬의 규칙과 `references/run-notes.md`는 모두 실제 실행에서 얻은 결과입니다.

## 기여하기

[CONTRIBUTING.md](CONTRIBUTING.md)를 보세요. 풀 리퀘스트 전에 아래를 실행하세요.

```sh
node scripts/validate.mjs
```

## 라이선스

[MIT](LICENSE).

## 출처

- 작업 방식: ["YC's Head of Design Shows You How To Design With AI"](https://youtu.be/VbqaL_eHhKY), Y Combinator([YC Library에도 있습니다](https://www.ycombinator.com/library/So-yc-s-head-of-design-shows-you-how-to-design-with-ai)). 비공식이며 관계가 없습니다.
- 구조는 [pstack](https://github.com/cursor/plugins/tree/main/pstack)을 본떴습니다. `grill`의 인터뷰는 [mattpocock/skills](https://github.com/mattpocock/skills)의 `grilling`을 바탕으로 했습니다. `logo`의 만들기 루프는 [kaankiziltug/logo-design-skill](https://github.com/kaankiziltug/logo-design-skill)을 따릅니다.
- 컴포넌트 출처는 각자의 라이선스에 따라 쓰며, 하나하나 읽고 날짜를 적어 [`skills/component-sources/references/sources.json`](skills/component-sources/references/sources.json)에 기록했습니다. shadcn/ui, Astryx, Magic UI, Motion Primitives, Cult UI, Eldora UI, Animata, Codrops 데모는 MIT입니다(Codrops는 저장소별, 코드만). React Bits와 Animate UI는 MIT + Commons Clause입니다. 사이트나 제품 안에서 쓰는 것은 되지만 파트만 따로 재배포하는 것은 안 되므로, 이 저장소에는 그 코드를 하나도 두지 않고 실행할 때 프로젝트로 받아옵니다. 유료 등급(Magic UI Pro, Motion+)과 라이선스를 읽을 수 없는 출처는 쓰지 않습니다.
