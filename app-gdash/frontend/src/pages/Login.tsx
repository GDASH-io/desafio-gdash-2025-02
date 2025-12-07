import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { authService } from '@/services/auth/auth.service';
import { Cloud } from 'lucide-react';
import { loginSchema, type LoginFormData } from '@/services/auth/auth.schema';
import { extractApiError } from '@/utils/validation';
import { ValidationError as YupValidationError } from 'yup';
import { toast } from '@/utils/toast';

export function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof LoginFormData, string>>>({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    setErrors({});
    setApiError('');
    setLoading(true);

    try {
      const formData = await loginSchema.validate({ email, password }, { abortEarly: false });
      
      const result = await authService.login(formData);
      toast.success('Login realizado com sucesso!', `Bem-vindo, ${result.user.name || result.user.email}!`);
      navigate('/dashboard');
    } catch (err: unknown) {
      if (err instanceof YupValidationError) {
        const validationError = err as YupValidationError;
        const fieldErrors: Partial<Record<keyof LoginFormData, string>> = {};
        validationError.inner.forEach((error: YupValidationError) => {
          const field = error.path as keyof LoginFormData;
          if (field) {
            fieldErrors[field] = error.message;
          }
        });
        setErrors(fieldErrors);
        toast.error('Erro de validação', 'Verifique os campos do formulário.');
      } else {
        const errorMessage = extractApiError(err);
        setApiError(errorMessage);
        toast.error('Erro ao fazer login', errorMessage);
      }
    } finally {
      setLoading(false);
    }
    return false;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <Cloud className="h-12 w-12 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold">GDash</CardTitle>
          <CardDescription>
            Faça login para acessar o Dashboard de Clima
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) {
                    setErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                className={errors.email ? 'border-destructive' : ''}
              />
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) {
                    setErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                className={errors.password ? 'border-destructive' : ''}
              />
              {errors.password && (
                <p className="text-sm text-destructive">{errors.password}</p>
              )}
            </div>
            {apiError && (
              <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                {apiError}
              </div>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

