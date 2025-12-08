import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { useUser } from "@/state/user";
import { login } from "@/services/auth";
import { useMutation } from "@tanstack/react-query";
import { useFormik } from "formik";

const Login = () => {
  const navigate = useNavigate();
  const { setUser } = useUser();
  const { mutate, isPending } = useMutation({
    mutationFn: async (body: { username: string; password: string }) => {
      return await login(body);
    },
    onSuccess: (data) => {
      if (!data || !data.access_token || !data.user) {
        alert("Erro ao processar resposta do servidor.");
        return;
      }

      setUser(data);
      navigate("/dashboard");
    },
    onError: () => {
      alert("Telefone ou senha incorretos. Tente novamente.");
    },
  });

  const formik = useFormik({
    initialValues: {
      username: "",
      password: "",
    },
    onSubmit: (values) => {
      if (!values.username) {
        alert("Digite seu telefone");
        return;
      }
      if (!values.password) {
        alert("Digite sua senha");
        return;
      }
      mutate(values);
    },
  });

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-center">Weather Project</CardTitle>
          <p className="text-center text-sm text-gray-500">
            Faça seu login aqui para continuar
          </p>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={formik.handleSubmit}>
            <div>
              <label className="text-sm font-medium">Telefone</label>
              <Input
                id="username"
                type="tel"
                placeholder="Digite seu telefone"
                value={formik.values.username}
                onChange={formik.handleChange}
              />
            </div>

            <div>
              <label className="text-sm font-medium">Senha</label>
              <Input
                id="password"
                type="password"
                placeholder="Digite sua senha"
                value={formik.values.password}
                onChange={formik.handleChange}
              />
            </div>

            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? "Entrando..." : "Entrar"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
