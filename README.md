# 🎮 게임 아카이브

사용자가 게임을 등록하고(장르·플랫폼·출시연도), 게임별로 평점과 한줄평을 남기는 웹서비스입니다.

- 프런트엔드: Vue 3 + Vite (JavaScript)
- 로그인: Firebase Authentication (이메일/비밀번호)
- 데이터: Cloud Firestore + Security Rules
- 배포: JCloud (정적 파일)
- 테스트: Vitest, CI: GitHub Actions

## 실행 방법

```bash
npm install
cp .env.example .env     # Firebase 웹 앱 설정값 입력
npm run dev              # 로컬 실행 (http://localhost:5173)
npm test                 # 자동화 테스트
npm run build            # dist/ 폴더에 배포용 파일 생성
```

## Firebase 설정

1. Firebase 콘솔에서 프로젝트 생성 → 웹 앱 추가 → 설정값을 `.env`에 입력
2. Authentication → 로그인 방법 → **이메일/비밀번호** 사용 설정
3. Authentication → 설정 → **승인된 도메인**에 JCloud 주소 추가
4. Firestore Database 생성 → 규칙 탭에 `firestore.rules` 내용 붙여넣고 게시

## 데이터 구조

| 컬렉션 | 문서 ID | 주요 필드 | 읽기 | 쓰기 |
|---|---|---|---|---|
| games | 자동 | ownerId, title, titleKey, genre, platforms, releaseYear, hidden, createdAt | 모두 | 로그인 사용자 등록, 등록자만 수정, 삭제 불가 |
| gameTitles | titleKey | gameId, ownerId | 모두 | 최초 1회 생성만 (중복 제목 차단) |
| reviews | {gameId}_{uid} | ownerId, gameId, rating, comment, authorName | 모두 | 본인만 작성·수정·삭제 |

## 서비스 규칙

1. 같은 제목(대소문자·공백 무시) 중복 등록 불가
2. 제목은 등록 후 수정 불가, 장르·플랫폼·출시연도만 수정 가능
3. 평점은 1~5 정수, 한줄평 1~100자, 게임당 사용자 1개 리뷰
4. 게임은 삭제 대신 숨김 처리 (다른 사용자의 리뷰 보존)
5. 게임별 평균 평점·리뷰 수 자동 계산

## 디자인 패턴

| 패턴 | 위치 | 역할 |
|---|---|---|
| Singleton | `src/firebase/firebase.js` | Firebase 인스턴스 1개 공유 |
| Repository | `src/data/GameRepository.js`, `ReviewRepository.js` | Firestore 접근 전담 |
| Adapter | `src/data/adapters.js` | Firestore 문서 → 화면용 객체 변환 |
| Decorator | `src/data/withErrorHandling.js` | Repository에 오류 메시지 변환 기능 추가 |
| Factory | `src/domain/GameFactory.js` | 입력값 정규화·게임 데이터 생성 |
| Chain of Responsibility | `src/domain/validators.js` | 입력 검증 사슬 |
| Strategy | `src/domain/sortStrategies.js` | 정렬 방식 교체 |
| Facade | `src/services/GameService.js` | 검증·생성·저장·정렬을 단순한 메서드로 제공 |
| Observer | `src/stores/authStore.js` | 로그인 상태 변경을 화면·라우터에 통지 |

## JCloud 배포

`npm run build` 후 `dist/` 폴더 안의 파일을 웹서버 문서 루트(예: nginx `/var/www/html`)에 복사합니다.
라우터가 Hash 방식(`#/games/...`)이라 새로고침 시 404 설정이 필요 없습니다.
