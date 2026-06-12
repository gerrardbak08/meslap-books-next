'use client'
import { useEffect, useState } from 'react'

interface ToastProps {
  message: string
  duration?: number
  onDone?: () => void
}

export function Toast({ message, duration = 1800, onDone }: ToastProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!message) return
    setVisible(true)
    const t = setTimeout(() => {
      setVisible(false)
      onDone?.()
    }, duration)
    return () => clearTimeout(t)
  }, [message, duration, onDone])

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 'calc(env(safe-area-inset-bottom) + 80px)',
        left: '50%',
        transform: `translateX(-50%) translateY(${visible ? '0' : '12px'})`,
        background: 'var(--ink)',
        color: 'var(--bg)',
        fontSize: 13,
        fontWeight: 600,
        padding: '10px 20px',
        borderRadius: 22,
        whiteSpace: 'nowrap',
        opacity: visible ? 1 : 0,
        transition: 'opacity .22s, transform .22s',
        pointerEvents: 'none',
        zIndex: 9000,
      }}
      dangerouslySetInnerHTML={{ __html: message }}
    />
  )
}
