# HYEIN CHOI 포트폴리오 · GitHub Pages 배포 안내서

하트 자물쇠와 4개의 3D 열쇠로 이루어진 인터랙티브 포트폴리오 웹사이트입니다.
**빌드 과정이 필요 없는 정적 사이트**라서, 이 폴더 안의 파일을 GitHub에 그대로 올리기만 하면 됩니다.

---

## 1. 폴더 구성

```
heart-lock-portfolio/
├─ index.html          ← 웹사이트 시작 파일 (이 파일이 맨 위에 있어야 해요)
├─ styles.css          ← 전체 디자인 스타일
├─ .nojekyll           ← GitHub Pages가 파일을 그대로 쓰도록 하는 빈 파일 (지우지 마세요)
├─ README.md           ← 지금 보고 있는 안내서
├─ src/                ← 웹사이트 동작 코드
│   ├─ content.js      ← ★ 이름, 소개, 작품 이미지 등 내용을 바꾸는 파일
│   ├─ scene.js        ← 3D 하트·열쇠·잠금 해제 애니메이션
│   ├─ app.js          ← 화면 구성 (메뉴, 포트폴리오 페이지, About Me)
│   ├─ curtains.js     ← 레이스 커튼 인터랙션
│   ├─ cursor.js       ← 요정 커서
│   ├─ snow.js         ← 눈 내리는 효과
│   ├─ title-sparkle.js← Portfolio 글자 반짝임
│   └─ heart.js, heart25.js, ornaments.js ← 하트 모양·장식 그리기
├─ assets/             ← 이미지 (Portfolio 타이틀, 파비콘 등)
└─ vendor/             ← 외부 라이브러리와 폰트 (인터넷 CDN 없이도 작동하도록 포함)
    ├─ three/          ← Three.js 0.170 (3D)
    ├─ react/          ← React 18.3.1, htm
    ├─ fonts/          ← Bodoni Moda, Jacquard 24 폰트
    └─ licenses/       ← 라이브러리·폰트 라이선스 문서
```

> 3D 하트와 열쇠는 이미지가 아니라 코드로 만들어져 있어서, 별도의 3D 모델 파일(.glb)은 없습니다.

---

## 2. GitHub에 올리기 (웹 브라우저만으로 가능)

