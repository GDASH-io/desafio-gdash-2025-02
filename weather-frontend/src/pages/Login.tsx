import { useState } from "react";
import { api } from "../api/api";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import logo from "../img.png";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();

    try {
      const { data } = await api.post("auth/login", { email, password });

      localStorage.setItem("token", data.access_token);

      window.location.href = "/dashboard";
    } catch (err) {
      alert("Login inválido!");
    }
  }

  return (
    <Card className="w-full max-w-sm px-2 py-4 shadow-lg">
      <CardHeader>
        <div className="flex items-center gap-4">
          <img
            src={logo}
            alt="Haley"
            className="w-20 h-20 object-contain"
          />
          <div>
            <CardTitle>Faça login na sua conta.</CardTitle>
            <CardDescription>
              Insira seu email para acessar seu painel
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleLogin} className="flex flex-col gap-6">
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="admin@example.com"
              required
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <div className="flex items-center">
              <Label htmlFor="password">Password</Label>
              <a
                href="#"
                className="ml-auto text-sm text-purple-600 hover:underline"
              >
                Forgot password?
              </a>
            </div>

            <Input
              id="password"
              type="password"
              required
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <Button
            type="submit"
            className="w-full bg-purple-600 hover:bg-purple-700 text-white"
          >
            Login
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
