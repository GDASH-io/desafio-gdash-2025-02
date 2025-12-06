import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '@/store/auth'
import { loginUser } from '@/services/auth.service'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Cloud } from 'lucide-react'

export default function Login() {
  const navigate = useNavigate()
  const login = useAuthStore((state) => state.login)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Preencha todos os campos')
      return
    }

    setError('')
    setLoading(true)

    try {
      const response = await loginUser({ email, password })
      login(response.access_token)
      navigate('/')
    } catch (err: any) {
      const status = err.response?.status
      
      if (status === 400 || status === 401) {
        setError('Email ou senha incorretos')
      } else {
        setError('Erro ao fazer login. Tente novamente.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleLogin()
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
      <div className="w-full max-w-md space-y-6">
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <CardHeader className="space-y-1">
            <div className="flex items-center justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-900 dark:bg-zinc-50">
                <Cloud className="h-8 w-8 text-zinc-50 dark:text-zinc-900" />
              </div>
            </div>
            <CardTitle className="text-center text-2xl font-black text-zinc-950 dark:text-zinc-50">
              Weather App
            </CardTitle>
            <CardDescription className="text-center text-zinc-600 dark:text-zinc-400">
              Entre com suas credenciais
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-zinc-950 dark:text-zinc-50">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  className="border-zinc-200 bg-white text-zinc-950 placeholder:text-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-zinc-950 dark:text-zinc-50">
                  Senha
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Sua senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="border-zinc-200 bg-white text-zinc-950 placeholder:text-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                />
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
            </CardContent>

            <CardFooter className="flex flex-col space-y-4">
              <Button
                type="submit"
                className="w-full bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
                disabled={loading}
              >
                {loading ? 'Entrando...' : 'Entrar'}
              </Button>

              <Link
                to="/register"
                className="text-center text-sm text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
              >
                Não tem uma conta? <strong>Criar conta</strong>
              </Link>
            </CardFooter>
          </form>
        </Card>

        <Card className="border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
          <CardContent className="pt-6">
            <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
              <strong>Credenciais de teste:</strong>
              <br />
              Email: admin@weather.com
              <br />
              Senha: admin123
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
