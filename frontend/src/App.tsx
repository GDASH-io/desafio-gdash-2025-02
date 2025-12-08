import { Outlet, Link, useNavigate } from 'react-router-dom'

function App() {
  const navigate = useNavigate()
  const logout = () => { localStorage.removeItem('token'); navigate('/login') }
  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between px-6 py-4 bg-white shadow">
        <div className="font-semibold">GDash</div>
        <nav className="flex gap-4">
          <Link to="/" className="hover:underline">Dashboard</Link>
          <Link to="/users" className="hover:underline">Usuários</Link>
          <button className="px-3 py-1 rounded bg-gray-200" onClick={logout}>Sair</button>
        </nav>
      </header>
      <main className="p-6">
        <Outlet />
      </main>
    </div>
  )
}
export default App

