import type { User } from "@/_types/user";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/ky";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export function SignIn() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [error, setError] = useState(false)

  async function handleSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();

    const formData = new FormData(ev.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
      await api.post("auth/sign-in", {
        json: { email, password },
        credentials: "include"
      });

      // const { token } = await signInResponse.json();

      const user = await api.get("auth/me").json<User>();
      setUser(user);
      navigate("/dashboard");
    } catch (error) {
      console.log(error);
      setError(true);
    }
  }

  return (
    <div className="flex items-center justify-center h-screen">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Entre na sua conta</CardTitle>
          <CardDescription>
            Coloque seu email abaixo para acessar sua conta
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            {error && (
              <Card className="bg-destructive/20 mb-6">
                <CardHeader>
                  <CardTitle className="text-destructive/90">Credenciais inválidas</CardTitle>
                  <CardDescription className="text-destructive/70">E-mail ou senha incorreto.</CardDescription>
                </CardHeader>
              </Card>
            )}
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                />
              </div>
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">Senha</Label>
                  <a
                    href="#"
                    className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                  >
                    Esqueceu a senha?
                  </a>
                </div>
                <Input id="password" name="password" type="password" required />
              </div>
              <Button type="submit" className="w-full cursor-pointer">
                Entrar
              </Button>
            </div>
          </form>
        </CardContent>
        <CardFooter className="block">
          <p className="text-sm text-muted-foreground">Ainda não possui uma conta?</p>
          <a href="/auth/sign-up"className="text-sm underline">Criar conta</a>
        </CardFooter>
      </Card>
    </div>
  )
}