import { useLayoutEffect, useRef, useState } from 'react'
import { FriendsIcon, HeartIcon, PaperIcon, PinIcon } from './PreviewIcons'

export default function DeleteAccountModal({ kakaoLinked, onClose, onConfirm }) {
  const [checked, setChecked] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const dialogRef = useRef(null)
  const pendingRef = useRef(false) // state 반영 전 연타도 막기 위한 동기 플래그

  const close = () => {
    if (!pendingRef.current) onClose()
  }

  // 네이티브 모달이 배경 조작을 막고 닫힐 때 열기 버튼으로 포커스를 돌려준다.
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  const confirm = async () => {
    if (!checked || pendingRef.current) return
    pendingRef.current = true
    setPending(true)
    setError('')
    try {
      const result = await onConfirm()
      if (!result.error) return // 성공하면 부모가 홈으로 이동한다.
    } catch (err) {
      console.error('[회원탈퇴] 요청 실패', err)
    }
    pendingRef.current = false
    setPending(false)
    setError('잠시 후 다시 시도해 주세요.')
  }

  return (
    <dialog
      ref={dialogRef}
      className="delete-account-modal"
      aria-labelledby="delete-account-title"
      aria-describedby="delete-account-warning"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="delete-account-content">
        <button type="button" className="delete-account-close" aria-label="닫기" onClick={close} disabled={pending}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="m5 5 10 10M15 5 5 15" />
          </svg>
        </button>
        <svg width="56" height="48" viewBox="0 0 56 48" aria-hidden="true">
          <path d="M5 38V17a10 10 0 0 1 15-9 10 10 0 0 1 16 0 10 10 0 0 1 15 9v21q0 6-6 6H11q-6 0-6-6Z"
            fill="#FFF0E6" stroke="#F08360" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M28 15v10" stroke="#C54B34" strokeWidth="4" strokeLinecap="round" />
          <circle cx="28" cy="32" r="2.3" fill="#C54B34" />
        </svg>
        <h2 id="delete-account-title">빵모아를 탈퇴하시겠어요?</h2>
        <p id="delete-account-warning">아래 정보가 모두 삭제되며 복구할 수 없어요.</p>
        <ul className="delete-account-list">
          <li><HeartIcon />찜한 빵집과 저장한 코스</li>
          <li><PaperIcon />빵 일기, 좋아요, 댓글</li>
          <li><PinIcon />방문 스탬프와 공유 링크</li>
          <li><FriendsIcon />프로필 사진과 친구 목록</li>
        </ul>
        {kakaoLinked && <p className="delete-account-kakao">카카오 계정과 빵모아의 연결도 해제돼요.</p>}
        <label className="delete-account-check">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            disabled={pending}
          />
          위 내용을 확인했어요
        </label>
        {error && <p className="delete-account-error" role="alert">{error}</p>}
        <div className="delete-account-actions">
          <button type="button" className="ghost-btn" onClick={close} disabled={pending}>
            취소
          </button>
          <button type="button" className="danger-btn" onClick={confirm} disabled={!checked || pending}>
            {pending ? '탈퇴 처리 중…' : '탈퇴하기'}
          </button>
        </div>
      </div>
    </dialog>
  )
}
