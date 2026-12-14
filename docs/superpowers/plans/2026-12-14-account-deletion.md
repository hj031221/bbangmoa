# 회원탈퇴 + 백엔드 재구축 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 로그인 사용자가 마이페이지에서 직접 탈퇴(아바타·카카오 연결·전체 데이터 삭제)할 수 있게 하고, 새 Supabase/카카오 프로젝트로 재구축하는 가이드를 만든다.

**Architecture:** 순수 로직(단계 순서·카카오 응답 판정)은 `deletionSteps.js` 에 두고 node:test 로 검증, `index.ts` 는 원시 fetch 로 의존성만 주입한다(resolve-bakery-coords/coordMatch.js 패턴). 프론트는 `useAuth.deleteAccount()` + 확인 모달.

**Tech Stack:** React 18, Vite, @supabase/supabase-js v2, Supabase Edge Functions(Deno), node:test

**Spec:** `docs/superpowers/specs/2026-12-14-account-deletion-and-backend-restore-design.md`

## Global Constraints

- 사용자 식별은 요청자 JWT 로만 — 요청 본문의 user id 는 받지 않는다.
- 카카오 unlink 실패 시 회원 삭제 전에 중단, 503. "이미 연결 해제됨"(카카오 code `-101`)은 성공 취급.
- 아바타 경로: `avatars/{uid}/avatar.jpg`, 파일 없음은 성공 취급.
- 새 npm/Deno 의존성 도입 금지. Edge Function 은 `Deno.env.get` + 원시 fetch.
- 시크릿: `KAKAO_ADMIN_KEY` 신규, `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY` 자동 주입.
- 문구: 링크 "회원탈퇴 ›", 체크박스 "위 내용을 확인했어요", 버튼 [취소]/[탈퇴하기], 실패 "잠시 후 다시 시도해 주세요", 완료 "탈퇴가 완료됐어요".
- 테스트 실행: `npm test` (`node --test "src/**/*.test.js"`).

## Review Focus

1. 익명(anon 키) JWT 로 호출 → 401, 아무 것도 삭제 안 됨. (Task 1 테스트)
2. 카카오 identity 가 없는 구글 회원 → unlink 호출 없이 삭제 진행. (Task 1 테스트)
3. 카카오 unlink 가 네트워크 오류/5xx → deleteUser 미호출, 503. (Task 1 테스트)
4. 같은 사용자가 탈퇴를 두 번 누름(1회차가 2단계 이후 실패) → 재시도 시 아바타 없음·이미 unlink 상태여도 성공. (Task 1 테스트)
5. 탈퇴 진행 중 모달 닫기/중복 클릭 → 요청 1회만, 진행 중엔 닫기·버튼 비활성. (Task 3 수동 확인)

---

### Task 1: 탈퇴 단계 순수 로직

**Files:**
- Create: `supabase/functions/delete-account/deletionSteps.js`
- Test: `src/lib/deleteAccount.test.js`

**Interfaces:**
- Produces:
  - `findKakaoUserId(identities: Array<{provider, id?, identity_data?}> | null) -> string | null` — provider `'kakao'` 의 `identity_data.sub ?? id`, 없으면 null
  - `isKakaoUnlinkOk(status: number, body: string) -> boolean` — 2xx 이거나 JSON `code === -101`
  - `async runAccountDeletion(deps) -> { status: number, body: object }`
    deps: `{ getUser(): Promise<user|null>, removeAvatar(uid): Promise<boolean>, unlinkKakao(kakaoId): Promise<boolean>, deleteUser(uid): Promise<boolean> }`
    결과: user 없음 → `401 {error:'unauthorized'}`, 아바타 실패 → `500 {error:'avatar'}`, unlink 실패 → `503 {error:'kakao'}`, 삭제 실패 → `500 {error:'delete'}`, 성공 → `200 {ok:true}`. deps 가 throw 하면 해당 단계 실패로 취급.

- [ ] **Step 1: 실패하는 테스트 작성** — 테스트 이름과 단언:
  - `findKakaoUserId — kakao identity 의 sub 반환`: `[{provider:'google',id:'g'},{provider:'kakao',id:'x',identity_data:{sub:'12345'}}]` → `'12345'`; `[{provider:'google'}]`·`null` → `null`
  - `isKakaoUnlinkOk`: `(200,'{"id":1}')` true, `(400,'{"code":-101}')` true, `(401,'{"code":-401}')` false, `(500,'oops')` false
  - `runAccountDeletion — user 없으면 401, 다른 단계 미호출`
  - `runAccountDeletion — 구글 회원은 unlink 없이 200`
  - `runAccountDeletion — unlink 실패(false 또는 throw) 시 deleteUser 미호출, 503`
  - `runAccountDeletion — 순서는 removeAvatar → unlinkKakao → deleteUser` (호출 로그 배열로 단언)
  - `runAccountDeletion — deleteUser 실패 시 500 {error:'delete'}`
- [ ] **Step 2:** `npm test` → 모듈 없음으로 FAIL
- [ ] **Step 3:** `deletionSteps.js` 구현 (ESM, Deno/Node 공용 — Deno 전용 API 금지)
- [ ] **Step 4:** `npm test` → 전부 PASS
- [ ] **Step 5:** 커밋 `feat: 회원탈퇴 단계 로직 추가`

