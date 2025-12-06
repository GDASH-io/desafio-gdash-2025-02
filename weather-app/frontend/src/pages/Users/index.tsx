import { useState, useEffect } from 'react'
import { getUsers } from '@/services/user.service'
import type { User } from '@/@types'
import Sidebar from '@/components/sidebar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Users as UsersIcon, Mail, Calendar, ChevronLeft, ChevronRight } from 'lucide-react'

const USERS_PER_PAGE = 20

export default function Users() {
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)

  const fetchUsers = async () => {
    try {
      const data = await getUsers()
      setUsers(data)
    } catch (error) {
      console.error('Erro ao buscar usuários:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const totalPages = Math.ceil(users.length / USERS_PER_PAGE)
  const startIndex = (currentPage - 1) * USERS_PER_PAGE
  const endIndex = startIndex + USERS_PER_PAGE
  const currentUsers = users.slice(startIndex, endIndex)

  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1))
  }

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
  }

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Sidebar />

      <div className="flex-1">
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-4xl font-black text-zinc-950 dark:text-zinc-50">Usuários</h1>
            <p className="mt-2 text-zinc-500 dark:text-zinc-400">
              {users.length} usuário(s) cadastrado(s) no sistema
            </p>
          </div>

          {isLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="h-48 w-full bg-zinc-200 dark:bg-zinc-800" />
              ))}
            </div>
          ) : currentUsers && currentUsers.length > 0 ? (
            <>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {currentUsers.map((user) => (
                  <Card key={user.id} className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-3 text-zinc-950 dark:text-zinc-50">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800">
                          <UsersIcon className="h-6 w-6 text-zinc-600 dark:text-zinc-400" />
                        </div>
                        <span className="truncate">{user.name}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                        <Mail className="h-4 w-4 flex-shrink-0" />
                        <span className="truncate">{user.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                        <Calendar className="h-4 w-4 flex-shrink-0" />
                        <span>
                          Membro desde{' '}
                          {new Date(user.createdAt).toLocaleDateString('pt-BR', {
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-4">
                  <Button
                    onClick={handlePrevPage}
                    disabled={currentPage === 1}
                    variant="outline"
                    className="border-zinc-200 text-zinc-950 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-800"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Anterior
                  </Button>

                  <span className="text-sm text-zinc-600 dark:text-zinc-400">
                    Página {currentPage} de {totalPages}
                  </span>

                  <Button
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages}
                    variant="outline"
                    className="border-zinc-200 text-zinc-950 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-800"
                  >
                    Próxima
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          ) : (
            <Alert className="border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
              <AlertDescription className="text-zinc-950 dark:text-zinc-50">
                Nenhum usuário encontrado
              </AlertDescription>
            </Alert>
          )}
        </main>
      </div>
    </div>
  )
}
