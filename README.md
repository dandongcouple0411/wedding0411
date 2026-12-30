# 구동영 ♥ 김단비 모바일 청첩장

서버 없이 동작하는 정적 페이지입니다. `index.html` 하나에 디자인과 기능이 모두 들어 있습니다.

```
청첩장/
├─ index.html        ← 청첩장 본체 (상단 CONFIG에서 내용 수정)
├─ images/           ← 웹용으로 줄인 사진
│   ├─ cover.jpg         대표 사진 (세로 3:4 권장)
│   ├─ og-image.jpg      카카오톡 미리보기 썸네일 (정사각형 800×800 권장)
│   ├─ gallery-01~34.jpg 갤러리 (눌렀을 때 크게 보이는 사진)
│   └─ thumbs/           갤러리 목록용 정사각형 사진 (파일명은 gallery와 같게)
├─ 원본사진/         ← 원본 보관용. 용량이 커서 GitHub에는 올리지 않음 (.gitignore)
├─ music/            ← bgm.mp3 를 넣으면 배경 음악 버튼이 나타남
├─ apps-script.gs    ← RSVP·방명록 저장용 (Google 스프레드시트)
└─ README.md
```

## 1. 내용 채우기 — `index.html` 상단 `CONFIG`

| 항목 | 할 일 |
|---|---|
| `venue.address`, `venue.tel` | 도로명 주소와 예식장 전화번호 |
| `venue.lat`, `venue.lng` | 지도 좌표. 카카오맵에서 장소를 찾아 실제 값으로 교체 (현재는 임시값) |
| `groom/bride ... phone` | 신랑·신부·혼주 연락처 (빈 문자열이면 그 사람은 연락처 목록에서 숨김) |
| `transport` | 지하철·버스·주차·셔틀 안내 |
| `accounts` | 계좌 정보 (사람 수만큼 줄 추가·삭제) |
| `greeting` | 인사말 (초안이 들어 있음) |
| `SITE_URL` | 배포 주소 |
| `--point` (CSS 맨 위) | 포인트 컬러. 지금은 세이지 그린 `#7d8a72` |

**`<head>`의 `og:image`, `og:url`도 꼭 실제 배포 주소로 바꿔 주세요.** 카카오톡 미리보기는 JS를 실행하지 않고 이 태그만 읽습니다.

## 2. 사진 교체

`CONFIG.images.gallery` 배열에 적힌 순서대로 표시됩니다. 순서만 바꿀 때는 배열의 파일명 순서를 바꾸세요.
사진을 교체할 때는 `images/`와 `images/thumbs/`(정사각형 480px)에 같은 이름으로 넣습니다. `thumbs`에 파일이 없으면 큰 사진이 대신 보입니다.
모바일 로딩 속도를 위해 긴 변 1600px, 장당 500KB 이하로 줄여서 넣는 것을 권장합니다.

## 3. 카카오 키 설정

1. [Kakao Developers](https://developers.kakao.com) > 내 애플리케이션 > 앱 만들기
2. 앱 키 > **JavaScript 키**를 `KAKAO_JS_KEY`, `KAKAO_MAP_KEY`에 입력 (보통 같은 키)
3. 플랫폼 > Web > 사이트 도메인에 배포 주소 등록 (예: `https://아이디.github.io`). 로컬 테스트용으로 `http://localhost:8000`도 함께 등록하면 편합니다.
4. 카카오맵을 쓰려면 앱 설정에서 **카카오맵 서비스 사용을 ON**으로 켜야 합니다.

키가 없을 때는 지도 자리에 안내 박스가 보이고, 카카오톡 공유 버튼은 안내 메시지를 띄웁니다.

## 4. RSVP·방명록 저장 (선택)

`BACKEND_URL`이 비어 있으면 **미리보기 모드**라서, 입력한 내용이 그 기기 브라우저에만 저장됩니다(다른 사람에게 안 보임).
실제로 모으려면 `apps-script.gs` 맨 위 주석대로 Google 스프레드시트에 연결한 뒤 웹 앱 URL을 `BACKEND_URL`에 넣으세요.
응답은 스프레드시트의 `RSVP`, `방명록` 시트에 쌓이고, 방명록 글은 `숨김` 열에 TRUE를 넣으면 화면에서 사라집니다.

## 5. 배포

**GitHub Pages**: 저장소를 만들고 이 폴더 내용을 그대로 올린 뒤 Settings > Pages > Branch `main` / root 선택.
**Vercel**: 이 폴더를 그대로 Import (Framework: Other, 빌드 설정 없음).

로컬에서 확인하기:

```bash
python3 -m http.server 8000
```

배포 후 카카오톡 미리보기가 예전 내용으로 보이면 [카카오 공유 디버거](https://developers.kakao.com/tool/debugger/sharing)에서 캐시를 초기화하세요.
