export function Header() {
  return (
    <div className="flex px-4 py-3 justify-between border-b border-muted">
      <h1 className="text-xl font-semibold text-foreground tracking-tight">Desafio <span className="text-chart-2 font-bold">GDASH</span></h1>

      <div className="flex gap-2 items-center">
        <span className="text-lg font-semibold">Fulano</span>
        <div className="size-8 rounded-full bg-gray-400" />
      </div>
    </div>
  )
}