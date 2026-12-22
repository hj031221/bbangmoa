# 회원탈퇴 기능 + 백엔드(Supabase·카카오) 재구축 설계

작성일: 2026-12-14 · 브랜치: `feat/account-deletion`

## 배경과 목적

공모전 기간 종료 후(2026-11-30) Supabase 프로젝트와 카카오 앱을 **삭제**했다. 재심사 공지가
12/21 전후로 나올 예정이고, 심사위원이 **실제로 로그인해서** 서비스를 써 볼 가능성이 높다.
그 전에 로그인·DB·지도가 모두 동작하는 상태로 되돌리고, 이번에는 사용자가 스스로
탈퇴할 수 있는 기능을 추가한다. 지난번 탈퇴 요청(traveler94)을 운영자가 대시보드에서
수동 처리해야 했던 일을 반복하지 않는 것이 탈퇴 기능의 직접적인 이유다.

## 목표 / 비목표 / 실패 기준

- 목표
  - 새 Supabase 프로젝트에서 기존 기능(구글·카카오 로그인, 찜, 코스, 일기, 친구, 스탬프 공유, 아바타) 전부 동작
  - 새 카카오 앱 키로 지도·장소 검색·카카오 로그인 동작
  - 로그인 사용자가 마이페이지에서 직접 탈퇴 → DB 데이터·아바타 파일·카카오 연결까지 정리
- 비목표
  - 예전 회원 데이터 복구(불가능 — 프로젝트 삭제됨)
  - 구글 측 앱 연결 해제(토큰 revoke) — 회원 삭제로 충분하다고 판단
  - 탈퇴 유예 기간, 관리자 화면
- 실패 기준(기술적으로 돌아가도 실패)
  - 탈퇴 후 카카오 계정 설정에 "빵모아 연결됨"이 남음
  - 탈퇴 후 공개 버킷에 아바타 파일이 남음
  - 12/21 시점에 카카오 로그인이 KOE205 로 막혀 있음

## 제약

- 카카오 로그인: Supabase 가 `account_email` 스코프를 강제 포함 → 새 카카오 앱도 **비즈 앱 전환 + 이메일
  동의항목 심사** 통과 전엔 KOE205. 심사 기간이 수일 걸리므로 **가장 먼저 신청**한다.
- 카카오 JS 키·REST 키가 새로 발급되므로 지도(`VITE_KAKAO_JS_KEY`)·검색/이동시간(`VITE_KAKAO_REST_KEY`)도
  키 교체가 필요하다.
- 새 Supabase 프로젝트는 ref 가 바뀌므로 구글·카카오 콘솔의 OAuth Redirect URI(`…supabase.co/auth/v1/callback`)를 새로 등록해야 한다.
- `schema.sql` 의 storage 부분은 소유자 권한이 필요 → 대시보드 SQL Editor 에서 실행.

## 접근 방식 (탈퇴)

| 방식 | 내용 | 트레이드오프 |
|---|---|---|
| **A. Edge Function `delete-account` (채택)** | 서버 함수가 JWT 검증 → 아바타 삭제 → 카카오 unlink(Admin 키) → `auth.admin.deleteUser` | 카카오 연결까지 확실히 정리, Admin 키 서버 은닉. 배포 대상 1개 증가 |
| B. SQL security definer 함수 | `delete from auth.users where id = auth.uid()` + 클라이언트가 아바타 선삭제 | 가장 단순. 카카오 연결이 남아 재가입 시 꼬임 |
| C. 클라이언트에서 provider_token 으로 unlink | 카카오 토큰으로 직접 연결 해제 | provider_token 은 로그인 직후에만 존재 → 며칠 뒤 탈퇴 시 동작 안 함. 제외 |

사용자가 A 를 선택했다(탈퇴 기능의 목적이 "확실한 삭제"이기 때문).

## 설계 — 회원탈퇴

### 데이터 삭제 범위

`auth.users` 삭제 시 `on delete cascade` 로 자동 삭제: `saved_bakeries`, `saved_courses`, `diary_entries`
(→ 그 일기의 `diary_likes`/`diary_comments`), 본인이 남의 일기에 단 `diary_likes`/`diary_comments`,
`profiles`(친구코드·share_code 포함 → 스탬프 공유 링크 무효화), `friend_requests`(양방향).
`bakery_coords` 는 사용자 데이터가 아닌 공용 캐시라 대상 아님.
cascade 로 지워지지 않는 것: **storage `avatars/{uid}/avatar.jpg`** → 함수가 직접 삭제.

### Edge Function `supabase/functions/delete-account`

