import { useState, useEffect } from 'react'
import './Toast.scss'

const Toast = ({ message, type = 'error', onClose }) => {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (message) {
      setVisible(true)
      const timer = setTimeout(() => {
        setVisible(false)
        setTimeout(() => onClose && onClose(), 300)
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [message])

  if (!message) return null

  return (
    <div className={"toast toast--" + type + (visible ? ' toast--show' : '')}>
      <span>{message}</span>
    </div>
  )
}

export default Toast