### ① 저장소 만들기
1. [github.com](https://github.com)에 로그인합니다.
2. 오른쪽 위 **＋** → **New repository**를 누릅니다.
3. **Repository name**에 원하는 이름을 적습니다. 예: `portfolio`
4. **Public**을 선택합니다. (무료 계정은 Public 저장소만 Pages를 쓸 수 있어요.)
5. **Create repository**를 누릅니다.

### ② 파일 올리기
1. 새 저장소 화면에서 **uploading an existing file** 링크(또는 **Add file → Upload files**)를 누릅니다.
2. ZIP을 푼 `heart-lock-portfolio` 폴더를 열고, **폴더 안의 내용 전체**를 선택해서 업로드 창으로 끌어다 놓습니다.
   - ⚠️ `heart-lock-portfolio` 폴더 자체가 아니라, 그 **안의 파일과 폴더들**을 올려야 해요.
     업로드 후 저장소 첫 화면에 `index.html`이 바로 보이면 정상입니다.
   - `.nojekyll`처럼 점(.)으로 시작하는 파일은 컴퓨터에서 숨김 파일이라 안 보일 수 있어요.
     - Mac: Finder에서 `Command + Shift + .` 를 누르면 보입니다.
     - Windows: 파일 탐색기 → 보기 → **숨긴 항목** 체크.
     - 혹시 빠져도 사이트는 대부분 정상 작동하지만, 함께 올리는 것을 권장해요.
3. 아래쪽 **Commit changes**를 누릅니다.

### ③ GitHub Pages 켜기
1. 저장소 위쪽 메뉴의 **Settings**를 누릅니다.
2. 왼쪽 메뉴에서 **Pages**를 누릅니다.
3. **Build and deployment → Source**를 **Deploy from a branch**로 둡니다.
4. **Branch**를 `main`, 폴더를 `/ (root)`로 선택하고 **Save**를 누릅니다.
5. 1~3분 정도 기다린 뒤 새로고침하면 위쪽에 주소가 나타납니다.

```
https://<내 GitHub 아이디>.github.io/<저장소 이름>/
예) https://hyeinchoi.github.io/portfolio/
```

> 저장소 이름을 `<내 아이디>.github.io` 로 만들면 주소가 `https://<내 아이디>.github.io/` 가 됩니다.
> 모든 파일 경로가 상대 경로로 되어 있어서 **두 방식 모두 그대로 작동**해요.

---

## 3. 내용 바꾸기 (`src/content.js`)

GitHub 저장소에서 `src/content.js`를 열고 오른쪽 위 연필(✏️) 아이콘을 누르면 바로 수정할 수 있어요.
수정 후 **Commit changes**를 누르면 1~2분 뒤 사이트에 반영됩니다.

| 바꾸고 싶은 것 | 위치 |
|---|---|
| 이름, 직함, 이메일, 인스타그램 | 맨 위 `SITE` |
| 각 카테고리 소개 문장, 프로젝트 제목·연도·역할·설명 | `KEYS` 안의 `statement`, `projects` |
| About Me 자기소개, 서명, 학력, 경력, 연락처, 관심사 | 아래쪽 `ABOUT` |

### 작품 이미지 넣기
1. 저장소의 `assets` 폴더에 이미지를 업로드합니다. (예: `assets/brand-01.jpg`)
   - 파일 이름은 **영문·숫자·하이픈**만 쓰는 것을 권장해요. (한글, 띄어쓰기 X)
   - 이미지 형식: JPG, PNG, WebP / 가로 1600px 이하로 줄이면 로딩이 빨라요.
2. `content.js`에서 해당 칸의 `src: null` 을 `src: 'assets/brand-01.jpg'` 로 바꿉니다.
3. 프로필 사진은 `ABOUT`의 `photo: null` 을 `photo: 'assets/profile.jpg'` 로 바꿉니다.

> 경로 맨 앞에 `/`를 붙이지 마세요. (`'/assets/...'` ✗ → `'assets/...'` ✓)
> 앞에 `/`가 붙으면 GitHub Pages 하위 경로에서 이미지를 찾지 못해요.

---

## 4. 내 컴퓨터에서 미리 보기 (선택)

`index.html`을 더블클릭해서 열면 보안 규칙 때문에 **화면이 비어 보입니다.** 간단한 로컬 서버로 열어 주세요.

- **VS Code 사용 시**: 확장 프로그램 **Live Server** 설치 → `index.html` 우클릭 → **Open with Live Server**
- **Python이 있을 때**: 폴더 안에서 터미널을 열고
  ```
  python3 -m http.server 8000
  ```
  실행 후 브라우저에서 `http://localhost:8000` 접속

---

## 5. 문제가 생겼을 때

| 증상 | 확인할 것 |
|---|---|
| 404 페이지가 뜸 | 저장소 첫 화면에 `index.html`이 있는지 (폴더째 올리면 안 돼요) / Pages 설정의 Branch가 `main`, `/ (root)`인지 |
| 화면이 하얗거나 비어 있음 | `src`, `vendor` 폴더가 모두 올라갔는지 / 1~3분 뒤 새로고침 |
| 이미지가 안 보임 | `content.js`의 경로와 실제 파일 이름이 대소문자까지 똑같은지 (`Brand-01.JPG` ≠ `brand-01.jpg`) |
| 수정했는데 그대로임 | 브라우저 강력 새로고침: Windows `Ctrl + Shift + R`, Mac `Command + Shift + R` |
| 3D가 안 보이고 열쇠 이름만 나옴 | 그 브라우저가 WebGL(3D)을 지원하지 않는 경우예요. 이름을 누르면 페이지는 열립니다. |

---

## 6. 점검 결과

- **빌드:** 필요 없음. React와 Three.js를 빌드 도구 없이 바로 쓰는 구조라, 올린 파일 그대로가 배포 파일입니다.
- **경로:** 모든 파일·이미지·폰트·라이브러리가 상대 경로로 연결되어 있어 `https://아이디.github.io/저장소이름/` 같은 하위 경로에서도 작동합니다. 하위 경로 환경에서 직접 실행해 확인했어요.
- **외부 연결:** 라이브러리와 폰트를 `vendor` 폴더에 포함해서, 외부 CDN이나 Google Fonts 없이 작동합니다.
- **민감 정보:** API 키, 토큰, 비밀번호, 인증 정보는 포함되어 있지 않습니다.
  - `content.js`의 이메일(`hello@yourname.com`), 전화번호(`+82 10-0000-0000`), 인스타그램(`@yourname`)은 **예시 값**이에요.
    실제 정보로 바꾸면 웹에 공개되니, 공개해도 괜찮은 정보만 적어 주세요.
- **사용하지 않는 기능:** `assets/heart-frame.png`와 `src/heart25.js`는 하트를 이미지 방식으로 바꿀 때만 쓰여요.
  지금은 `content.js`의 `heartImage: null` 이라 3D 하트가 표시됩니다.

## 7. 라이선스

- Three.js, React: MIT License · htm: Apache License 2.0
- 폰트 Bodoni Moda, Jacquard 24: SIL Open Font License 1.1
- 각 원문은 `vendor/licenses` 폴더에 있어요.
