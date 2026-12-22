// delete-account 호출 결과 해석. useAuth.deleteAccount 가 supabase 의존성을 주입한다.
//
// 응답 유실 대비: 서버에서 삭제는 끝났는데 응답을 못 받으면(타임아웃·모바일 끊김) 사용자는 오류를 보고 재시도한다.
// 그 재시도는 /auth/v1/user 가 회원을 못 찾아 401 이 된다 — 이걸 실패로만 보면 "잠시 후 다시 시도"에 영원히 갇힌다.
// 회원 부재가 명시된 응답만 성공으로 본다. 세션 만료나 호출 제한도 4xx를 반환할 수 있다.
// 오류 코드가 없는 응답은 기존 서버의 회원 부재 메시지와 정확히 일치할 때만 인정한다.
//
// invoke(): Promise<{ data, error }>   — supabase.functions.invoke('delete-account', …)
// getUser(): Promise<{ data: { user }, error }> — supabase.auth.getUser()
// 반환: { deleted: boolean, error: Error | null }
export async function requestAccountDeletion({ invoke, getUser }) {
  const { data, error } = await invoke()
  if (!error && data?.ok === true) return { deleted: true, error: null }

  if (error?.context?.status === 401) {
    const { data: current, error: userError } = await getUser()
    const userMissing = userError?.code === 'user_not_found' || (
      !userError?.code && userError?.status === 403 &&
      userError.message === 'User from sub claim in JWT does not exist'
    )
    if (!current?.user && userMissing) return { deleted: true, error: null }
  }
  return { deleted: false, error: error ?? new Error('탈퇴에 실패했어요.') }
}
