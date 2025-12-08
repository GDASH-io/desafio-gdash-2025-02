import React, { useState } from "react";
import { Field, FieldGroup, FieldLabel, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/authContext";
import { useNavigate } from "react-router-dom";
import { showToast } from "@/utils/showToast";
import { EyeOff, Eye } from "lucide-react";

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);

  function validateLoginFields(): boolean {
    if (!email) {
      showToast("O campo e-mail precisa ser preenchido.", false);
      return false;
    }

    if (!password) {
      showToast("O campo senha precisa ser preenchido.", false);
      return false;
    }

    if (password.length < 6) {
      showToast("A senha deve ter pelo menos 8 caracteres.", false);
      return false;
    }

    return true;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validateLoginFields()) {
      return;
    }

    const data = {
      email,
      password,
    };

    try {
      const logged = await login(data);

      if (logged) {
        showToast("Login bem-sucedido!", true);

        setEmail("");
        setPassword("");
        navigate("/dashboard");
      }
    } catch (error) {
      let errorMessage = "Ocorreu um erro desconhecido durante o login.";

      if (error instanceof Error) {
        errorMessage = error.message;
      }

      showToast(errorMessage, false);
    }
  }

  return (
    <div className="w-full h-screen flex justify-center items-center flex-col gap-4">
      <form
        onSubmit={handleSubmit}
        className="w-1/2 max-w-xl h-fit p-4 border rounded-lg flex justify-center items-center flex-col gap-4"
      >
        <h1 className="text-2xl font-bold">Entre com sua conta</h1>
        <FieldSet className="w-full">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="username">E-mail</FieldLabel>
              <Input
                id="username"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Digite seu e-mail"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="password">Senha</FieldLabel>
              <div className="relative w-full">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Coloque sua senha"
                  className="pr-10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </Field>
          </FieldGroup>
        </FieldSet>

        <Button className="mt-4" type="submit">
          Entrar
        </Button>

        <p className="text-gray-500">
          Não tem conta ainda?{" "}
          <a href="/register" className="text-blue-400 hover:underline">
            Registre-se
          </a>
        </p>
      </form>
    </div>
  );
};

export default LoginPage;
