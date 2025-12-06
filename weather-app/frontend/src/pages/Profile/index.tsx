import { useState, useEffect } from 'react'
import { getCurrentUserId } from '@/lib/auth'
import { getUserById, updateUser, deleteUser } from '@/services/user.service'
import { useAuthStore } from '@/store/auth'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import type { User, UpdateUserRequest } from '@/@types'
import Sidebar from '@/components/sidebar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { UserCircle, Trash2 } from 'lucide-react'

const updateUserSchema = z.object({
  name: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres').optional(),
  email: z.string().email('Email inválido').optional(),
  password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres').optional().or(z.literal('')),
})

export default function Profile() {
  const navigate = useNavigate()
  const logout = useAuthStore((state) => state.logout)
  const userId = getCurrentUserId()

  const [user, setUser] = useState<User | null>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const fetchUser = async () => {
    if (!userId) return

    try {
      const userData = await getUserById(userId)
      setUser(userData)
      setName(userData.name)
      setEmail(userData.email)
    } catch (err: any) {
      setError('Erro ao carregar perfil')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchUser()
  }, [userId])

  const handleUpdate = async () => {
    if (!userId || !user) return

    setError('')
    setSuccess(false)
    setUpdating(true)

    try {
      const data: UpdateUserRequest = {}
      if (name !== user.name) data.name = name
      if (email !== user.email) data.email = email
      if (password) data.password = password

      console.log('========== FRONTEND DEBUG ==========')
      console.log('1️⃣ Dados do formulário:')
      console.log('   - name:', name)
      console.log('   - email:', email)
      console.log('   - password:', password)
      console.log('   - password.length:', password.length)
      console.log('')
      console.log('2️⃣ Dados do usuário atual:')
      console.log('   - user.name:', user.name)
      console.log('   - user.email:', user.email)
      console.log('')
      console.log('3️⃣ Dados que vou enviar:')
      console.log('   - data:', JSON.stringify(data, null, 2))
      console.log('')

      const validation = updateUserSchema.safeParse(data)
      
      console.log('4️⃣ Validação Frontend (Zod):')
      console.log('   - success:', validation.success)
      
      if (!validation.success) {
        console.log('   - ❌ ERRO:', validation.error.errors)
        setError(validation.error.errors[0].message)
        setUpdating(false)
        return
      }
      
      console.log('   - ✅ PASSOU na validação frontend')
      console.log('')

      if (Object.keys(data).length === 0) {
        setError('Nenhuma alteração detectada')
        setUpdating(false)
        return
      }

      console.log('5️⃣ Enviando para backend...')
      console.log('   - URL: /users/' + userId)
      console.log('   - Payload:', JSON.stringify(data, null, 2))
      console.log('')

      const response = await updateUser(userId, data)
      
      console.log('6️⃣ ✅ SUCESSO! Resposta:', response)

      await fetchUser()
      setSuccess(true)
      setPassword('')
      setTimeout(() => setSuccess(false), 3000)
    } catch (err: any) {
      console.log('========== ERRO ==========')
      console.log('7️⃣ ❌ Erro capturado:')
      console.log('   - err:', err)
      console.log('   - err.response:', err.response)
      console.log('   - err.response.data:', err.response?.data)
      console.log('   - err.response.status:', err.response?.status)
      console.log('   - err.message:', err.message)
      console.log('')
      
      const errorMessage = err.response?.data?.message 
        || err.response?.data?.error
        || JSON.stringify(err.response?.data)
        || err.message 
        || 'Erro ao atualizar perfil'
      
      console.log('8️⃣ Mensagem de erro final:', errorMessage)
      setError(errorMessage)
    } finally {
      setUpdating(false)
    }
  }

  const handleDelete = async () => {
    if (!userId) return

    setDeleting(true)

    try {
      await deleteUser(userId)
      logout()
      navigate('/login')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao deletar conta')
      setShowDeleteDialog(false)
    } finally {
      setDeleting(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleUpdate()
  }

  if (!userId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <Alert variant="destructive">
          <AlertDescription>Erro ao carregar perfil</AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Sidebar />

      <div className="flex-1">
        <main className="p-8">
          <div className="mx-auto max-w-2xl">
            <div className="mb-8">
              <h1 className="text-4xl font-black text-zinc-950 dark:text-zinc-50">Meu Perfil</h1>
              <p className="mt-2 text-zinc-500 dark:text-zinc-400">
                Gerencie suas informações pessoais
              </p>
            </div>

            {isLoading ? (
              <Skeleton className="h-96 w-full bg-zinc-200 dark:bg-zinc-800" />
            ) : (
              <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <div className="rounded-full bg-zinc-100 p-4 dark:bg-zinc-800">
                      <UserCircle className="h-12 w-12 text-zinc-600 dark:text-zinc-400" />
                    </div>
                    <div>
                      <CardTitle className="text-zinc-950 dark:text-zinc-50">
                        {user?.name}
                      </CardTitle>
                      <CardDescription className="text-zinc-600 dark:text-zinc-400">
                        {user?.email}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <form onSubmit={handleSubmit}>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-zinc-950 dark:text-zinc-50">
                        Nome
                      </Label>
                      <Input
                        id="name"
                        type="text"
                        placeholder="Nome completo"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled={updating}
                        className="border-zinc-200 bg-white text-zinc-950 placeholder:text-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-zinc-950 dark:text-zinc-50">
                        Email
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="seu@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={updating}
                        className="border-zinc-200 bg-white text-zinc-950 placeholder:text-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password" className="text-zinc-950 dark:text-zinc-50">
                        Nova Senha (opcional)
                      </Label>
                      <Input
                        id="password"
                        type="password"
                        placeholder="Deixe em branco para não alterar"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={updating}
                        className="border-zinc-200 bg-white text-zinc-950 placeholder:text-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                      />
                    </div>

                    {error && (
                      <Alert variant="destructive">
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    )}

                    {success && (
                      <Alert className="border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-200">
                        <AlertDescription>
                          Perfil atualizado com sucesso!
                        </AlertDescription>
                      </Alert>
                    )}
                  </CardContent>

                  <CardFooter>
                    <Button
                      type="submit"
                      className="w-full bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
                      disabled={updating}
                    >
                      {updating ? 'Salvando...' : 'Salvar Alterações'}
                    </Button>
                  </CardFooter>
                </form>

                <div className="border-t border-zinc-200 px-6 py-4 dark:border-zinc-800">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      Conta criada em: {new Date(user?.createdAt || '').toLocaleDateString('pt-BR')}
                    </p>
                    <Button
                      onClick={() => setShowDeleteDialog(true)}
                      variant="destructive"
                      size="sm"
                      disabled={deleting}
                      className="text-zinc-950 cursor-pointer px-3 py-2 hover:bg-zinc-200 dark:hover:bg-zinc-800 dark:text-zinc-50"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      {deleting ? 'Deletando...' : 'Deletar Conta'}
                    </Button>
                  </div>
                </div>
              </Card>
            )}
          </div>
        </main>
      </div>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-zinc-950 dark:text-zinc-50">
              Você tem certeza absoluta?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-zinc-600 dark:text-zinc-400">
              Esta ação <strong>NÃO PODE</strong> ser desfeita. Isso irá deletar permanentemente sua conta{' '}
              <strong>{user?.email}</strong> e remover todos os seus dados dos nossos servidores.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-zinc-200 text-zinc-950 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-800">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              Sim, deletar minha conta
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
