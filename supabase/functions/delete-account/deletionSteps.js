// 회원탈퇴 단계의 순수 로직. index.ts(Deno)와 node:test 가 같이 쓴다 — Deno 전용 API 금지.
// 실제 I/O(fetch)는 index.ts 가 deps 로 주입한다(resolve-bakery-coords/coordMatch.js 와 같은 분리).

// 카카오 identity 의 회원번호. Supabase 는 identity_data.sub 와 id 양쪽에 같은 값을 둔다.
export function findKakaoUserId(identities) {
  if (!Array.isArray(identities)) return null
  const kakao = identities.find((i) => i?.provider === 'kakao')
  if (!kakao) return null
  const id = kakao.identity_data?.sub ?? kakao.id
  return id == null || id === '' ? null : String(id)
}

// 카카오 unlink 응답 판정. -101 = "이 앱에 연결되지 않은 사용자" → 이미 해제된 것이므로 성공(재시도 멱등).
export function isKakaoUnlinkOk(status, body) {
  if (status >= 200 && status < 300) return true
  try {
    return JSON.parse(body)?.code === -101
  } catch {
    return false
  }
}

// 단계 하나를 실행해 boolean 으로 정규화한다. throw 도 실패로 취급.
async function attempt(fn, arg) {
  try {
    return (await fn(arg)) === true
  } catch {
    return false
  }
}

// 순서: 사용자 확인 → 아바타 삭제 → (카카오 회원이면) 연결 해제 → 회원 삭제.
// 회원 삭제가 마지막인 이유: 그 전 단계가 실패해도 사용자가 다시 로그인해 재시도할 수 있어야 한다.
// 각 단계는 멱등이라(파일 없음·이미 해제됨 = 성공) 중간 실패 후 재시도해도 안전하다.
export async function runAccountDeletion(deps) {
  let user = null
  try {
    user = await deps.getUser()
  } catch {
    user = null
  }
  if (!user?.id) return { status: 401, body: { error: 'unauthorized' } }

  if (!(await attempt(deps.removeAvatar, user.id))) {
    return { status: 500, body: { error: 'avatar' } }
  }

  const kakaoId = findKakaoUserId(user.identities)
  if (kakaoId && !(await attempt(deps.unlinkKakao, kakaoId))) {
    return { status: 503, body: { error: 'kakao' } }
  }

  if (!(await attempt(deps.deleteUser, user.id))) {
    return { status: 500, body: { error: 'delete' } }
  }
  return { status: 200, body: { ok: true } }
}
