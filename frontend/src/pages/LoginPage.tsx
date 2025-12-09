import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Mail, Lock, User, Calendar, AlertCircle, Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "../components/ui/alert";

const LoginPage = () => {
  const [activeTab, setActiveTab] = useState("login");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const { login, register, error, clearError, loading } = useAuth();
  const navigate = useNavigate();

  const validateLoginForm = (data: { email: string; password: string }) => {
    const errors: Record<string, string> = {};

    if (!data.email) {
      errors.email = "Email é obrigatório";
    } else if (!/\S+@\S+\.\S+/.test(data.email)) {
      errors.email = "Email inválido";
    }

    if (!data.password) {
      errors.password = "Senha é obrigatória";
    }

    return errors;
  };

  const validateRegisterForm = (data: {
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
    birthDate: string;
  }) => {
    const errors: Record<string, string> = {};

    if (!data.fullName.trim()) {
      errors.fullName = "Nome completo é obrigatório";
    }

    if (!data.email) {
      errors.email = "Email é obrigatório";
    } else if (!/\S+@\S+\.\S+/.test(data.email)) {
      errors.email = "Email inválido";
    }

    if (!data.password) {
      errors.password = "Senha é obrigatória";
    } else if (data.password.length < 6) {
      errors.password = "Senha deve ter pelo menos 6 caracteres";
    }

    if (data.password !== data.confirmPassword) {
      errors.confirmPassword = "As senhas não coincidem";
    }

    if (!data.birthDate) {
      errors.birthDate = "Data de nascimento é obrigatória";
    } else {
      const birthDate = new Date(data.birthDate);
      const today = new Date();
      if (birthDate > today) {
        errors.birthDate = "Data não pode ser no futuro";
      }
    }

    return errors;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    const formData = new FormData(e.target as HTMLFormElement);
    const loginData = {
      email: formData.get("login-email") as string,
      password: formData.get("login-password") as string,
    };

    const errors = validateLoginForm(loginData);
    setFormErrors(errors);

    if (Object.keys(errors).length === 0) {
      try {
        await login(loginData);
        navigate("/");
      } catch (err) {
      }
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    const formData = new FormData(e.target as HTMLFormElement);
    const registerData = {
      fullName: formData.get("register-name") as string,
      email: formData.get("register-email") as string,
      password: formData.get("register-password") as string,
      confirmPassword: formData.get("register-confirm-password") as string,
      birthDate: formData.get("register-birthdate") as string,
    };

    const errors = validateRegisterForm(registerData);
    setFormErrors(errors);

    if (Object.keys(errors).length === 0) {
      try {
        await register({
          fullName: registerData.fullName,
          email: registerData.email,
          password: registerData.password,
          birthDate: registerData.birthDate,
        });
        navigate("/");
      } catch (err) {
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b mx-auto from-blue-50 to-gray-100 p-4 md:p-8">
      <div className="mb-8 mx-auto text-center">
        <div className="flex items-center gap-2 mb-2 mx-auto justify-center">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
            Previsão do Tempo Inteligente
          </h1>
        </div>
        <p className="text-gray-600">
          Dados climáticos precisos para <strong>Ferraz de Vasconcelos, SP</strong>.
          Faça login para acessar insights avançados e previsões personalizadas.
        </p>
        <div className="mt-2 text-sm text-gray-500">
          {new Date().toLocaleDateString('pt-BR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })} | {new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>

      <Card className="border-2 border-orange-100 shadow-xl sticky top-8 mx-auto w-full max-w-md">
        <CardHeader className="bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-t-lg">
          <CardTitle>Acesso Exclusivo</CardTitle>
          <CardDescription className="text-orange-100">
            Faça login para desbloquear recursos avançados
          </CardDescription>
        </CardHeader>

        <CardContent className="p-6">
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="register">Registro</TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="space-y-4 pt-4">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-email" className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Email
                  </Label>
                  <Input
                    id="login-email"
                    name="login-email"
                    type="email"
                    placeholder="seu@email.com"
                    required
                    className={formErrors.email ? "border-red-500" : ""}
                  />
                  {formErrors.email && (
                    <p className="text-sm text-red-500">{formErrors.email}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="login-password" className="flex items-center gap-2">
                    <Lock className="h-4 w-4" />
                    Senha
                  </Label>
                  <Input
                    id="login-password"
                    name="login-password"
                    type="password"
                    placeholder="••••••••"
                    required
                    className={formErrors.password ? "border-red-500" : ""}
                  />
                  {formErrors.password && (
                    <p className="text-sm text-red-500">{formErrors.password}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Entrando...
                    </>
                  ) : (
                    "Entrar"
                  )}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register" className="space-y-4 pt-4">
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="register-name" className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Nome Completo
                  </Label>
                  <Input
                    id="register-name"
                    name="register-name"
                    type="text"
                    placeholder="Seu nome"
                    required
                    className={formErrors.fullName ? "border-red-500" : ""}
                  />
                  {formErrors.fullName && (
                    <p className="text-sm text-red-500">{formErrors.fullName}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="register-email" className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Email
                  </Label>
                  <Input
                    id="register-email"
                    name="register-email"
                    type="email"
                    placeholder="seu@email.com"
                    required
                    className={formErrors.email ? "border-red-500" : ""}
                  />
                  {formErrors.email && (
                    <p className="text-sm text-red-500">{formErrors.email}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="register-password" className="flex items-center gap-2">
                    <Lock className="h-4 w-4" />
                    Senha
                  </Label>
                  <Input
                    id="register-password"
                    name="register-password"
                    type="password"
                    placeholder="••••••••"
                    required
                    className={formErrors.password ? "border-red-500" : ""}
                  />
                  {formErrors.password && (
                    <p className="text-sm text-red-500">{formErrors.password}</p>
                  )}
                  <p className="text-xs text-gray-500">Mínimo 6 caracteres</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="register-confirm-password" className="flex items-center gap-2">
                    <Lock className="h-4 w-4" />
                    Confirmar Senha
                  </Label>
                  <Input
                    id="register-confirm-password"
                    name="register-confirm-password"
                    type="password"
                    placeholder="••••••••"
                    required
                    className={formErrors.confirmPassword ? "border-red-500" : ""}
                  />
                  {formErrors.confirmPassword && (
                    <p className="text-sm text-red-500">{formErrors.confirmPassword}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="register-birthdate" className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Data de Nascimento
                  </Label>
                  <Input
                    id="register-birthdate"
                    name="register-birthdate"
                    type="date"
                    required
                    className={formErrors.birthDate ? "border-red-500" : ""}
                  />
                  {formErrors.birthDate && (
                    <p className="text-sm text-red-500">{formErrors.birthDate}</p>
                  )}
                </div>

                <div className="flex items-start space-x-2">
                  <Input
                    id="terms"
                    name="terms"
                    type="checkbox"
                    className="w-4 h-4 mt-1"
                    required
                  />
                  <Label htmlFor="terms" className="text-sm">
                    Aceito os <a href="#" className="text-orange-600 hover:underline">Termos de Serviço</a> e <a href="#" className="text-orange-600 hover:underline">Política de Privacidade</a>
                  </Label>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Criando conta...
                    </>
                  ) : (
                    "Criar Conta"
                  )}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>

        <CardFooter className="bg-gray-50 border-t p-4">
          <p className="text-sm text-center text-gray-600 w-full">
            {activeTab === "login" ? (
              <>Não tem conta? <button onClick={() => setActiveTab("register")} className="text-orange-600 hover:underline font-medium">Cadastre-se gratuitamente</button></>
            ) : (
              <>Já tem conta? <button onClick={() => setActiveTab("login")} className="text-orange-600 hover:underline font-medium">Faça login</button></>
            )}
          </p>
        </CardFooter>
      </Card>
    </div>
  );
};

export default LoginPage;