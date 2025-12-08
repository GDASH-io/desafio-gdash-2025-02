import type React from "react"
import { useState } from "react"
import { Mail, Lock, Cloud } from "lucide-react"
import api from "../services/axios"
import { useNavigate } from "react-router-dom"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!email || !password) {
      setError("Preencha todos os campos")
      return
    }

    if (password.length < 6) {
      setError("Senha deve ter pelo menos 6 caracteres")
      return
    }
    setIsLoading(true)
    try {
      const response = await api.post('/auth/login', { email, password });
      const { access_token } = response.data;
      console.log("Redirecionando para", access_token);
        navigate(`/auth/callback?token=${access_token}`);
    } catch (error) {
      console.error(error);
      throw new Error('Erro ao fazer login');
    } finally {
      setIsLoading(false);
    }

  }

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-900 to-slate-900 flex items-center justify-center p-4 overflow-hidden">
   
      <div className="absolute top-0 right-0 w-96 h-96 bg-slate-500/20 rounded-full blur-3xl -z-10"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl -z-10"></div>

      <div className="w-full max-w-md">
      
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-12 h-12 bg-linear-to-br from-slate-400 to-blue-500 rounded-xl flex items-center justify-center shadow-lg">
              <Cloud className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-linear-to-r from-slate-400 to-blue-400 bg-clip-text text-transparent">
              GDash Weather
            </h1>
          </div>
          
        </div>

      
        <form onSubmit={handleSubmit} className="space-y-5">
          
          <div className="relative group">
            <div className="absolute inset-0 bg-linear-to-r from-slate-500/50 to-blue-500/50 rounded-lg blur opacity-0 group-hover:opacity-100 transition duration-300"></div>
            <div className="relative bg-slate-800 rounded-lg p-4 border border-slate-700">
              <label className="block text-xs font-semibold text-slate-300 mb-2">Email</label>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="bg-transparent text-white placeholder-slate-500 outline-none flex-1 text-sm"
                />
              </div>
            </div>
          </div>

         
          <div className="relative group">
            <div className="absolute inset-0 bg-linear-to-r from-slate-500/50 to-blue-500/50 rounded-lg blur opacity-0 group-hover:opacity-100 transition duration-300"></div>
            <div className="relative bg-slate-800 rounded-lg p-4 border border-slate-700">
              <label className="block text-xs font-semibold text-slate-300 mb-2">Senha</label>
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-blue-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="bg-transparent text-white placeholder-slate-500 outline-none flex-1 text-sm"
                />
              </div>
            </div>
          </div>

          
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm">{error}</div>
          )}

         
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-linear-to-r from-slate-500 to-blue-500 hover:from-slate-600 hover:to-blue-600 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition duration-300 shadow-lg transform hover:scale-105 active:scale-95"
          >
            {isLoading ? "Autenticando..." : "Entrar"}
          </button>
        </form>

       
        <div className="mt-8 p-4 bg-slate-800/50 rounded-lg border border-slate-700">
          <p className="text-slate-400 text-xs">
            <span className="text-slate-400 font-semibold">Demo:</span> Use qualquer email e senha com 6+ caracteres
          </p>
        </div>
      </div>
    </div>
  )
}
