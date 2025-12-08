import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { authService } from "../services/auth.service";
import { AuthLayout } from "../layouts/AuthLayout";
import { LoginForm } from "../components/login/LoginForm";
import { DemoCredentials } from "../components/login/DemoCredentials";
import { loginSchema, type LoginFormData } from "../lib/validations";
import { formatApiError } from "../utils/errorHandler";
import { toast } from 'sonner';

export function LoginPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setError("");
    setLoading(true);

    try {
      const response = await authService.login(data);
      localStorage.setItem("token", response.access_token);
      localStorage.setItem("user", JSON.stringify(response.user));
      toast.success('Login realizado!', {
        description: `Bem-vindo, ${response.user.name}!`,
      });
      navigate("/dashboard");
    } catch (err) {
      const errorMessage = formatApiError(err);
      setError(errorMessage);
      toast.error('Erro ao fazer login', {
        description: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Bem-vindo de volta"
      subtitle="Digite seu email e senha para acessar sua conta"
      showHero={true}
    >
      <div className="space-y-6">
        <LoginForm
          register={register}
          errors={errors}
          showPassword={showPassword}
          error={error}
          loading={loading}
          onTogglePassword={() => setShowPassword(!showPassword)}
          onSubmit={handleSubmit(onSubmit)}
        />

        <DemoCredentials />

        <div className="text-center pt-2">
          <p className="text-sm text-gray-600">
            Não tem uma conta?{' '}
            <Link to="/register" className="text-blue-600 hover:text-blue-700 font-medium">
              Criar conta
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
}
