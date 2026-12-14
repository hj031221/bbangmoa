// delete-account 호출 결과 해석. useAuth.deleteAccount 가 supabase 의존성을 주입한다.
//
// 응답 유실 대비: 서버에서 삭제는 끝났는데 응답을 못 받으면(타임아웃·모바일 끊김) 사용자는 오류를 보고 재시도한다.
// 그 재시도는 /auth/v1/user 가 회원을 못 찾아 401 이 된다 — 이걸 실패로만 보면 "잠시 후 다시 시도"에 영원히 갇힌다.
// 그래서 401 이면 Auth 서버에 회원이 실제로 없는지(4xx) 확인하고, 없으면 삭제 완료로 본다.
// 네트워크 오류(status 0/없음)는 단정할 수 없으니 실패로 둔다.
//
// invoke(): Promise<{ data, error }>   — supabase.functions.invoke('delete-account', …)
// getUser(): Promise<{ data: { user }, error }> — supabase.auth.getUser()
// 반환: { deleted: boolean, error: Error | null }
export async function requestAccountDeletion({ invoke, getUser }) {
  const { data, error } = await invoke()
  if (!error && data?.ok === true) return { deleted: true, error: null }

  if (error?.context?.status === 401) {
    const { data: current, error: userError } = await getUser()
    const status = userError?.status ?? 0
    if (!current?.user && status >= 400 && status < 500) return { deleted: true, error: null }
  }
  return { deleted: false, error: error ?? new Error('탈퇴에 실패했어요.') }
}
