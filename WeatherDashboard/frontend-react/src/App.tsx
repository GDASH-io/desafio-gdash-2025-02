import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from '@/components/ui/card';
import { setAuthToken, getAuthToken } from '@/lib/api';
import { Dashboard } from '@/pages/Dashboard';
import { login } from '@/lib/auth';
import { RegisterPage } from '@/pages/Register';
import { setAuthUser } from '@/lib/auth';

type Screen = 'login' | 'register';

function App() {
  const [screen, setScreen] = useState<Screen>('login');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [token, setToken] = useState<string | null>(() => getAuthToken());

  useEffect(() => {
    if (token) {
      setAuthToken(token);
    }
  }, [token]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const data = await login(email, password);
      if (data.access_token) {
        setToken(data.access_token);
      } else {
        setError('Token não retornado pelo servidor.');
      }
    } catch (err: any) {
      const raw = err?.message ?? err;

      try {
        const parsed =
          typeof raw === 'string' ? JSON.parse(raw) : raw;

        if (parsed?.message === 'Invalid credentials') {
          setError('E-mail ou senha inválidos.');
        } else if (typeof parsed?.message === 'string') {
          setError(parsed.message);
        } else {
          setError('Falha ao entrar');
        }
      } catch {
        if (raw === 'Invalid credentials') {
          setError('E-mail ou senha inválidos.');
        } else if (typeof raw === 'string') {
          setError(raw);
        } else {
          setError('Falha ao entrar');
        }
      }
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    setToken(null);
    setAuthToken(null);
    setAuthUser(null);
  }

  if (token) {
    return <Dashboard onLogout={handleLogout} />;
  }

  if (screen === 'register') {
    return (
      <RegisterPage
        onRegisterSuccess={() => {
          const stored = getAuthToken();
          if (stored) {
            setToken(stored);
          } else {
            setScreen('login');
          }
        }}
        onGoToLogin={() => setScreen('login')}
      />
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <Card className="w-full max-w-md bg-slate-950/80 border-slate-800">
        <CardHeader>
          <CardTitle className="text-center text-slate-50">
            Relatório de Clima
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs mb-1 text-slate-300">
                E-mail
              </label>
              <Input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="bg-slate-900/80 border-slate-700 text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs mb-1 text-slate-300">
                Senha
              </label>
              <Input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="bg-slate-900/80 border-slate-700 text-slate-100"
              />
            </div>

            {error && (
              <p className="text-xs text-red-400 whitespace-pre-line">{error}</p>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-sky-500 to-blue-600 text-white"
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>

          <div className="mt-4 text-center text-xs text-slate-400">
            Ainda não tem conta?{' '}
            <button
              type="button"
              onClick={() => setScreen('register')}
              className="text-sky-400 hover:underline"
            >
              Cadastrar-se
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default App;