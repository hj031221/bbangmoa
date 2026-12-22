import { test } from 'node:test'
import assert from 'node:assert/strict'
import { requestAccountDeletion } from './accountDeletion.js'

const httpError = (status) => ({ name: 'FunctionsHttpError', context: { status } })

test('requestAccountDeletion — data.ok 면 삭제됨', async () => {
  const res = await requestAccountDeletion({
    invoke: async () => ({ data: { ok: true }, error: null }),
    getUser: async () => { throw new Error('호출되면 안 됨') },
  })
  assert.deepEqual(res, { deleted: true, error: null })
})

test('requestAccountDeletion — 503 은 실패, 회원 존재 확인 안 함', async () => {
  let checked = false
  const res = await requestAccountDeletion({
    invoke: async () => ({ data: null, error: httpError(503) }),
    getUser: async () => { checked = true; return { data: { user: { id: 'u' } }, error: null } },
  })
  assert.equal(res.deleted, false)
  assert.ok(res.error)
  assert.equal(checked, false)
})

test('requestAccountDeletion — 401 인데 서버에 회원이 이미 없으면 삭제됨(응답 유실 후 재시도)', async () => {
  const res = await requestAccountDeletion({
    invoke: async () => ({ data: null, error: httpError(401) }),
    getUser: async () => ({ data: { user: null }, error: { status: 403, message: 'User from sub claim in JWT does not exist' } }),
  })
  assert.deepEqual(res, { deleted: true, error: null })
})

test('requestAccountDeletion — 401 후 user_not_found 코드로 회원 부재를 확인한다', async () => {
  const res = await requestAccountDeletion({
    invoke: async () => ({ data: null, error: httpError(401) }),
    getUser: async () => ({ data: { user: null }, error: { status: 403, code: 'user_not_found' } }),
  })
  assert.deepEqual(res, { deleted: true, error: null })
})

for (const userError of [
  { status: 401, code: 'bad_jwt' },
  { status: 403, code: 'session_not_found' },
  { status: 403, message: 'Forbidden' },
  { status: 404 },
  { status: 429, code: 'over_request_rate_limit' },
]) {
  test(`requestAccountDeletion — 401 후 회원 조회 오류(${userError.code ?? userError.status})를 실패로 처리`, async () => {
    const error = httpError(401)
    const res = await requestAccountDeletion({
      invoke: async () => ({ data: null, error }),
      getUser: async () => ({ data: { user: null }, error: userError }),
    })
    assert.deepEqual(res, { deleted: false, error })
  })
}

test('requestAccountDeletion — 401 이지만 회원이 아직 있으면 실패', async () => {
  const res = await requestAccountDeletion({
    invoke: async () => ({ data: null, error: httpError(401) }),
    getUser: async () => ({ data: { user: { id: 'u' } }, error: null }),
  })
  assert.equal(res.deleted, false)
  assert.ok(res.error)
})

test('requestAccountDeletion — 401 후 회원 확인이 네트워크 오류면 실패(삭제됐다고 단정하지 않음)', async () => {
  const res = await requestAccountDeletion({
    invoke: async () => ({ data: null, error: httpError(401) }),
    getUser: async () => ({ data: { user: null }, error: { name: 'AuthRetryableFetchError', status: 0 } }),
  })
  assert.equal(res.deleted, false)
})
