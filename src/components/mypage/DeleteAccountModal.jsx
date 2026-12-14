import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const DELETED_ITEMS = [
  '찜한 빵집',
  '저장한 코스',
  '빵 일기, 좋아요, 댓글',
  '친구 목록',
  '프로필 사진',
  '스탬프 공유 링크',
  '카카오 계정 연결도 해제돼요',
]

// 회원탈퇴 확인 모달. 로그인 모달(auth-modal)과 같은 글라스 카드 톤, body 포탈.
// onConfirm(): Promise<{ error }> — 진행 중엔 닫기·중복 클릭을 막는다(요청 1회 보장).
export default function DeleteAccountModal({ onClose, onConfirm }) {
  const [checked, setChecked] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const pendingRef = useRef(false) // state 반영 전 연타도 막기 위한 동기 플래그

  const close = () => {
    if (!pendingRef.current) onClose()
  }

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && close()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [])

  const confirm = async () => {
    if (!checked || pendingRef.current) return
    pendingRef.current = true
    setPending(true)
    setError('')
    const { error: err } = await onConfirm()
    if (err) {
      pendingRef.current = false
      setPending(false)
      setError('잠시 후 다시 시도해 주세요')
    }
    // 성공 시엔 부모가 화면을 이동시키며 모달을 언마운트한다.
  }

  return createPortal(
    <div className="auth-modal-overlay" onClick={close}>
      <div
        className="auth-modal delete-account-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-account-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="auth-modal-close" aria-label="닫기" onClick={close} disabled={pending}>
          ✕
        </button>
        <div className="auth-modal-copy">
          <h3 id="delete-account-title" className="auth-modal-title">정말 탈퇴하시겠어요?</h3>
          <p className="auth-modal-sub">아래 정보가 모두 삭제되고 되돌릴 수 없어요.</p>
        </div>
        <ul className="delete-account-list">
          {DELETED_ITEMS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <label className="delete-account-check">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            disabled={pending}
          />
          위 내용을 확인했어요
        </label>
        {error && <p className="friend-form-message delete-account-error">{error}</p>}
        <div className="delete-account-actions">
          <button type="button" className="ghost-btn" onClick={close} disabled={pending}>
            취소
          </button>
          <button type="button" className="danger-btn" onClick={confirm} disabled={!checked || pending}>
            {pending ? '처리 중…' : '탈퇴하기'}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
