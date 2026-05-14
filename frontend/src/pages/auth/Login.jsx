import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { login as loginApi } from '@/api/auth.api'
import { useAuth } from '@/store/auth.store'
import Toast from '@/components/ui/Toast'
import './Auth.scss'

const Login = () => {
  const navigate = useNavigate()
  const { login, isReady, isAuthed } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [toast, setToast] = useState({ message: '', type: 'error' })
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const showToast = (message, type = 'error') => {
    setToast({ message: '', type })
    setTimeout(() => setToast({ message, type }), 10)
  }

  const handleKakaoLogin = () => {
    window.location.href = 'http://localhost:8080/api/auth/kakao'
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email.trim()) return showToast('아이디를 입력해주세요')
    if (!form.password.trim()) return showToast('비밀번호를 입력해주세요')
    try {
      setIsLoading(true)
      const data = await loginApi({ email: form.email.trim(), password: form.password })
      login(data)
      navigate('/app')
    } catch (err) {
      showToast(err.message || '로그인에 실패했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  if (isReady && isAuthed) return <Navigate to="/app" replace />

  return (
    <div className="auth-page">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'error' })} />
      <div className="auth-card-wrap">
        <div className="auth-title-tape"><span>로그인.</span></div>
        <img className="auth-card-img" src="/images/login.png" alt="login card" />
        <button className="auth-back-btn" onClick={() => navigate(-1)}>← 뒤로가기</button>
        <div className="auth-form-overlay">
          <form onSubmit={handleSubmit}>
            <div className="auth-field">
              <label>아이디</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="누구의 하루인가요?" />
            </div>
            <div className="auth-field">
              <label>비밀번호</label>
              <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="당신만 아는 암호" />
            </div>
            <div className="auth-find"><span>아이디 / 비밀번호 찾기</span></div>
            <div className="auth-kakao-divider"><span>또는</span></div>
            <button type="button" className="auth-kakao-btn" onClick={handleKakaoLogin}>카카오로 시작하기</button>
            <button type="submit" style={{display:"none"}} />
          </form>
        </div>
        <div className="auth-buttons">
          <Link to="/signup" className="auth-btn-wrapper">
            <img className="auth-btn-img" src="/images/button1.png" alt="회원가입" />
            <span className="auth-btn-text">회원가입.</span>
          </Link>
          <div className="auth-btn-wrapper login-btn-wrapper" onClick={handleSubmit} style={{ cursor: isLoading ? 'not-allowed' : 'pointer' }}>
            <img className="auth-btn-img" src="/images/button2.png" alt="로그인" />
            <span className="auth-btn-text">로그인.</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
