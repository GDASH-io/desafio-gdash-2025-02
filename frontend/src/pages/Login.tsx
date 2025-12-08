import { useState } from 'react'
import { api } from '../lib/api'
import { useNavigate } from 'react-router-dom'
import { Input } from '../components/ui/input'
import { Button } from '../components/ui/button'

function Login() {
  const [email, setEmail] = useState('admin@example.com')
  const [password, setPassword] = useState('123456')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const { data } = await api.post('/auth/login', { email, password })
      localStorage.setItem('token', data.access_token)
      navigate('/')
    } catch (err) {
      setError('Falha no login')
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen">
      <form onSubmit={submit} className="bg-white p-6 rounded shadow w-80 flex flex-col gap-3">
        <div className="text-lg font-semibold">Entrar</div>
        {error && <div className="text-red-600 text-sm">{error}</div>}
        <Input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <Input placeholder="Senha" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <Button type="submit">Login</Button>
      </form>
    </div>
  )
}
export default Login

