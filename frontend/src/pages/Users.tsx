import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { Input } from '../components/ui/input'
import { Button } from '../components/ui/button'

type User = { _id: string; email: string; role: string }

function Users() {
  const [users, setUsers] = useState<User[]>([])
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('user')

  const load = () => api.get('/users').then(r => setUsers(r.data))
  useEffect(() => { load() }, [])

  const create = async () => {
    await api.post('/users', { email, password, role })
    setEmail(''); setPassword(''); setRole('user')
    load()
  }

  const remove = async (id: string) => { await api.delete(`/users/${id}`); load() }

  return (
    <div className="grid gap-6">
      <div className="bg-white p-4 rounded shadow">
        <div className="font-semibold mb-3">Criar usuário</div>
        <div className="flex gap-2">
          <Input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
          <Input placeholder="Senha" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
          <select className="border rounded px-3 py-2" value={role} onChange={e=>setRole(e.target.value)}>
            <option value="user">user</option>
            <option value="admin">admin</option>
          </select>
          <Button onClick={create}>Salvar</Button>
        </div>
      </div>

      <div className="bg-white p-4 rounded shadow">
        <div className="font-semibold mb-3">Usuários</div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left">
                <th className="p-2">Email</th>
                <th className="p-2">Role</th>
                <th className="p-2">Ações</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} className="border-t">
                  <td className="p-2">{u.email}</td>
                  <td className="p-2">{u.role}</td>
                  <td className="p-2"><Button variant="destructive" onClick={() => remove(u._id)}>Excluir</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
export default Users

