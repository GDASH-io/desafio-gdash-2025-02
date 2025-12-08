import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { login } from "@/services/auth.services";
import { useNavigate } from "@tanstack/react-router";

const LoginSchema = z.object({
  email: z.string(),
  password: z.string(),
});

type LoginSchema = z.infer<typeof LoginSchema>;

export const LoginForm = ({
  className,
  ...props
}: React.ComponentProps<"form">) => {
  const { register, handleSubmit } = useForm<LoginSchema>({
    resolver: zodResolver(LoginSchema),
  });
  const navigate = useNavigate();

  const handleLogin = async (data: LoginSchema) => {
    try {
      const res = await login(data.email, data.password);

      if (res.data.acessToken) {
        localStorage.setItem("token", res.data.acessToken);
        navigate({ to: "/dashboard" });
      }
    } catch (err: any) {
      console.log(err); // isso é o que você postou
      console.log(err.response.data.message); // "Invalid credentials"
      console.log(err.response.status); // 401
    }
  };

  return (
    <form
      onSubmit={handleSubmit(handleLogin)}
      className={cn("flex flex-col gap-6", className)}
      {...props}
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Login to your account</h1>
          <p className="text-muted-foreground text-sm text-balance">
            Enter your email below to login to your account
          </p>
        </div>
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            placeholder="m@example.com"
            {...register("email")}
            required
          />
        </Field>
        <Field>
          <div className="flex items-center">
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <a
              href="#"
              className="ml-auto text-sm underline-offset-4 hover:underline"
            >
              Forgot your password?
            </a>
          </div>
          <Input
            id="password"
            type="password"
            {...register("password")}
            required
          />
        </Field>
        <Field>
          <Button type="submit">Login</Button>
        </Field>

        <Field>
          <FieldDescription className="text-center">
            Don&apos;t have an account?{" "}
            <a href="#" className="underline underline-offset-4">
              Sign up
            </a>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  );
};
