# 자격증 통합 기출 · 실습 모음 (`cbt-hub`)

제작 · **이동현** · `pasaeng1592@gmail.com`

각 자격증 페이지 상단의 **분야 이동 바**가 공통으로 참조하는 목록(`certs.json`) 및 통합 포털 페이지입니다.

첫 화면은 **국가기술자격 필기 · 국가기술자격 실기 · 기타 · AI** 탭과, 지금 고치는 일을 보여 주는 **현재 개선 작업** 탭으로 나뉩니다.

## 국가기술자격 필기 (한국산업인력공단)
- **기계**: https://pasaeng1592-lang.github.io/mechanical-engineer-quiz/
- **전기**: https://pasaeng1592-lang.github.io/electric-cbt/ (149회차 · 12,700문항)
- **가스**: https://pasaeng1592-lang.github.io/gas-cbt/
- **위험물산업기사**: https://pasaeng1592-lang.github.io/hazmat-cbt/ (45회차 · 2,698문항)
- **용접 (용접기사 · 피복아크용접기능사 · CO2용접기능사)**: https://pasaeng1592-lang.github.io/welding-cbt/ (80회차 · 기출 5,677문항 + 2027년 시험 대비 연습 80문항)
- **산업안전기사**: https://pasaeng1592-lang.github.io/safety-cbt/ (49회차 · 5,805문항)
- **에너지관리 (에너지관리기사 · 산업기사 · 기능사)**: https://pasaeng1592-lang.github.io/cbt-hub/energy-cbt/ (기사·산업기사 2017~2026년 10개년, 기능사 2011~2016년 6회분 기출 재구성 · 1,960문항)
- **지게차운전기능사**: https://pasaeng1592-lang.github.io/cbt-hub/forklift-cbt/ (2006~2011년 기출 재구성 24회분 · 종합 연습 포함 1,500문항)

## 국가기술자격 실기 (한국산업인력공단)
- **전기기능사 실기**: https://pasaeng1592-lang.github.io/panel-sim/ (제어판 배선 실습 · 공개문제 1~18번)

## 기타 · AI (비 산업인력공단)
- **AICE Associate (KT AI 활용능력)**: https://pasaeng1592-lang.github.io/aice-associate/

## 새 자격증 추가 방법
새로운 자격증 저장소나 이 저장소의 하위 폴더에 페이지를 만든 뒤 `certs.json`의 `certs` 배열에 `"group": "hrdk"` 또는 `"group": "etc"`를 지정해 항목 하나만 추가하면, 첫 화면과 기존 모든 문제집의 상단 이동 바에 새 자격증이 자동으로 표시됩니다. 실기는 `"group": "hrdk"`에 `"tab": "practical"`도 같이 적으면 첫 화면과 이동 바 모두에서 실기 칸에 들어갑니다(적지 않으면 `hrdk`는 필기, `etc`는 기타 · AI).

## 에너지관리·지게차 문제 추가 방법
문제는 `energy-cbt/rounds/`와 `forklift-cbt/rounds/`에 회분마다 텍스트 파일 하나로 들어 있습니다. 파일을 더하고 `list.txt`에 이름을 한 줄 적으면 화면에 바로 나옵니다. 형식, 규칙, 남은 회분은 [QUESTION_GUIDE.md](QUESTION_GUIDE.md)에 있고, `python3 check_rounds.py`로 검사합니다.

## 시험 일정 (`schedule.json`)
첫 화면의 **2027년 시험 일정** 단추를 누르면 나오는 표입니다. 날짜는 `schedule.json` 한 곳에만 적습니다. 지난 일정과 남은 날(D-8)은 화면이 한국 시각으로 알아서 셉니다.
- `year`는 연도, `checked`는 자료를 확인한 날입니다. `groups`의 항목 하나가 등급 단추 하나입니다.
- `blocks`의 `rows`는 `[이름, 접수, 시험, 발표]` 순서이고 날짜는 `"01-05~01-08"`처럼 적습니다. 떨어진 날은 쉼표로 잇습니다(`"04-09,04-16"`).
- `hours`는 접수를 여는 시각과 닫는 시각, `card: true`는 단추에 가까운 접수를 보여 줄 등급, `fold`는 접었을 때 보여 줄 회차 수입니다.
- 자료: 한국산업인력공단 공고 제2026-195호(정기검정)와 제2026-229호(상시검정), AICE 공지. 공고가 바뀌거나 다음 해 일정이 나오면 이 파일만 고치면 됩니다.

