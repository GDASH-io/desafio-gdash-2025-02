import axios from "axios";
import { ArrowRight, Loader2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

type LoginFormProps = {
  onSwitchMode: () => void;
};

/* ── Input estilizado para o tema escuro ── */
function ObsInput({
  label,
  right,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  right?: React.ReactNode;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label
          className="text-[11px] font-bold uppercase tracking-widest"
          style={{ color: "#bacac5" }}
        >
          {label}
        </label>
        {right}
      </div>
      <input
        {...props}
        onFocus={(e) => {
          setFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          props.onBlur?.(e);
        }}
        className="w-full h-12 px-4 text-sm rounded-lg outline-none transition-all"
        style={{
          background: "#0b1326",
          border: `1px solid ${focused ? "#57f1db" : "rgba(60,74,70,0.40)"}`,
          color: "#dae2fd",
          boxShadow: focused ? "0 0 0 3px rgba(87,241,219,0.08)" : "none",
        }}
      />
    </div>
  );
}

export function LoginForm({ onSwitchMode }: LoginFormProps) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("123456");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await axios.post(
        "http://localhost:3000/api/auth/login",
        { email, password },
      );
      const { access_token } = response.data;
      localStorage.setItem("token", access_token);
      navigate("/dashboard");
    } catch {
      setError("Credenciais de acesso incorretas ou inexistentes.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full space-y-8">
      {/* Header */}
      <div className="space-y-1">
        <h2
          className="text-3xl font-bold tracking-tight"
          style={{
            fontFamily: "Plus Jakarta Sans, sans-serif",
            color: "#dae2fd",
          }}
        >
          Acesse o <span style={{ color: "#57f1db" }}>Portal</span>
        </h2>
        <p className="text-sm font-medium" style={{ color: "#bacac5" }}>
          Insira suas credenciais para monitoramento em tempo real.
        </p>
      </div>

      <form onSubmit={handleLogin} className="space-y-5">
        <ObsInput
          label="E-mail Corporativo"
          type="email"
          placeholder="nome@vortex.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <ObsInput
          label="Senha"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          right={
            <a
              href="#"
              className="text-xs font-bold transition-colors"
              style={{ color: "#57f1db" }}
            >
              Recuperar acesso
            </a>
          }
        />

        {error && (
          <div
            className="p-3 text-xs font-bold rounded-xl"
            style={{
              background: "rgba(255,180,171,0.10)",
              border: "1px solid rgba(255,180,171,0.20)",
              color: "#ffb4ab",
            }}
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full h-12 text-sm font-bold rounded-lg flex items-center justify-center gap-2 active:scale-[0.98] transition-all group"
          style={{
            background: loading
              ? "rgba(87,241,219,0.50)"
              : "linear-gradient(135deg, #57f1db, #2dd4bf)",
            color: "#003731",
            boxShadow: "0 8px 24px rgba(87,241,219,0.15)",
          }}
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              Entrar na plataforma
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </form>

      {/* Footer */}
      <div
        className="pt-6 text-center"
        style={{ borderTop: "1px solid rgba(60,74,70,0.20)" }}
      >
        <p className="text-sm" style={{ color: "#bacac5" }}>
          Ainda não tem uma conta?{" "}
          <button
            onClick={onSwitchMode}
            className="font-bold transition-colors"
            style={{ color: "#dae2fd" }}
            onMouseEnter={(e) =>
              ((e.currentTarget as HTMLButtonElement).style.color = "#57f1db")
            }
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLButtonElement).style.color = "#dae2fd")
            }
          >
            Solicitar acesso agora
          </button>
        </p>
      </div>
    </div>
  );
}
