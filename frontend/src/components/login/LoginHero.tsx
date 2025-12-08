export function LoginHero() {
  return (
    <div className="relative w-full h-full overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url(https://images.unsplash.com/photo-1601134467661-3d775b999c8b?q=80&w=2000&auto=format&fit=crop)"
        }}
      >
        <div className="absolute inset-0 bg-linear-to-b from-black/80 via-black/70 to-black/85" />
      </div>

      <div className="relative z-10 h-full flex flex-col justify-between text-center px-12 py-12">
        <div className="flex flex-col items-center">
          <h2 className="text-white text-2xl font-semibold tracking-wide opacity-90">
            GDASH Weather
          </h2>
        </div>

        <div className="flex flex-col items-center">
          <h1 className="max-w-2xl text-white font-bold leading-tight tracking-tight text-5xl lg:text-6xl mb-8 drop-shadow-2xl">
            Previsões climáticas
            <br />
            <span className="text-sky-300">precisas e inteligentes</span>
          </h1>

          <p className="max-w-xl text-white/80 text-lg leading-relaxed">
            Acompanhe o clima em tempo real com análises avançadas,
            previsões detalhadas e tecnologia otimizada para máxima precisão.
          </p>
        </div>

        <div className="text-white/50 text-sm">
          <p>Dados fornecidos pela Open-Meteo API</p>
          <p className="mt-2">© {new Date().getFullYear()} GDASH Weather</p>
        </div>
      </div>
    </div>
  );
}
