import { BarChart3, Cpu, Zap } from "lucide-react";
import { useState } from "react";
import { LoginForm } from "../components/auth/LoginForm";
import { SignupForm } from "../components/auth/SignupForm";

export function Login() {
  const [isRegister, setIsRegister] = useState(false);

  return (
    <div
      className="min-h-screen grid grid-cols-1 lg:grid-cols-12 font-sans"
      style={{ background: "#0b1326", color: "#dae2fd" }}
    >
      {/* ── Lado Esquerdo — Branding ───────────────────── */}
      <div
        className="relative hidden lg:flex lg:col-span-7 flex-col justify-between p-16 overflow-hidden"
        style={{ background: "#131b2e" }}
      >
        {/* Ambient glow */}
        <div
          className="absolute -top-24 -left-24 w-96 h-96 rounded-full pointer-events-none"
          style={{
            background: "rgba(87,241,219,0.06)",
            filter: "blur(120px)",
          }}
        />
        <div
          className="absolute top-1/2 -right-24 w-64 h-64 rounded-full pointer-events-none"
          style={{
            background: "rgba(87,241,219,0.04)",
            filter: "blur(100px)",
          }}
        />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-2">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, #57f1db, #2dd4bf)",
              boxShadow: "0 4px 16px rgba(87,241,219,0.20)",
            }}
          >
            <Zap className="h-5 w-5" style={{ color: "#003731" }} />
          </div>
          <span
            className="text-2xl font-black tracking-tighter"
            style={{
              fontFamily: "Plus Jakarta Sans, sans-serif",
              color: "#dae2fd",
            }}
          >
            VORTEX{" "}
            <span style={{ color: "#57f1db", fontWeight: 300 }}>DATA</span>
          </span>
        </div>

        {/* Hero text */}
        <div className="relative z-10 max-w-xl">
          <h2
            className="text-5xl font-bold tracking-tight leading-[1.1]"
            style={{
              fontFamily: "Plus Jakarta Sans, sans-serif",
              color: "#dae2fd",
            }}
          >
            Previsão climática com <br />
            <span style={{ color: "#57f1db" }}>precisão cirúrgica.</span>
          </h2>
          <p
            className="mt-6 text-lg leading-relaxed"
            style={{ color: "#bacac5" }}
          >
            Nossa arquitetura distribuída em{" "}
            <span
              style={{
                color: "#dae2fd",
                borderBottom: "1px solid rgba(87,241,219,0.40)",
              }}
            >
              Go & Python
            </span>{" "}
            processa terabytes de dados meteorológicos para decisões em tempo
            real.
          </p>

          {/* Feature cards */}
          <div className="grid grid-cols-2 gap-4 mt-12">
            {[
              {
                icon: (
                  <Cpu
                    className="h-5 w-5 shrink-0"
                    style={{ color: "#57f1db" }}
                  />
                ),
                title: "Edge Computing",
                desc: "Baixa latência na ponta.",
              },
              {
                icon: (
                  <BarChart3
                    className="h-5 w-5 shrink-0"
                    style={{ color: "#57f1db" }}
                  />
                ),
                title: "Análise Preditiva",
                desc: "Modelos de ML avançados.",
              },
            ].map(({ icon, title, desc }) => (
              <div
                key={title}
                className="flex items-start gap-3 p-4 rounded-xl"
                style={{
                  background: "#222a3d",
                  border: "1px solid rgba(60,74,70,0.20)",
                }}
              >
                {icon}
                <div>
                  <p
                    className="text-sm font-semibold"
                    style={{ color: "#dae2fd" }}
                  >
                    {title}
                  </p>
                  <p className="text-xs" style={{ color: "#bacac5" }}>
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Status chip */}
        <div className="relative z-10">
          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium"
            style={{
              background: "rgba(87,241,219,0.08)",
              border: "1px solid rgba(87,241,219,0.20)",
              color: "#57f1db",
            }}
          >
            <div
              className="w-1.5 h-1.5 rounded-full live-pulse"
              style={{ background: "#57f1db" }}
            />
            Sistemas Operacionais: 100% Online
          </div>
        </div>
      </div>

      {/* ── Lado Direito — Formulário ───────────────────── */}
      <div
        className="lg:col-span-5 flex items-center justify-center p-6 sm:p-12"
        style={{ background: "#0b1326" }}
      >
        <div className="w-full max-w-[440px]">
          {/* Card do formulário */}
          <div
            className="p-8 sm:p-10"
            style={{
              background: "#171f33",
              borderRadius: "1.5rem",
              border: "1px solid rgba(60,74,70,0.20)",
              boxShadow: "0 20px 40px rgba(0,0,0,0.40)",
            }}
          >
            {isRegister ? (
              <SignupForm onSwitchMode={() => setIsRegister(false)} />
            ) : (
              <LoginForm onSwitchMode={() => setIsRegister(true)} />
            )}
          </div>

          <p className="mt-8 text-center text-xs" style={{ color: "#bacac5" }}>
            Ao acessar, você concorda com nossos <br />
            <a
              href="#"
              className="underline transition-colors"
              style={{ color: "#bacac5" }}
              onMouseEnter={(e) =>
                ((e.currentTarget as HTMLAnchorElement).style.color = "#57f1db")
              }
              onMouseLeave={(e) =>
                ((e.currentTarget as HTMLAnchorElement).style.color = "#bacac5")
              }
            >
              Termos de Serviço
            </a>{" "}
            e{" "}
            <a
              href="#"
              className="underline transition-colors"
              style={{ color: "#bacac5" }}
              onMouseEnter={(e) =>
                ((e.currentTarget as HTMLAnchorElement).style.color = "#57f1db")
              }
              onMouseLeave={(e) =>
                ((e.currentTarget as HTMLAnchorElement).style.color = "#bacac5")
              }
            >
              Privacidade
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
