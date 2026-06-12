'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function AuthForm() {
  const router = useRouter()
  const [mode, setMode] = useState<'signup' | 'login'>('signup')
  const [name,  setName]  = useState('')
  const [email, setEmail] = useState('')
  const [pw,    setPw]    = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const supabase = createClient()

  const handleSocial = async (provider: 'kakao' | 'google') => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
    if (error) setError(error.message)
  }

  const handleSubmit = async () => {
    if (!email || !pw || (mode === 'signup' && !name)) {
      setError('필요한 정보를 모두 입력해 주세요.')
      return
    }
    setLoading(true)
    setError('')
    if (mode === 'signup') {
      const { error } = await supabase.auth.signUp({
        email, password: pw,
        options: { data: { full_name: name } },
      })
      if (error) { setError(error.message); setLoading(false); return }
      setError('📧 이메일을 확인해 주세요. 인증 링크를 클릭하면 로그인됩니다.')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password: pw })
      if (error) { setError(error.message); setLoading(false); return }
      router.push('/shelf')
    }
    setLoading(false)
  }

  const inp = (value: string, onChange: (v: string) => void, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{
        width: '100%', padding: '14px 15px',
        border: '1px solid var(--line)', borderRadius: 12,
        background: 'var(--bg)', color: 'var(--ink)',
        fontFamily: 'var(--sans)', fontSize: 15, outline: 'none',
      }}
      {...props}
    />
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh', background: 'var(--bg)' }}>
      {/* 상단바 */}
      <div style={{ display: 'flex', alignItems: 'center', padding: 'calc(env(safe-area-inset-top) + 8px) 14px 8px', borderBottom: '1px solid var(--line)' }}>
        <button onClick={() => router.back()}
          style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'none', cursor: 'pointer', color: 'var(--ink2)' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        <span style={{ flex: 1, textAlign: 'center', fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>
          {mode === 'signup' ? '회원가입' : '로그인'}
        </span>
        <div style={{ width: 38 }} />
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '30px 30px 40px' }}>
        <p style={{ fontSize: 14, color: 'var(--ink2)', textAlign: 'center', marginBottom: 26, lineHeight: 1.6 }}>
          {mode === 'signup' ? '가입하면 모든 책을 바로 읽을 수 있어요.' : '다시 오신 걸 환영합니다.'}
        </p>

        {/* 소셜 로그인 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 8 }}>
          <button onClick={() => handleSocial('kakao')}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, width: '100%', padding: 14, border: 'none', borderRadius: 14, background: '#FEE500', color: '#191919', fontFamily: 'var(--sans)', fontSize: 14.5, fontWeight: 600, cursor: 'pointer' }}>
            <svg width="20" height="20" viewBox="0 0 24 24"><path d="M12 3C7.03 3 3 6.36 3 10.5c0 2.64 1.7 4.97 4.25 6.3L6.1 20.4a.35.35 0 0 0 .5.4l4.5-2.97c.29.03.59.07.9.07 4.97 0 9-3.36 9-7.4S16.97 3 12 3z" fill="#191919"/></svg>
            카카오로 계속하기
          </button>
          <button onClick={() => handleSocial('google')}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, width: '100%', padding: 14, border: '1.5px solid #E0E0E0', borderRadius: 14, background: '#fff', color: '#3C4043', fontFamily: 'var(--sans)', fontSize: 14.5, fontWeight: 600, cursor: 'pointer' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M21.8 12.2c0-.7-.1-1.3-.2-1.9H12v3.7h5.5c-.2 1.2-1 2.3-2.1 3v2.5h3.4c2-1.8 3-4.5 3-7.3z" fill="#4285F4"/><path d="M12 22c2.7 0 5-.9 6.7-2.4l-3.4-2.5c-.9.6-2 1-3.3 1-2.6 0-4.7-1.7-5.5-4H3v2.6C4.7 19.8 8.1 22 12 22z" fill="#34A853"/><path d="M6.5 14.1c-.2-.6-.3-1.3-.3-2.1s.1-1.4.3-2.1V7.3H3A9.9 9.9 0 0 0 2 12c0 1.6.4 3.1 1 4.7l3.5-2.6z" fill="#FBBC05"/><path d="M12 5.5c1.5 0 2.8.5 3.8 1.5l2.9-2.9C16.9 2.4 14.7 1.5 12 1.5 8.1 1.5 4.7 3.7 3 7.3L6.5 10c.8-2.4 2.9-4.5 5.5-4.5z" fill="#EA4335"/></svg>
            Google로 계속하기
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '16px 0 14px', color: 'var(--ink3)', fontSize: 12 }}>
          <span style={{ flex: 1, height: 1, background: 'var(--line)' }} />
          또는 이메일로
          <span style={{ flex: 1, height: 1, background: 'var(--line)' }} />
        </div>

        {/* 이름 (회원가입만) */}
        {mode === 'signup' && (
          <label style={{ display: 'block', marginBottom: 16 }}>
            <span style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--ink2)', marginBottom: 7 }}>이름</span>
            {inp(name, setName, { type: 'text', placeholder: '이름', autoComplete: 'name' })}
          </label>
        )}

        <label style={{ display: 'block', marginBottom: 16 }}>
          <span style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--ink2)', marginBottom: 7 }}>이메일</span>
          {inp(email, setEmail, { type: 'email', placeholder: 'you@example.com', autoComplete: 'email' })}
        </label>

        <label style={{ display: 'block', marginBottom: 16 }}>
          <span style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--ink2)', marginBottom: 7 }}>비밀번호</span>
          {inp(pw, setPw, { type: 'password', placeholder: '비밀번호', autoComplete: 'current-password' })}
        </label>

        {error && (
          <p style={{ fontSize: 12, color: error.startsWith('📧') ? 'var(--gold)' : '#C0392B', textAlign: 'center', marginBottom: 12, lineHeight: 1.5 }}>{error}</p>
        )}

        <button onClick={handleSubmit} disabled={loading}
          style={{ display: 'block', width: '100%', padding: 17, background: 'var(--ink)', color: 'var(--bg)', border: 'none', borderRadius: 14, fontFamily: 'var(--sans)', fontSize: 15, fontWeight: 600, cursor: loading ? 'wait' : 'pointer', marginTop: 10, opacity: loading ? .7 : 1 }}>
          {loading ? '처리 중…' : mode === 'signup' ? '가입하고 시작하기' : '로그인'}
        </button>

        <button onClick={() => setMode(m => m === 'signup' ? 'login' : 'signup')}
          style={{ display: 'block', width: '100%', padding: 12, background: 'none', border: 'none', color: 'var(--ink2)', fontFamily: 'var(--sans)', fontSize: 13, fontWeight: 500, cursor: 'pointer', marginTop: 4 }}>
          {mode === 'signup' ? '이미 계정이 있어요 · 로그인' : '계정이 없어요 · 회원가입'}
        </button>

        <p style={{ fontSize: 11, color: 'var(--ink3)', textAlign: 'center', marginTop: 18, lineHeight: 1.6 }}>
          ※ 카카오/구글 로그인은 Supabase 설정 후 활성화됩니다.
        </p>
      </div>
    </div>
  )
}
