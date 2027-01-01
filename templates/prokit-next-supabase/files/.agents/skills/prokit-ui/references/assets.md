# 서체, 이미지, 아이콘, 모션

만들기 전에 정해 브리프에 적는다. 기본 서체, 가는 제목, CSS 도형으로 흉내 낸 그림이 화면을 가장 싸 보이게 한다.

## 서체
- 역할마다 하나씩 3개 이하로 둔다: 본문(한글 고딕), 제목(표시 서체), 필요하면 숫자·코드. 카탈로그 `DESIGN.md`의 서체가 전용 서체면 아래 공개 서체에서 인상이 가까운 것을 고른다. 라틴 전용 서체는 주 UI 스킬의 서체 선택(impeccable의 서체 규칙, hallmark 테마의 서체)을 따른다.
- 한글 서체 후보. 모두 상업 사용과 웹 임베딩이 되는 OFL이다.

  | 받는 곳 | 서체 |
  |---|---|
  | GitHub `orioncactus/pretendard` | Pretendard. 중립 고딕, 가변 45~930. 본문 기본. 전체 가변 판 2MB(`packages/pretendard/dist/web/variable/woff2/PretendardVariable.woff2`), 한국어 subset 정적 판은 굵기당 약 270KB(`packages/pretendard/dist/web/static/woff2-subset/Pretendard-<굵기>.subset.woff2`, 한글 2,780자). 문구가 정해진 랜딩은 쓰는 굵기의 subset 판, 사용자 입력을 보여 주는 화면은 전체 가변 판. `PretendardStd`는 한글이 없는 라틴 전용 판이라 한국어 화면에 쓰지 않는다 |
  | GitHub `sun-typeface/SUIT` | SUIT. 기하학적 고딕, 가변 (릴리스 `SUIT-Variable-woff2.zip`) |
  | GitHub `wanteddev/wanted-sans` | Wanted Sans. 폭이 넓고 굵은 제목에 강한 고딕 (`packages/wanted-sans/fonts/webfonts/variable/complete/woff2/WantedSansVariable.woff2`) |
  | Google Fonts | 명조: Hahmlet(가변 100~900), Noto Serif KR, Gowun Batang, Nanum Myeongjo, Song Myung. 굵은 제목: Black Han Sans, Do Hyeon, Gasoek One, Bagel Fat One. 둥근·손글씨: Jua, Dongle, Gaegu, Nanum Pen Script. 고딕: IBM Plex Sans KR, Gothic A1, Asta Sans |

- **받기**: Google Fonts에 있는 서체는 `next/font/google`로 부른다. 빌드할 때 파일을 받아 자체 호스팅하고, 한글 서체도 `subsets: ["latin"]`이면 나머지 글자는 unicode-range 조각으로 필요할 때 받는다. 그 밖의 서체는 woff2(가변 우선)를 `apps/web/src/fonts/`에 받아 라이선스 파일(`OFL.txt`)과 함께 두고 `next/font/local`로 부른다. CDN `<link>`나 CSS `@import`로 부르지 않는다. Pretendard와 SUIT는 OFL에 Reserved Font Name이 있어 글자를 줄이거나 고친 파일에 원래 이름을 쓸 수 없다. 배포처가 낸 파일을 그대로 쓴다.
- **Persuade 첫 화면의 제목**은 화면에서 가장 큰 요소다. 데스크톱 72\~160px, 모바일 40\~64px를 `clamp()`로 잇는다. 한글 제목은 자간 -0.02\~-0.05em, 행간 1.05\~1.2, `word-break: keep-all`, `text-wrap: balance`로 둔다. 굵기 300 이하의 한글 고딕은 제목에 쓰지 않는다. Operate 화면은 본문 14\~16px에 숫자는 `tabular-nums`다.

## 이미지
- 이미지를 그릴 수 있으면 첫 화면은 시안부터 그린다. 시안을 방향 질문에 함께 내어 확인받고, 시안을 재어 만들며, 사진·일러스트·제품 영역은 따로 그린 이미지로 채운다. 그리는 길과 키는 `SKILL.md` "도구"다.
- 화면에 쓰는 이미지는 `apps/web/public/images/<화면>/`에 webp(`cwebp -q 82` 또는 macOS `sips`)로 두고 `next/image`로 부른다. `width`와 `height`(또는 `fill`과 `sizes`), `alt`를 주고 첫 화면 대표 이미지에는 `priority`를 준다.
- 실존 인물, 브랜드 로고, 읽히는 글자는 이미지에 넣지 않는다. 글자는 HTML로 올린다.
- 사람이 나오는 사진은 팔다리가 붙거나 늘어나고, 옷끈이 엉키기 쉽다. 프롬프트에 자세를 구체적으로 적는다(어느 다리가 바닥을 딛고 어느 손이 어디를 잡는지). "앉아서 하는 풋워크"처럼 서로 맞지 않는 자세는 쓰지 않는다. 해부학 조건(팔 둘·다리 둘, 손가락 다섯, 자연스러운 관절과 비율, 장비나 다른 사람과 섞이지 않음)과 단순한 옷을 함께 적는다. 후보를 2장 이상 만들고, 사람 부분을 원본 크기로 잘라 확인한 뒤 고른다. 다리를 모아 옆에서 찍어 다리가 하나로 보이는 구도도 다시 만든다.

## 아이콘
`packages/ui/components.json`의 `iconLibrary` 한 벌에서 고르고, 한 화면에서 선 굵기와 크기를 맞춘다. 아이콘만 있는 버튼에는 `aria-label`을 준다.

## 모션
- Persuade 화면: 첫 화면 등장(1초 안), 스크롤에 따른 섹션 등장, 제품이 하는 일을 보여 주는 연출 하나(파형, 숫자, 전후 비교)를 만든다. Operate 화면: 상태 변화와 피드백에만 150\~250ms로 쓴다.
- 페이지가 여럿이면 탭·필터 전환, 모달·드로어 열림, 완료 상태, 페이지 사이 전환도 계획한다. 페이지 전환은 React `<ViewTransition>`으로 만든다(`motion` 묶음).
- CSS(`@keyframes`, `animation-timeline: view()`)와 IntersectionObserver를 먼저 쓰고, 애니메이션 라이브러리는 CSS로 안 되는 연출에만 더한다. `transform`과 `opacity`만 움직인다.
- 스크롤 타임라인(`animation-timeline: view()`, `scroll()`)은 요소마다 합성 레이어를 하나씩 만든다. 첫 화면 연출처럼 몇 개에만 쓰고 `@media (hover: hover) and (pointer: fine)` 안에 둔다(휴대폰은 처음부터 최종 상태). 섹션마다 들어오는 등장처럼 많은 요소에는 IntersectionObserver로 화면에 들어올 때 한 번만 도는 시간 모션을 쓴다. Safari는 26.4 전 판에서 스크롤 타임라인을 메인 스레드에서 계산해 긴 쪽이 끊긴다.
- 타이핑 효과, 자동 넘김, 반복 애니메이션은 IntersectionObserver로 화면 밖에서 멈춘다.
- 긴 쪽은 `check`가 390px, CPU 여섯 배 느린 조건에서 스크롤해 끊긴 프레임과 스크롤에 묶인 움직임 수를 알린다. 고치기 전보다 늘었으면 까닭을 찾는다.
- `prefers-reduced-motion: reduce`에서는 움직임을 끄고 최종 상태를 보여 준다.
