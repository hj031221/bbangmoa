import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  findKakaoUserId,
  isKakaoUnlinkOk,
  runAccountDeletion,
} from '../../supabase/functions/delete-account/deletionSteps.js'

const kakaoUser = {
  id: 'uid-1',
  identities: [
    { provider: 'google', id: 'g' },
    { provider: 'kakao', id: 'x', identity_data: { sub: '12345' } },
  ],
}
const googleUser = { id: 'uid-2', identities: [{ provider: 'google', id: 'g' }] }

// 호출 순서를 기록하는 가짜 deps. overrides 로 단계별 결과(true/false/throw)를 바꾼다.
function makeDeps(user, overrides = {}) {
  const calls = []
  const step = (name, fallback) => async (arg) => {
    calls.push(arg === undefined ? name : `${name}:${arg}`)
    const o = overrides[name]
    if (o instanceof Error) throw o
    return o ?? fallback
  }
  return {
    calls,
    deps: {
      getUser: step('getUser', user),
      removeAvatar: step('removeAvatar', true),
      unlinkKakao: step('unlinkKakao', true),
      deleteUser: step('deleteUser', true),
    },
  }
}

test('findKakaoUserId — kakao identity 의 sub 반환', () => {
  assert.equal(findKakaoUserId(kakaoUser.identities), '12345')
  assert.equal(findKakaoUserId([{ provider: 'kakao', id: '999' }]), '999')
  assert.equal(findKakaoUserId([{ provider: 'google' }]), null)
  assert.equal(findKakaoUserId(null), null)
})

test('isKakaoUnlinkOk — 2xx 와 -101(이미 해제됨)만 성공', () => {
  assert.equal(isKakaoUnlinkOk(200, '{"id":1}'), true)
  assert.equal(isKakaoUnlinkOk(400, '{"code":-101}'), true)
  assert.equal(isKakaoUnlinkOk(401, '{"code":-401}'), false)
  assert.equal(isKakaoUnlinkOk(500, 'oops'), false)
})

test('runAccountDeletion — user 없으면 401, 다른 단계 미호출', async () => {
  const { calls, deps } = makeDeps(null)
  const res = await runAccountDeletion(deps)
  assert.deepEqual(res, { status: 401, body: { error: 'unauthorized' } })
  assert.deepEqual(calls, ['getUser'])
})

test('runAccountDeletion — 구글 회원은 unlink 없이 200', async () => {
  const { calls, deps } = makeDeps(googleUser)
  const res = await runAccountDeletion(deps)
  assert.deepEqual(res, { status: 200, body: { ok: true } })
  assert.deepEqual(calls, ['getUser', 'removeAvatar:uid-2', 'deleteUser:uid-2'])
})

test('runAccountDeletion — 순서는 removeAvatar → unlinkKakao → deleteUser', async () => {
  const { calls, deps } = makeDeps(kakaoUser)
  const res = await runAccountDeletion(deps)
  assert.equal(res.status, 200)
  assert.deepEqual(calls, ['getUser', 'removeAvatar:uid-1', 'unlinkKakao:12345', 'deleteUser:uid-1'])
})

test('runAccountDeletion — unlink 실패(false 또는 throw) 시 deleteUser 미호출, 503', async () => {
  for (const failure of [false, new Error('network')]) {
    const { calls, deps } = makeDeps(kakaoUser, { unlinkKakao: failure })
    const res = await runAccountDeletion(deps)
    assert.deepEqual(res, { status: 503, body: { error: 'kakao' } })
    assert.ok(!calls.some((c) => c.startsWith('deleteUser')))
  }
})

test('runAccountDeletion — 아바타 삭제 실패 시 500 {error:avatar}, 이후 단계 미호출', async () => {
  const { calls, deps } = makeDeps(kakaoUser, { removeAvatar: new Error('storage') })
  const res = await runAccountDeletion(deps)
  assert.deepEqual(res, { status: 500, body: { error: 'avatar' } })
  assert.deepEqual(calls, ['getUser', 'removeAvatar:uid-1'])
})

test('runAccountDeletion — deleteUser 실패 시 500 {error:delete}', async () => {
  const { deps } = makeDeps(kakaoUser, { deleteUser: false })
  const res = await runAccountDeletion(deps)
  assert.deepEqual(res, { status: 500, body: { error: 'delete' } })
})

test('runAccountDeletion — getUser 가 throw 해도 401', async () => {
  const { deps } = makeDeps(kakaoUser, { getUser: new Error('auth down') })
  const res = await runAccountDeletion(deps)
  assert.equal(res.status, 401)
})
