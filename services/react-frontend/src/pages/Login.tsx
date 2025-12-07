import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/auth';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@gdash.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('🔐 Tentando fazer login...', { email });
      const response = await authService.login({ email, password });
      console.log('✅ Login bem-sucedido:', response);
      
      // Verificar se o token foi salvo
      const token = localStorage.getItem('token');
      console.log('💾 Token salvo:', token ? 'Sim' : 'Não');
      
      if (!token) {
        throw new Error('Token não foi salvo corretamente');
      }
      
      // Pequeno delay para garantir que o token foi salvo e o PrivateRoute pode verificar
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // Verificar novamente antes de navegar
      if (!authService.isAuthenticated()) {
        throw new Error('Autenticação falhou após salvar token');
      }
      
      // Navegar para o dashboard
      console.log('🚀 Navegando para o dashboard...');
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      console.error('❌ Erro no login:', err);
      console.error('❌ Detalhes do erro:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
        statusText: err.response?.statusText,
      });
      
      const errorMessage = err.response?.data?.message 
        || err.response?.data?.error 
        || err.message 
        || 'Erro ao fazer login. Verifique suas credenciais.';
      
      setError(errorMessage);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900">
      <div className="max-w-md w-full space-y-8 p-8 bg-gray-800 rounded-lg shadow-lg">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-white">
            GDASH Weather Monitoring
          </h2>
          <p className="mt-2 text-center text-sm text-gray-400">
            Faça login para acessar o dashboard
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded">
              {error}
            </div>
          )}
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-600 bg-gray-700 text-white rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="admin@gdash.com"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-300">
                Senha
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-600 bg-gray-700 text-white rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </div>
          <div className="text-center text-xs text-gray-500">
            <p>Usuário padrão: admin@gdash.com</p>
            <p>Senha: admin123</p>
          </div>
        </form>
      </div>
    </div>
  );
}

