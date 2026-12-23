# RED NOTE · 샤오홍슈 마케팅 홈페이지

중국 고객 대상 샤오홍슈(小红书) 인플루언서 마케팅 랜딩 페이지입니다. 크리에이터 이미지가 흐르는 배경과 CSS 모션으로 구성했고, 속도를 위해 영상과 애니메이션 라이브러리를 쓰지 않습니다.

## 페이지
- `index.html`: 메인 (브랜드·매장 대상 샤오홍슈 마케팅)
- `stay.html`: 호텔·모텔·호스텔 사장님 대상 페이지 (중국인 숙박 수요, 4대 상권, 대실 vs 숙박). 메인 메뉴의 ‘숙박업’에서 연결
- `beauty.html`: 미용실·네일·패디큐어·1인 세신샵 사장님 대상 페이지 (K-뷰티 체험, 업종별 공략, 단골 vs 여행객). 메인 메뉴의 ‘이미용’에서 연결

## 기술 스택
- **Vite 7**: 정적 빌드, `base: './'`라서 어느 저장소 이름으로 배포해도 동작
- 모션: 순수 CSS 애니메이션/트랜지션 + IntersectionObserver (외부 라이브러리 없음, JS 약 16KB)
- 의존성 없음 (빌드 도구 Vite만 사용)

## 로컬 실행
```bash
npm install
npm run dev      # 개발 서버
npm run build    # dist/ 생성
npm run preview  # 빌드 결과 확인
```

## GitHub Pages 배포
1. GitHub에 저장소를 만들고 push 합니다 (`main` 또는 `master` 브랜치).
2. 저장소 **Settings → Pages → Build and deployment → Source**를 **GitHub Actions**로 바꿉니다.
3. push 하면 `.github/workflows/deploy.yml`이 빌드해서 `https://<계정>.github.io/<저장소>/`에 배포합니다.

## 수정 포인트
- 문의 링크: `src/data.js`의 `CONTACT_URL` (카카오 채널, 구글폼, mailto 등)
- 패키지, FAQ, 서비스, 사례 문구: `src/data.js`
- 숙박업·이미용 페이지 문구: `stay.html`, `beauty.html`에 직접 작성 (스타일은 `src/stay.css`, 공통 스크립트는 `src/common.js`)
- 새 페이지를 추가하면 `vite.config.js`의 `rollupOptions.input`에도 등록
- 이미지: `public/img/` (hero-*.webp 1600px + hero-*-sm.webp 800px, v-*.webp 480×854). 같은 파일명으로 교체하면 됩니다.
  - 권장 변환: `ffmpeg -i in.jpg -vf scale=1600:-2 -c:v libwebp -quality 70 hero-1.webp`

## 폰트
`public/fonts/pretendard-subset.woff2`는 이 페이지에 쓰인 글자만 담은 Pretendard 서브셋(약 120KB, 단일 파일)입니다.
문구를 바꿔 새 한글 글자가 생기면 다시 만들어 주세요 (안 만들면 그 글자만 시스템 폰트로 보입니다).
```bash
pip install fonttools brotli
python scripts/subset-font.py
```

## 성능 설계
- 영상 없음: WebP 이미지(첫 화면 배경 39KB), 화면 밖 이미지는 `loading="lazy"`
- 첫 화면은 정적 HTML + CSS 애니메이션이라 JS 없이 즉시 표시. 배경 이미지 교체·하트도 CSS만 사용
- 화면 밖 섹션은 `content-visibility: auto`로 가까워질 때까지 레이아웃 생략
- JS는 아래 섹션 생성과 `.in` 클래스 부착만 담당하고, 스크롤 처리는 rAF 한 번으로 묶음
- 폰트는 페이지 글자만 담은 단일 서브셋 파일을 같은 서버에서 제공

## 이미지 출처
배경 이미지는 [Pexels](https://www.pexels.com) 무료 영상에서 추출한 정지 화면입니다 (Pexels License, 상업적 이용 가능, 출처 표기 불필요). 사용한 원본 ID:
7677005, 7677009, 7677010, 7677016, 9384669, 7677015, 9384674, 7677013, 9384671, 7677021, 7677006, 9384677, 7677019, 9384673.
스톡 소스라 출연자가 실제 중국인 샤오홍슈 크리에이터라는 보장은 없습니다. 실제 소속 인플루언서 사진이 있으면 교체하는 것을 권장합니다.
