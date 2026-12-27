# 자격증 통합 기출 · 실습 모음 (`cbt-hub`)

제작 · **이동현** · `pasaeng1592@gmail.com`

각 자격증 페이지 상단의 **분야 이동 바**가 공통으로 참조하는 목록(`certs.json`) 및 통합 포털 페이지입니다.

## 국가기술자격 (한국산업인력공단)
- **기계**: https://pasaeng1592-lang.github.io/mechanical-engineer-quiz/
- **전기**: https://pasaeng1592-lang.github.io/electric-cbt/ (149회차 · 12,700문항)
- **가스**: https://pasaeng1592-lang.github.io/gas-cbt/
- **위험물산업기사**: https://pasaeng1592-lang.github.io/hazmat-cbt/ (45회차 · 2,698문항)
- **용접 (용접기사 · 피복아크용접기능사 · CO2용접기능사)**: https://pasaeng1592-lang.github.io/welding-cbt/ (80회차 · 5,677문항)
- **산업안전기사**: https://pasaeng1592-lang.github.io/safety-cbt/ (49회차 · 5,805문항)
- **에너지관리 (에너지관리기사 · 산업기사 · 기능사)**: https://pasaeng1592-lang.github.io/cbt-hub/energy-cbt/ (기사·산업기사 2017~2026년 10개년, 기능사 2011~2016년 6회분 기출 재구성 · 1,960문항)
- **지게차운전기능사**: https://pasaeng1592-lang.github.io/cbt-hub/forklift-cbt/ (2006~2011년 기출 재구성 24회분 · 종합 연습 포함 1,500문항)

## 기타 · AI 자격증 (비 산업인력공단)
- **AICE Associate (KT AI 활용능력)**: https://pasaeng1592-lang.github.io/aice-associate/

## 새 자격증 추가 방법
새로운 자격증 저장소나 이 저장소의 하위 폴더에 페이지를 만든 뒤 `certs.json`의 `certs` 배열에 `"group": "hrdk"` 또는 `"group": "etc"`를 지정해 항목 하나만 추가하면, 기존 모든 사이트의 상단 이동 바에 새 자격증 버튼이 자동으로 표시됩니다.

## 에너지관리·지게차 문제 추가 방법
문제는 `energy-cbt/rounds/`와 `forklift-cbt/rounds/`에 회분마다 텍스트 파일 하나로 들어 있습니다. 파일을 더하고 `list.txt`에 이름을 한 줄 적으면 화면에 바로 나옵니다. 형식, 규칙, 남은 회분은 [QUESTION_GUIDE.md](QUESTION_GUIDE.md)에 있고, `python3 check_rounds.py`로 검사합니다.

## 첫 화면 꾸미기 (`index.html`, `screen/`)
- 머리말의 **화면** 단추에서 기본 화면(라이트·다크)과 금문교(움직임 모드·정지 모드)를 고릅니다. 고른 값은 브라우저에 저장됩니다.
- 금문교 사진과 영상은 Liemedia의 [Golden Gate Bridge in coastal fog](https://pixabay.com/videos/golden-gate-bridge-san-francisco-17962/)입니다. 2018년 8월 28일에 올라온 자료로, Pixabay 약관에 따라 2019년 1월 9일 전에 올라온 자료는 CC0입니다. 앞 12초에서 흔들림을 없애고 끝과 처음을 겹쳐 10.6초 반복 영상(소리 없음)으로 줄였습니다.
- `screen/lp.js`는 숨은 기능입니다. 설명은 파일 맨 위 주석에 있습니다.
