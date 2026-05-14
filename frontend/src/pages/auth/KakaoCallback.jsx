import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getMe } from '@/api/auth.api'
import { useAuth } from '@/store/auth.store'

const KakaoCallback = () => {
  const navigate = useNavigate()
  const { login } = useAuth()

  useEffect(() => {
    const fetchMe = async () => {
      try {
        const data = await getMe()
        login(data)
        navigate('/app', { replace: true })
      } catch {
        navigate('/login', { replace: true })
      }
    }
    fetchMe()
  }, [])

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      background: '#FDFCF6',
      fontFamily: '"RIDIBatang", serif',
      color: '#8D6E63',
      gap: '1rem'
    }}>
      <p style={{ fontSize: '1.2rem' }}>하루조각.</p>
      <p style={{ fontSize: '0.9rem' }}>카카오 로그인 처리 중...</p>
    </div>
  )
}

export default KakaoCallback
