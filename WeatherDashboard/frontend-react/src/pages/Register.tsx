import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { registerUser, login } from '@/lib/auth';

interface RegisterPageProps {
  onRegisterSuccess: () => void;
  onGoToLogin: () => void;
}

export function RegisterPage({ onRegisterSuccess, onGoToLogin }: RegisterPageProps) {
  const [email, setEmail] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await registerUser(email, password, nickname);
      await login(email, password);
      onRegisterSuccess();
    } catch (err: any) {
      const raw = err?.message ?? err;

      try {
        const parsed =
          typeof raw === 'string' ? JSON.parse(raw) : raw;

        const msg = Array.isArray(parsed?.message)
          ? parsed.message.join('\n')
          : parsed?.message;

        if (typeof msg === 'string' && msg.length > 0) {
          if (
            msg.includes('password must be longer than or equal to 6 characters')
          ) {
            setError('A senha deve ter pelo menos 6 caracteres.');
          } else if (
            msg.includes('Email already in use')
          ) {
            setError('E-mail já cadastrado.');
          } else { 
            setError(msg);
          }
        } else {
          setError('Falha ao cadastrar');
        }
      } catch {
        // se não for JSON
        if (typeof raw === 'string') {
          setError(raw);
        } else {
          setError('Falha ao cadastrar');
        }
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <Card className="w-full max-w-md bg-slate-950/80 border-slate-800">
        <CardHeader>
          <CardTitle className="text-center text-slate-50">
            Criar conta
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
                Apelido
              </label>
              <Input
                type="text"
                value={nickname}
                onChange={e => setNickname(e.target.value)}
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
              {loading ? 'Cadastrando...' : 'Cadastrar'}
            </Button>
          </form>

          <div className="mt-4 text-center text-xs text-slate-400">
            Já é cadastrado?{' '}
            <button
              type="button"
              onClick={onGoToLogin}
              className="text-sky-400 hover:underline"
            >
              Faça login
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}