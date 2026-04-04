import axios from "axios";
import { ArrowRight, Loader2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

interface Props {
  onSwitchMode: () => void;
}

function ObsInput({
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <div className="space-y-1.5">
      <label
        className="text-[11px] font-bold uppercase tracking-widest"
        style={{ color: "#bacac5" }}
      >
        {label}
      </label>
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

export function SignupForm({ onSwitchMode }: Props) {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMsg("");
    try {
      await axios.post("http://localhost:3000/api/users", {
        name,
        email,
        password,
      });
      setSuccessMsg("Conta criada com sucesso! Entrando...");
      const loginResponse = await axios.post(
        "http://localhost:3000/api/auth/login",
        { email, password },
      );
      const { access_token } = loginResponse.data;
      localStorage.setItem("token", access_token);
      setTimeout(() => navigate("/dashboard"), 1500);
    } catch (err: any) {
      setError(
        err.response?.status === 409
          ? "Este email já está cadastrado."
          : "Erro ao criar conta. Tente novamente.",
      );
    } finally {
      if (!successMsg) setLoading(false);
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
          Crie seu <span style={{ color: "#57f1db" }}>acesso</span>
        </h2>
        <p className="text-sm font-medium" style={{ color: "#bacac5" }}>
          Preencha os dados para começar.
        </p>
      </div>

      <form onSubmit={handleSignup} className="space-y-5">
        <ObsInput
          label="Nome completo"
          type="text"
          placeholder="Seu nome"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <ObsInput
          label="E-mail corporativo"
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

        {successMsg && (
          <div
            className="p-3 text-xs font-bold rounded-xl flex items-center gap-2"
            style={{
              background: "rgba(87,241,219,0.08)",
              border: "1px solid rgba(87,241,219,0.20)",
              color: "#57f1db",
            }}
          >
            <Loader2 className="h-4 w-4 animate-spin" />
            {successMsg}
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
              Criar conta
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
          Já tem uma conta?{" "}
          <button
            type="button"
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
            Voltar para login
          </button>
        </p>
      </div>
    </div>
  );
}
