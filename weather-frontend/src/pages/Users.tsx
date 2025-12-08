import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { userService } from "@/service/userService";
import UserTable from "@/components/UserTable";
import UserFormModal from "@/components/UserFormModal";
import { Plus } from "lucide-react";

interface User {
  _id?: string;
  name: string;
  email: string;
}

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [openModal, setOpenModal] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);

    const loadUsers = async () => {
    const { data } = await userService.list();
    setUsers(data);

    };


  const handleCreate = () => {
    setEditing(null);
    setOpenModal(true);
  };

  const handleSubmit = async (form: User & { password?: string }) => {
  if (editing?._id) {
    await userService.update(editing._id, form);
  } else {
    await userService.create(form);
  }
  setOpenModal(false);
  loadUsers();
};

  const handleDelete = async (id?: string) => {
  await userService.remove(id);
  loadUsers();
}

  const handleEdit = (user: User) => {
    setEditing(user);
    setOpenModal(true);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Usuários</h1>

        <Button onClick={handleCreate} className="bg-purple-700">
          <Plus className="mr-2 h-4 w-4" />
          Novo Usuário
        </Button>
      </div>

      <UserTable users={users} onEdit={handleEdit} onDelete={handleDelete} />

      <UserFormModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        onSubmit={handleSubmit} 
        user={editing}         
      />
    </div>
  );
}
