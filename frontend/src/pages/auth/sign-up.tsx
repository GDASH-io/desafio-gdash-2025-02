import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/ky";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export function SignUp() {
  const navigate = useNavigate();
  const [error, setError] = useState(false);

  async function handleSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();

    const formData = new FormData(ev.currentTarget);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      await api.post("auth/sign-up", {
        json: {
          name,
          email,
          password
        }
      });

      navigate("/auth/sign-in")
    } catch (error) {
      console.log(error)
      setError(true)
    }
  }
  return (
    <div className="flex items-center justify-center h-screen">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Criar uma conta</CardTitle>
          <CardDescription>
            Vamos criar uma conta nova?
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            {error && (
              <Card className="bg-destructive/20 mb-6">
                <CardHeader>
                  <CardTitle className="text-destructive/90">Um erro aconteceu</CardTitle>
                  <CardDescription className="text-destructive/70">Tente novamente em alguns minutos.</CardDescription>
                </CardHeader>
              </Card>
            )}
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="email">Nome</Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="John Doe"
                  required
                />
              </div>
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
                <Label htmlFor="password">Senha</Label>
                <Input id="password" name="password" type="password" required />
              </div>
              <Button type="submit" className="w-full cursor-pointer">
                Criar
              </Button>
            </div>
          </form>
        </CardContent>
        <CardFooter className="block">
          <p className="text-sm text-muted-foreground">Já possui uma conta?</p>
          <a href="/auth/sign-in"className="text-sm underline">Acessar conta</a>
        </CardFooter>
      </Card>
    </div>
  )
}