### Task 2: Edge Function `delete-account`

**Files:**
- Create: `supabase/functions/delete-account/index.ts`
- Modify: `supabase/config.toml` (`[functions.delete-account] verify_jwt = true`, entrypoint)

**Interfaces:**
- Consumes: Task 1 의 `findKakaoUserId`, `isKakaoUnlinkOk`, `runAccountDeletion`
- Produces: `POST /functions/v1/delete-account` → `runAccountDeletion` 결과를 JSON + CORS 로 응답. OPTIONS → 204 CORS.

- [ ] **Step 1:** `index.ts` 작성 — resolve-bakery-coords 의 `CORS`, `fetchWithTimeout` 패턴을 따른다. deps 구현:
  - `getUser`: `GET {SUPABASE_URL}/auth/v1/user` (`Authorization`=요청 헤더 그대로, `apikey`=SERVICE_ROLE_KEY). 200 아니면 null. (anon 키 JWT 는 여기서 401 → null)
  - `removeAvatar`: `DELETE {SUPABASE_URL}/storage/v1/object/avatars` body `{"prefixes":["{uid}/avatar.jpg"]}` (service role). 2xx 면 true(대상 없음도 2xx)
  - `unlinkKakao`: `POST https://kapi.kakao.com/v1/user/unlink`, `Authorization: KakaoAK {KAKAO_ADMIN_KEY}`, form `target_id_type=user_id&target_id={id}` → `isKakaoUnlinkOk`. 키 미설정이면 false.
  - `deleteUser`: `DELETE {SUPABASE_URL}/auth/v1/admin/users/{uid}` (service role)
  - 로그엔 uid 와 실패 단계만, 이메일·토큰 금지.
- [ ] **Step 2:** `config.toml` 항목 추가
- [ ] **Step 3:** 확인 — `deno` 있으면 `deno check supabase/functions/delete-account/index.ts`, 없으면 `npm test` 재통과 + 리뷰로 대체(실제 동작은 재구축 후 스모크 테스트)
- [ ] **Step 4:** 커밋 `feat: delete-account Edge Function 추가`

### Task 3: 프론트 — 탈퇴 훅·모달·완료 안내

**Files:**
- Modify: `src/hooks/useAuth.js` (`deleteAccount` 추가·반환)
- Create: `src/components/mypage/DeleteAccountModal.jsx`
- Modify: `src/components/mypage/ProfileCard.jsx` (편집 모드 하단 링크 + 모달 열기)
- Modify: 홈(랜딩) 페이지에 완료 안내 1회 표시 — `sessionStorage['bm-account-deleted']='1'` 을 탈퇴 성공 시 세팅, 홈에서 읽고 지움
- Modify: 해당 CSS(기존 mypage/auth-modal 스타일 파일)

**Interfaces:**
- Produces: `deleteAccount(): Promise<{ error: Error | null }>` — `supabase.functions.invoke('delete-account')`; `error` 이거나 `data?.ok !== true` 면 `{ error }`; 성공 시 `sessionStorage` 세팅 → `signOut()` → `{ error: null }`
- `DeleteAccountModal({ onClose, onConfirm })` — `onConfirm(): Promise<{error}>`. body 포탈, Esc/오버레이 클릭 닫기(진행 중엔 무시), 체크 전 [탈퇴하기] disabled, 진행 중 "처리 중…", 실패 시 "잠시 후 다시 시도해 주세요".

- [ ] **Step 1:** `useAuth.deleteAccount` 구현
- [ ] **Step 2:** `DeleteAccountModal` 구현 — 삭제 항목: 찜한 빵집 / 저장한 코스 / 빵 일기, 좋아요, 댓글 / 친구 목록 / 프로필 사진 / 스탬프 공유 링크 / 카카오 계정 연결도 해제돼요. 제목 "정말 탈퇴하시겠어요?", 부제 "아래 정보가 모두 삭제되고 되돌릴 수 없어요."
- [ ] **Step 3:** ProfileCard 편집 폼 하단 작은 회색 링크 "회원탈퇴 ›" → 모달. 성공 시 `navigate('/')` 또는 프로젝트의 홈 이동 방식
- [ ] **Step 4:** 홈에서 완료 안내 표시(몇 초 후 사라지는 배너)
- [ ] **Step 5:** `npm test && npm run build` → 통과
- [ ] **Step 6:** `npm run dev` 로 Review Focus 5 수동 확인(키 없는 환경이면 모달 UI·비활성 상태까지만)
- [ ] **Step 7:** 커밋 `feat: 마이페이지 회원탈퇴 UI 추가`

### Task 4: 재구축 가이드

**Files:**
- Create: `docs/가이드_백엔드_재구축.md`
- Modify: `.env.example` (Supabase 시크릿 목록 주석에 `KAKAO_ADMIN_KEY` 언급)

- [ ] **Step 1:** spec "백엔드 재구축 체크리스트" 8단계를 실행 가능한 수준으로 작성(대시보드 메뉴 경로, 붙여넣을 URL, `supabase secrets set`/`functions deploy` 명령, 스모크 테스트 체크리스트). 각 단계에 [사용자]/[Claude] 표시.
- [ ] **Step 2:** 커밋 `docs: 백엔드 재구축 가이드 추가`
