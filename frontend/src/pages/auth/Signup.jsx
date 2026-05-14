import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signup } from '@/api/auth.api'
import Toast from '@/components/ui/Toast'
import './Auth.scss'

const Signup = () => {
  const navigate = useNavigate()
  const [toast, setToast] = useState({ message: '', type: 'error' })
  const [isLoading, setIsLoading] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '', passwordConfirm: '', phone: '' })

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const showToast = (message, type = 'error') => {
    setToast({ message: '', type })
    setTimeout(() => setToast({ message, type }), 10)
  }

  const validateForm = () => {
    if (!form.name.trim()) return '이름을 입력하세요'
    if (!form.email.trim()) return '아이디를 입력하세요'
    if (!form.password.trim()) return '비밀번호를 입력하세요'
    if (form.password.length < 6) return '비밀번호를 6자 이상 입력하세요'
    if (form.password !== form.passwordConfirm) return '비밀번호가 일치하지 않습니다'
    if (!form.phone.trim()) return '전화번호를 입력하세요'
    return ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const msg = validateForm()
    if (msg) return showToast(msg)
    setIsLoading(true)
    try {
      await signup(form)
      showToast('회원가입이 완료되었습니다.', 'success')
      setTimeout(() => navigate('/login'), 1500)
    } catch (err) {
      showToast(err.message || '회원가입 중 오류가 발생했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'error' })} />
      <div className="auth-card-wrap">
        <div className="auth-title-tape"><span>회원가입.</span></div>
        <img className="auth-card-img" src="/images/login.png" alt="signup card" />
        <button className="auth-back-btn" onClick={() => navigate(-1)}>← 뒤로가기</button>
        <div className="auth-form-overlay signup">
          <form onSubmit={handleSubmit}>
            <div className="auth-field">
              <label>이름</label>
              <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="당신의 이름은?" />
            </div>
            <div className="auth-field">
              <label>아이디</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="누구의 하루인가요?" />
            </div>
            <div className="auth-field">
              <label>비밀번호</label>
              <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="당신만 아는 암호" />
            </div>
            <div className="auth-field">
              <label>비밀번호 확인</label>
              <input type="password" name="passwordConfirm" value={form.passwordConfirm} onChange={handleChange} placeholder="한 번 더 입력해주세요" />
            </div>
            <div className="auth-field">
              <label>전화번호</label>
              <input type="text" name="phone" value={form.phone} onChange={handleChange} placeholder="연락처를 입력해주세요" />
            </div>
            <button type="submit" style={{display:"none"}} />
          </form>
        </div>
        <div className="auth-buttons">
          <Link to="/login" className="auth-btn-wrapper">
            <img className="auth-btn-img" src="/images/button1.png" alt="로그인" />
            <span className="auth-btn-text">로그인.</span>
          </Link>
          <div className="auth-btn-wrapper login-btn-wrapper" onClick={handleSubmit} style={{ cursor: isLoading ? 'not-allowed' : 'pointer' }}>
            <img className="auth-btn-img" src="/images/button2.png" alt="회원가입" />
            <span className="auth-btn-text">회원가입.</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Signup
