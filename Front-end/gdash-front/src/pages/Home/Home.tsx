import { Link } from "react-router-dom";
import { TypeAnimation } from "react-type-animation";

export default function Home() {
  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">

      {/* Vídeo de fundo */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover opacity-100 blur-sm"
      >
        <source src="/video/tempo.mp4" type="video/mp4" />
      </video>

      {/* Overlay escuro para manter a cor principal */}
      <div className="absolute inset-0 bg-slate-900/70"></div>

      {/* Conteúdo */}
      <div className="relative max-w-3xl text-center space-y-10 px-6">
          <h1 className="text-6xl font-bold text-white leading-tight">
          Bem-vindo ao{" "}
          <span className="text-orange-400">
            <TypeAnimation
              sequence={[
                "GDASH",
                3000,
                "",
                800,
              ]}
              speed={50}
              cursor={true}
              repeat={Infinity}
            />
          </span>
        </h1>

        <p className="text-lg text-slate-300 max-w-2xl mx-auto">
          A plataforma moderna para acompanhar dados climáticos em tempo real,
          visualizar métricas e explorar informações com inteligência.
        </p>

        <div className="flex justify-center gap-6 pt-4">
          <Link
            to="/login"
            className="px-8 py-3 rounded-xl text-white bg-orange-600
                       hover:bg-orange-500 transition text-lg font-medium shadow-lg"
          >
            Entrar
          </Link>

          <Link
            to="/explorer"
            className="px-8 py-3 rounded-xl border border-orange-400 text-orange-400
                       hover:bg-orange-400 hover:text-slate-900 transition text-lg font-medium"
          >
            Explorar
          </Link>
          
        </div>
      </div>

    </div>
  );
}
