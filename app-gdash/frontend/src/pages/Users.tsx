import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usersService } from '@/services/users/users.service';
import { type User, type CreateUserFormData, type UpdateUserFormData } from '@/services/users/users.schema';
import { toast } from '@/utils/toast';
import { RefreshCw, Plus, Users as UsersIcon, ArrowLeft, Cloud } from 'lucide-react';
import { UsersTable } from '@/components/users/UsersTable';
import { UserFormDialog } from '@/components/users/UserFormDialog';
import { DeleteUserDialog } from '@/components/users/DeleteUserDialog';

export function Users() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await usersService.findAll();
      setUsers(data);
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
      toast.error('Erro ao carregar usuários', 'Não foi possível carregar a lista de usuários.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateDialog = () => {
    setSelectedUser(null);
    setIsDialogOpen(true);
  };

  const handleOpenEditDialog = (user: User) => {
    setSelectedUser(user);
    setIsDialogOpen(true);
  };

  const handleOpenDeleteDialog = (user: User) => {
    setSelectedUser(user);
    setIsDeleteDialogOpen(true);
  };

  const handleSubmit = async (data: CreateUserFormData | UpdateUserFormData) => {
    try {
      if (selectedUser) {
        await usersService.update(selectedUser._id, data);
        toast.success('Usuário atualizado', 'O usuário foi atualizado com sucesso.');
      } else {
        await usersService.create(data as CreateUserFormData);
        toast.success('Usuário criado', 'O usuário foi criado com sucesso.');
      }
      loadUsers();
    } catch (error) {
      console.error('Erro ao salvar usuário:', error);
      toast.error('Erro ao salvar usuário', 'Não foi possível salvar o usuário.');
      throw error;
    }
  };

  const handleDelete = async () => {
    if (!selectedUser) return;

    try {
      await usersService.remove(selectedUser._id);
      toast.success('Usuário removido', 'O usuário foi removido com sucesso.');
      setSelectedUser(null);
      loadUsers();
    } catch (error) {
      console.error('Erro ao remover usuário:', error);
      toast.error('Erro ao remover usuário', 'Não foi possível remover o usuário.');
      throw error;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Carregando usuários...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cloud className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">GDash</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar ao Dashboard
            </Button>
          </div>
        </div>
      </header>
      <div className="container mx-auto max-w-6xl p-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UsersIcon className="h-6 w-6" />
                <CardTitle>Gerenciamento de Usuários</CardTitle>
              </div>
              <Button onClick={handleOpenCreateDialog}>
                <Plus className="h-4 w-4 mr-2" />
                Novo Usuário
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <UsersTable
              users={users}
              onEdit={handleOpenEditDialog}
              onDelete={handleOpenDeleteDialog}
            />
          </CardContent>
        </Card>
      </div>

      <UserFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        user={selectedUser}
        onSubmit={handleSubmit}
      />

      <DeleteUserDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        user={selectedUser}
        onConfirm={handleDelete}
      />
    </div>
  );
}
