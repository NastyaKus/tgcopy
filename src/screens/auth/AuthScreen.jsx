import { useState } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import './AuthScreen.css'

export default function AuthScreen() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [displayName, setDisplayName] = useState('')
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const isRegister = mode === 'register'

  const submit = async (e) => {
    e.preventDefault()
    setError('')

    const l = login.trim()
    if (!/^[a-zA-Z0-9_.]{3,}$/.test(l)) {
      return setError('Логин: минимум 3 символа, латиница/цифры/_.')
    }
    if (password.length < 6) {
      return setError('Пароль: минимум 6 символов')
    }
    if (isRegister && displayName.trim().length < 1) {
      return setError('Введите имя')
    }

    setBusy(true)
    try {
      if (isRegister) {
        await signUp(l, password, displayName)
      } else {
        await signIn(l, password)
      }
      // при успехе onAuthStateChange переключит экран
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  const switchMode = () => {
    setMode(isRegister ? 'login' : 'register')
    setError('')
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-logo">
          <span className="auth-logo-mark">e</span>
        </div>
        <h1 className="auth-title">ebagram</h1>
        <p className="auth-sub">
          {isRegister ? 'Создайте аккаунт' : 'Войдите в аккаунт'}
        </p>

        <form className="auth-form" onSubmit={submit}>
          {isRegister && (
            <input
              className="auth-input"
              placeholder="Ваше имя"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              autoComplete="name"
            />
          )}
          <input
            className="auth-input"
            placeholder="Логин"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
          />
          <input
            className="auth-input"
            type="password"
            placeholder="Пароль"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
          />

          {error && <div className="auth-error">{error}</div>}

          <button className="auth-submit" type="submit" disabled={busy}>
            {busy ? 'Подождите…' : isRegister ? 'Зарегистрироваться' : 'Войти'}
          </button>
        </form>

        <button className="auth-switch" onClick={switchMode} type="button">
          {isRegister
            ? 'Уже есть аккаунт? Войти'
            : 'Нет аккаунта? Зарегистрироваться'}
        </button>
      </div>
    </div>
  )
}
