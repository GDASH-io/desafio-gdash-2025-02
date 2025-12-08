import React, { useState } from "react";
import { Field, FieldGroup, FieldLabel, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { showToast } from "@/utils/showToast";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/authContext";
import { EyeOff, Eye } from "lucide-react";

const RegisterPage: React.FC = () => {
  const [email, setEmail] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { register } = useAuth();

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    console.log(email, password, name);
    if (!validateRegisterFields()) {
      return;
    }

    try {
      const data = { email, name, password };
      await register(data);

      showToast("Usuário registrado com sucesso! Você pode fazer login.", true);
      navigate("/");

      setEmail("");
      setName("");
      setPassword("");
    } catch (error) {
      let errorMessage = "Ocorreu um erro desconhecido ao registrar.";
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      showToast(errorMessage, false);
    }
  }

  function validateRegisterFields(): boolean {
    if (!email) {
      showToast("O campo e-mail precisa ser preenchido.", false);
      return false;
    }

    if (!name) {
      showToast("O campo nome de usuário precisa ser preenchido", false);
      return false;
    }

    if (!password) {
      showToast("O campo senha precisa ser preenchido.", false);
      return false;
    }

    if (password.length < 6) {
      showToast("A senha deve ter pelo menos 6 caracteres.", false);
      return false;
    }
    return true;
  }

  return (
    <div className="w-full h-screen flex justify-center items-center flex-col gap-4">
      <form
        onSubmit={handleRegister}
        className="w-1/2 max-w-xl h-fit p-4 border rounded-lg flex justify-center items-center flex-col gap-4"
      >
        <h1 className="text-2xl font-bold">Crie sua conta</h1>
        <FieldSet className="w-full">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="email">E-mail</FieldLabel>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Digite seu e-mail"
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="username">Nome de Usuário</FieldLabel>{" "}
              <Input
                id="username"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Escolha um nome de usuário"
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="password">Senha</FieldLabel>
              <div className="relative">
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
          Registrar
        </Button>

        <p className="text-gray-500">
          Possui conta?{" "}
          <a href="/" className="text-blue-400 hover:underline">
            Entre aqui
          </a>
        </p>
      </form>
    </div>
  );
};

export default RegisterPage;