- `verify_jwt = true` (config.toml 등록). 요청자의 JWT 로 사용자 식별 — 요청 본문의 user id 는 받지 않는다.
- 시크릿: `SUPABASE_SERVICE_ROLE_KEY`(기본 제공), `KAKAO_ADMIN_KEY`(신규 등록).
- 처리 순서
  1. JWT → user 조회. 없으면 401.
  2. storage `avatars` 에서 `{uid}/avatar.jpg` 삭제(파일 없음은 성공 취급).
  3. `user.identities` 중 provider `kakao` 가 있으면 `POST https://kapi.kakao.com/v1/user/unlink`
     (`Authorization: KakaoAK {KAKAO_ADMIN_KEY}`, `target_id_type=user_id`, `target_id={카카오 회원번호}`).
     "이미 연결 해제됨" 응답은 성공 취급. 그 외 실패 → **회원 삭제 전에 중단**하고 503 반환.
  4. `auth.admin.deleteUser(uid)` → cascade 로 나머지 정리.
  5. 200 `{ ok: true }`.
- 2단계 이후 실패 시 재시도해도 안전해야 한다(각 단계 멱등).
- 구현 스타일(Claude 판단): 기존 `og-stamp`/`resolve-bakery-coords` 와 같이 `Deno.env.get` + 원시 fetch
  (`/auth/v1/user`, `/storage/v1/object/avatars/...`, `/auth/v1/admin/users/{id}`) — 새 의존성 도입 안 함.

### 프론트엔드

- `useAuth` 에 `deleteAccount()` 추가: `supabase.functions.invoke('delete-account')` → 성공 시 `signOut()`.
- `ProfileCard` 편집 모드 하단에 작은 회색 텍스트 링크 "회원탈퇴 ›".
- 확인 모달(기존 `auth-modal` 포탈 패턴 재사용):
  - 삭제 항목 목록(찜한 빵집, 저장한 코스, 빵 일기·좋아요·댓글, 친구 목록, 프로필 사진, 스탬프 공유 링크, 카카오 연결 해제)
  - "위 내용을 확인했어요" 체크박스를 체크해야 빨간 [탈퇴하기] 활성화
  - 진행 중엔 버튼 비활성 + "처리 중…", 실패 시 모달 안에 "잠시 후 다시 시도해 주세요"
- 성공 후: 로그아웃 → 홈으로 이동 → "탈퇴가 완료됐어요" 안내 1회 표시(토스트 시스템이 없으므로 표시 방식은 구현자 판단).
  로그인 중 찜 목록은 메모리 캐시뿐(localStorage 미사용)이라 로그아웃 흐름으로 정리된다.

## 설계 — 백엔드 재구축 체크리스트

산출물: `docs/가이드_백엔드_재구축.md` (단계별, "사용자 직접"/"Claude 가능" 표시)

1. **[사용자] 카카오** 새 앱 생성 → 비즈 앱 전환 → 이메일 동의항목 심사 신청(최우선)
   → 플랫폼 Web 도메인(localhost:5173, vercel 주소, breadmoa.com) 등록 → 카카오 로그인 활성화
   → Redirect URI 에 새 Supabase 콜백 → JS/REST/Admin 키, Client Secret 확보
2. **[사용자] Supabase** 새 프로젝트 생성 → URL/anon 키 확보
3. **[사용자, SQL Editor]** `schema.sql` 전체 실행(storage 부분 포함) → 테이블/정책/버킷 확인
4. **[사용자] Auth 설정**: Google·Kakao provider 등록, URL Configuration(Site URL, Redirect URLs 3개)
5. **[사용자] 구글 콘솔**: 기존 OAuth 클라이언트에 새 Supabase 콜백 URI 추가
6. **[Claude/사용자]** Edge Function 3개 배포(`og-stamp`, `resolve-bakery-coords`, `delete-account`) + 시크릿 등록
   (`KAKAO_REST_KEY`, `TOUR_API_KEY`, `KAKAO_ADMIN_KEY` — `SUPABASE_URL`/`SERVICE_ROLE_KEY` 는 기본 제공)
7. **[Claude]** 로컬 `.env` 키 채우기 / **[사용자]** Vercel 환경변수(`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`,
   `VITE_KAKAO_JS_KEY`, `VITE_KAKAO_REST_KEY` — `api/share-page.js` 도 `VITE_SUPABASE_URL` 을 읽음) 교체 후 재배포
8. **[함께]** 스모크 테스트: 구글·카카오 로그인, 지도, 찜, 일기, 친구, 스탬프 공유, 아바타, 탈퇴

## 구현자에게 맡기는 것

- 모달 세부 스타일(기존 auth-modal 톤 유지), 완료 안내 표시 방식
- Edge Function 내부 에러 메시지 문구, 로깅 형식(개인정보 최소화)
- 커밋 단위(이슈 단위 커밋 관례 따름)
