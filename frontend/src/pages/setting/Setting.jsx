import React, { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/store/auth.store'
import { changePassword, deleteAccount } from '@/api/auth.api'
import { getPosts, createPost } from '@/api/post.api'
import { CATEGORY_OPTIONS } from '@/constants/category'
import Toast from '@/components/ui/Toast'
import PagesHeader from '@/components/layouts/PagesHeader'
import './Setting.scss'

const Setting = () => {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [toast, setToast] = useState({ message: '', type: 'error' })
  const [isBackingUp, setIsBackingUp] = useState(false)

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const showToast = (message, type = 'error') => {
    setToast({ message: '', type })
    setTimeout(() => setToast({ message, type }), 10)
  }
  const handlePwChange = (e) => {
    const { name, value } = e.target
    setPwForm((prev) => ({ ...prev, [name]: value }))
  }

  const handlePasswordSubmit = async () => {
    if (!pwForm.currentPassword.trim()) return showToast('현재 비밀번호를 입력하세요')
    if (!pwForm.newPassword.trim()) return showToast('새 비밀번호를 입력하세요')
    if (pwForm.newPassword.length < 6) return showToast('새 비밀번호를 6자 이상 입력하세요')
    if (pwForm.newPassword !== pwForm.confirmPassword) return showToast('새 비밀번호가 일치하지 않습니다')
    try {
      await changePassword({
        currentPassword: pwForm.currentPassword,
        password: pwForm.newPassword
      })
      showToast('비밀번호가 변경되었습니다', 'success')
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      showToast(err.message || '비밀번호 변경에 실패했습니다')
    }
  }

  const handleDeleteAccount = async () => {
    try {
      await deleteAccount()
      logout()
      navigate('/login', { replace: true })
    } catch (err) {
      showToast(err.message || '회원 탈퇴에 실패했습니다')
    }
  }

  const getCategoryLabel = (value) => {
    const found = CATEGORY_OPTIONS.find((opt) => opt.value === value)
    return found ? found.label : value
  }

  const downloadFile = (content, filename, type) => {
    const blob = new Blob([content], { type })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  const [isRestoring, setIsRestoring] = useState(false)
  const restoreInputRef = useRef(null)
  const [restoreResult, setRestoreResult] = useState(null)

  const CATEGORY_LABEL_TO_VALUE = {
    '일상': 'DAILY', '취미': 'HOBBY', '여행': 'TRAVEL',
    '업무': 'WORK', '공부': 'STUDY', '기타': 'ETC'
  }

  const handleRestoreClick = () => {
    restoreInputRef.current?.click()
  }

  const handleRestoreFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setIsRestoring(true)
      setRestoreResult(null)
      const text = await file.text()
      const json = JSON.parse(text)
      const posts = json.posts || []
      if (posts.length === 0) {
        showToast('읽을 수 있는 게시글이 없습니다')
        return
      }
      let success = 0
      let fail = 0
      for (const post of posts) {
        try {
          const catValue = CATEGORY_LABEL_TO_VALUE[post.category] || 'DAILY'
          const tags = (post.tags || []).map(t => typeof t === 'string' ? t : t.label).filter(Boolean)
          await createPost({
            category: catValue,
            title: post.title || '',
            content: post.content || '',
            imageUrl: post.imageUrl || null,
            tags
          })
          success++
        } catch {
          fail++
        }
      }
      setRestoreResult({ success, fail, total: posts.length })
      showToast(`${success}개 복원 성공` + (fail > 0 ? `, ${fail}개 실패` : ''), 'success')
    } catch (err) {
      showToast('JSON 파일을 읽는 데 실패했습니다')
    } finally {
      setIsRestoring(false)
      e.target.value = ''
    }
  }

  const handleBackupJSON = async () => {
    try {
      setIsBackingUp(true)
      const response = await getPosts()
      const posts = Array.isArray(response) ? response : Array.isArray(response?.data) ? response.data : []
      const data = {
        exportDate: new Date().toISOString(),
        app: '하루조각.',
        version: '1.0.0',
        totalPosts: posts.length,
        posts: posts.map((p) => ({
          id: p.id,
          category: getCategoryLabel(p.category),
          title: p.title,
          content: p.content,
          tags: p.tags || [],
          imageUrl: p.imageUrl || null,
          createdAt: p.createdAt || null
        }))
      }
      const today = new Date().toISOString().slice(0, 10)
      downloadFile(JSON.stringify(data, null, 2), `하루조각_백업_${today}.json`, 'application/json')
      showToast(`${posts.length}개 게시글을 JSON으로 저장했습니다`, 'success')
    } catch (err) {
      showToast('백업에 실패했습니다')
    } finally {
      setIsBackingUp(false)
    }
  }

  // ★ 꼼수 없는 완벽한 순정 브라우저 렌더링 방식 ★
  const handleBackupPDF = async () => {
    try {
      setIsBackingUp(true)
      const response = await fetch('http://localhost:8080/pdf/export', {
        method: 'GET',
        credentials: 'include'
      })
      if (!response.ok) throw new Error('PDF 생성 실패')
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = '하루조각-다이어리.pdf'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      setTimeout(() => URL.revokeObjectURL(url), 3000)
      showToast('PDF 다운로드 완료!', 'success')
    } catch (err) {
      showToast('PDF 생성에 실패했습니다')
    } finally {
      setIsBackingUp(false)
    }
  }

  return (
    <section className="page setting-section">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'error' })} />
      <div className="inner">
        <PagesHeader
          title="설정"
          buttonText="뒤로가기"
          onClick={() => navigate(-1)}
          buttonClass="back"
        />

        {/* 데이터 복원 */}
        <div className="setting-card">
          <h3 className="setting-card__title">데이터 복원</h3>
          <p className="setting-card__desc">백업한 JSON 파일로 게시글을 복원합니다</p>
          <div className="setting-card__body">
            <input
              type="file"
              accept=".json"
              ref={restoreInputRef}
              onChange={handleRestoreFile}
              style={{ display: 'none' }}
            />
            <div className="setting-backup-item">
              <div className="setting-backup-item__icon">📄</div>
              <div className="setting-backup-item__info">
                <strong>JSON 파일 가져오기</strong>
                <span>이전에 백업한 JSON 파일로 게시글 복원</span>
              </div>
              <button
                className="setting-btn setting-btn--outline"
                onClick={handleRestoreClick}
                disabled={isRestoring}
              >
                {isRestoring ? '복원 중...' : '파일 선택'}
              </button>
            </div>
            {restoreResult && (
              <div className="setting-restore-result">
                <span>✓ {restoreResult.success}개 복원됨</span>
                {restoreResult.fail > 0 && <span style={{ color: '#d9534f' }}> / {restoreResult.fail}개 실패</span>}
              </div>
            )}
          </div>
        </div>

        {/* 데이터 백업 */}
        <div className="setting-card">
          <h3 className="setting-card__title">데이터 백업</h3>
          <p className="setting-card__desc">내 게시글을 파일로 저장해 보관하세요</p>
          <div className="setting-card__body">
            <div className="setting-backup-row">
              <div className="setting-backup-item">
                <div className="setting-backup-item__icon">{'{ }'}</div>
                <div className="setting-backup-item__info">
                  <strong>JSON 형식</strong>
                  <span>데이터 보존용 · 구조화된 형식</span>
                </div>
                <button
                  className="setting-btn setting-btn--outline"
                  onClick={handleBackupJSON}
                  disabled={isBackingUp}
                >
                  {isBackingUp ? '저장 중...' : '다운로드'}
                </button>
              </div>
              <div className="setting-backup-item">
                <div className="setting-backup-item__icon">📄</div>
                <div className="setting-backup-item__info">
                  <strong>PDF 형식</strong>
                  <span>노트 디자인 그대로 저장</span>
                </div>
                <button
                  className="setting-btn setting-btn--outline"
                  onClick={handleBackupPDF}
                  disabled={isBackingUp}
                >
                  {isBackingUp ? '저장 중...' : '다운로드'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 비밀번호 변경 */}
        <div className="setting-card">
          <h3 className="setting-card__title">비밀번호 변경</h3>
          <p className="setting-card__desc">안전한 비밀번호로 변경해주세요</p>
          <div className="setting-card__body">
            <div className="setting-field">
              <label>현재 비밀번호</label>
              <input
                type="password"
                name="currentPassword"
                value={pwForm.currentPassword}
                onChange={handlePwChange}
                placeholder="현재 비밀번호를 입력하세요"
              />
            </div>
            <div className="setting-field">
              <label>새 비밀번호</label>
              <input
                type="password"
                name="newPassword"
                value={pwForm.newPassword}
                onChange={handlePwChange}
                placeholder="새 비밀번호 (6자 이상)"
              />
            </div>
            <div className="setting-field">
              <label>새 비밀번호 확인</label>
              <input
                type="password"
                name="confirmPassword"
                value={pwForm.confirmPassword}
                onChange={handlePwChange}
                placeholder="새 비밀번호를 다시 입력하세요"
              />
            </div>
            <button className="setting-btn setting-btn--primary" onClick={handlePasswordSubmit}>
              비밀번호 변경
            </button>
          </div>
        </div>

        {/* 회원 탈퇴 */}
        <div className="setting-card setting-card--danger">
          <h3 className="setting-card__title">회원 탈퇴</h3>
          <p className="setting-card__desc">탈퇴 시 모든 데이터가 삭제되며 복구할 수 없습니다</p>
          <div className="setting-card__body">
            {!showDeleteConfirm ? (
              <button
                className="setting-btn setting-btn--danger"
                onClick={() => setShowDeleteConfirm(true)}
              >
                회원 탈퇴하기
              </button>
            ) : (
              <div className="setting-delete-confirm">
                <p className="setting-delete-confirm__text">
                  정말 탈퇴하시겠습니까? 이 작업은 되돌릴 수 없습니다.
                </p>
                <div className="setting-delete-confirm__btns">
                  <button
                    className="setting-btn setting-btn--cancel"
                    onClick={() => setShowDeleteConfirm(false)}
                  >
                    취소
                  </button>
                  <button
                    className="setting-btn setting-btn--danger-confirm"
                    onClick={handleDeleteAccount}
                  >
                    탈퇴 확인
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 앱 정보 */}
        <div className="setting-card">
          <h3 className="setting-card__title">앱 정보</h3>
          <div className="setting-card__body">
            <div className="setting-info">
              <div className="setting-info__row">
                <span className="setting-info__label">앱 이름</span>
                <span className="setting-info__value">하루조각.</span>
              </div>
              <div className="setting-info__row">
                <span className="setting-info__label">버전</span>
                <span className="setting-info__value">1.0.0</span>
              </div>
              <div className="setting-info__row">
                <span className="setting-info__label">설명</span>
                <span className="setting-info__value">하루하루를 조각처럼 기록하는 개인 다이어리</span>
              </div>
              <div className="setting-info__row">
                <span className="setting-info__label">기술 스택</span>
                <span className="setting-info__value">React + Spring Boot</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  )
}

export default Setting