## 현재 개선 작업 탭 (`progress.json`)
누가 무엇을 하고 있는지 보여 주는 탭입니다. 일을 맡거나 끝내면 `progress.json`의 `works`만 고치면 됩니다.
- `state`는 `doing`(지금 하는 일), `wait`(다음에 할 일), `done`(최근에 끝난 일)입니다. `who`는 담당, `job`은 하는 일, `about`은 한 줄 설명입니다.
- `steps`는 카드의 **작업 내용**입니다. `["done", "끝낸 일"]`, `["doing", "하는 일"]`, `["todo", "남은 일"]`을 순서대로 적고, 단계가 바뀌면 앞의 말만 바꿉니다.
- 문항 수와 '최근에 올린 것'은 손으로 고치지 않습니다. 탭을 열 때 화면이 깃허브에서 커밋과 해설 파일을 읽어 직접 셉니다. `bars`의 `files`는 셀 파일, `each`는 문항 하나마다 한 번 나오는 글, `base`는 예전 방식으로 쓴 해설 수입니다. `files`가 없는 막대는 적어 둔 `n`을 그대로 보여 줍니다. `except`를 적으면 `each`만 있고 `except`가 없는 문항을 아직 안 된 것으로 셉니다(비교 학습 표 채우기).
- 깃허브에서 세는 막대가 모두 차면 카드가 저절로 '최근에 끝난 일'로 옮겨집니다. `wait`인 일은 `after`에 적은 일이 끝나거나 막대가 차기 시작하면 '지금 하고 있는 일'로 옮겨집니다.
- `rounds`는 `[회차 이름, 문항 수, 회차 번호]`입니다. 끝낸 회차 · 하고 있는 회차 · 남은 회차를 보여 줄 때 씁니다. 회차 번호는 해설 파일 이름이거나, `byRound: true`이면 문항 번호 앞의 날짜입니다. 회차 번호가 없으면 적힌 순서대로 끝냈다고 봅니다.
- '최근에 올린 것'은 커밋 작성자가 `Claude`인지로 나눕니다. `who`가 `Claude`인 카드에는 Claude의 커밋만, 다른 카드에는 나머지 커밋만 나옵니다.
- `tally`는 미리 세어 둔 값(파일 내용의 sha → 문항 수)이라 그대로 두어도 됩니다. 목록에 없는 파일은 화면이 새로 세어 브라우저에 기억합니다. 3MB가 넘는 파일이 바뀌면 이 값을 새로 적어야 합니다.
- 이 탭은 `certs.json`의 `tabs`에 넣지 않습니다. 그 목록은 문제집 이동 바도 함께 읽습니다.

## 첫 화면 꾸미기 (`index.html`, `screen/`)
- 머리말의 **화면** 단추에서 기본 화면(라이트·다크)과 금문교·서울(움직임 모드·정지 모드)을 고릅니다. 고른 값은 브라우저에 저장됩니다. 고른 적이 없으면 라이트 금문교(움직임 모드)로 시작합니다.
- 움직임 모드는 금문교 → 한강 일출 → 여의도 → 다시 금문교 순서입니다. 세 영상(소리 없음)을 앞으로만 재생하고, 끝나 갈 때 다음 장면을 1.2초 동안 겹쳐 넘깁니다. 다음 영상은 앞 장면이 시작된 뒤에 불러오고, 못 불러온 장면은 건너뜁니다.
- 처음에는 사진 `bridge.jpg`가 먼저 보이고, 금문교 영상의 같은 장면(3.6초)에서 이어집니다. 정지 모드는 이 사진만 씁니다. 사진이나 금문교 영상을 바꾸면 `index.html`의 `PHOTO_AT`도 맞춥니다.
- 영상은 `screen/scene-*.mp4`(1920×1080, 창 너비 1080px 이상)와 `screen/scene-*-small.mp4`(1280×720, 그보다 좁은 화면)입니다. 넓은 화면에서는 목록이 왼쪽 절반쯤을 덮으므로 볼거리(해·탑·빌딩)가 오른쪽에 있는 영상을 씁니다. 넓은 화면용 한강 일출은 원본의 왼쪽 76%, 여의도는 왼쪽 88%만 잘라 해와 빌딩을 오른쪽에 맞췄습니다. 다크에서는 CSS로 빛을 곱해 더 짙게 보입니다.
- 출처(셋 다 CC0는 아니지만 무료로 쓰고 고칠 수 있으며 출처 표시는 의무가 아님. 영상만 따로 다시 배포하거나 파는 것은 안 됨)
  - 금문교: KEHN HERMANO, [Sunrise at Golden Gate Bridge](https://www.pexels.com/video/sunrise-at-golden-gate-bridge-6657004/) · [Pexels 라이선스](https://www.pexels.com/license/)
  - 한강 일출: YounStudios, [Pixabay 335406](https://pixabay.com/videos/seoul-south-korea-han-river-yeouido-335406/) · [Pixabay 콘텐츠 라이선스](https://pixabay.com/service/license-summary/). 강가에 찍힌 초록 점(렌즈 반사)은 지웠습니다. 원본 제목은 노을(sunset)이지만, 한강에서 동쪽의 남산을 보는 방향이라 해 뜨는 장면입니다.
  - 여의도: YounStudios, [Pixabay 380254](https://pixabay.com/videos/seoul-south-korea-yeouido-380254/) · [Pixabay 콘텐츠 라이선스](https://pixabay.com/service/license-summary/)
- `screen/lp.js`는 숨은 기능입니다. 설명은 파일 맨 위 주석에 있습니다.
