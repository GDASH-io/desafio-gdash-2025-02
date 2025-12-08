export function DemoCredentials() {
  return (
    <>
      <div className="relative my-8">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 bg-white text-slate-500">
            Credenciais de teste
          </span>
        </div>
      </div>

      <div className="space-y-3">
        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Email
            </span>
            <code className="text-sm text-slate-900 font-mono">
              admin@gdash.com
            </code>
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Senha
            </span>
            <code className="text-sm text-slate-900 font-mono">
              123456
            </code>
          </div>
        </div>
      </div>
    </>
  );
}
