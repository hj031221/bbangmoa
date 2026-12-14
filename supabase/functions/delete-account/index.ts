// 회원탈퇴 — 요청자 JWT 의 사용자를 아바타·카카오 연결·회원 순으로 삭제한다.
// 나머지 사용자 데이터(찜·코스·일기·좋아요·댓글·친구·profiles)는 auth.users 의 on delete cascade 로 정리된다.
// og-stamp / resolve-bakery-coords 와 같은 패턴: Deno.env.get + 원시 fetch(전용 클라이언트 미도입).
//
// 필요한 시크릿:  KAKAO_ADMIN_KEY   (카카오 앱 > 앱 키 > Admin 키, supabase secrets set 으로 등록)
// 자동 주입:      SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
//
// 사용자 식별은 Authorization 헤더의 JWT 로만 한다 — 본문의 user id 는 받지 않는다.
// 게이트웨이 verify_jwt 는 끈다(config.toml) — 인증은 여기서 /auth/v1/user 로 직접 한다.
// 헤더 없음·anon/publishable 키·위조 토큰은 모두 /auth/v1/user 가 4xx 를 주므로 401 이 되고 아무 것도 지우지 않는다.
import { isKakaoUnlinkOk, runAccountDeletion } from './deletionSteps.js'

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? ''
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
const KAKAO_ADMIN_KEY = Deno.env.get('KAKAO_ADMIN_KEY') ?? ''

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

// fetch + 바디 읽기를 하나의 abort 창으로 묶는다(resolve-bakery-coords 와 동일한 이유).
async function fetchWithTimeout(input: string, init: RequestInit = {}, timeoutMs = 8000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(input, { ...init, signal: controller.signal })
    const body = await res.text()
    return { ok: res.ok, status: res.status, body }
  } finally {
    clearTimeout(timer)
  }
}

const serviceHeaders = {
  apikey: SERVICE_ROLE_KEY,
  Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') {
    return Response.json({ error: 'method' }, { status: 405, headers: CORS })
  }

  const authHeader = req.headers.get('Authorization') ?? ''
  let uidForLog = ''

  const result = await runAccountDeletion({
    getUser: async () => {
      if (!authHeader) return null
      const res = await fetchWithTimeout(`${SUPABASE_URL}/auth/v1/user`, {
        headers: { apikey: SERVICE_ROLE_KEY, Authorization: authHeader },
      })
      if (!res.ok) return null
      const user = JSON.parse(res.body)
      uidForLog = user?.id ?? ''
      return user
    },

    // prefixes 로 지정한 객체가 없어도 2xx(빈 배열)를 돌려준다 → 파일 없음 = 성공.
    removeAvatar: async (uid: string) => {
      const res = await fetchWithTimeout(`${SUPABASE_URL}/storage/v1/object/avatars`, {
        method: 'DELETE',
        headers: { ...serviceHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ prefixes: [`${uid}/avatar.jpg`] }),
      })
      return res.ok
    },

    unlinkKakao: async (kakaoId: string) => {
      if (!KAKAO_ADMIN_KEY) return false
      const res = await fetchWithTimeout('https://kapi.kakao.com/v1/user/unlink', {
        method: 'POST',
        headers: {
          Authorization: `KakaoAK ${KAKAO_ADMIN_KEY}`,
          'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8',
        },
        body: new URLSearchParams({ target_id_type: 'user_id', target_id: kakaoId }).toString(),
      })
      return isKakaoUnlinkOk(res.status, res.body)
    },

    deleteUser: async (uid: string) => {
      const res = await fetchWithTimeout(`${SUPABASE_URL}/auth/v1/admin/users/${uid}`, {
        method: 'DELETE',
        headers: serviceHeaders,
      })
      return res.ok
    },
  })

  // 로그엔 uid 와 실패 단계만 남긴다(이메일·토큰 금지).
  if (result.status !== 200) {
    console.error('[delete-account] 실패', { uid: uidForLog, step: result.body.error })
  } else {
    console.log('[delete-account] 완료', { uid: uidForLog })
  }
  return Response.json(result.body, { status: result.status, headers: CORS })
})
