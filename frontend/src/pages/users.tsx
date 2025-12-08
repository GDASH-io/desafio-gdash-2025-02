import React, { useEffect, useState } from "react";
import { SidebarLayout } from "@/components/sidebarLayout";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  deleteUserById,
  getUsers,
  type GetusersData,
  type GetUsersResponse,
} from "@/services/usersService";
import { showToast } from "@/utils/showToast";
import { DeleteUserDialog } from "@/components/deleteUserDialog";

const UsersPage: React.FC = () => {
  const [userList, setUserList] = useState<GetusersData[] | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const result: GetUsersResponse = await getUsers();

        if (result.data) {
          setUserList(result.data);
        }
      } catch (error) {
        let errorMessage = "Ocorreu um erro desconhecido ao carregar usuários.";

        if (error instanceof Error) {
          errorMessage = error.message;
        }

        showToast(errorMessage, false);
        setUserList([]);
      }
    };

    fetchUsers();
  }, []);

  async function handleDeleteUser(id: string) {
    const userToDelete = userList?.find((user) => user._id === id);
    const userName = userToDelete?.name || "este usuário";

    try {
      await deleteUserById(id);

      setUserList((prevList) => {
        if (!prevList) return [];
        return prevList.filter((user) => user._id !== id);
      });

      showToast(`Usuário ${userName} excluído com sucesso!`, true);
    } catch (error) {
      let errorMessage = "Ocorreu um erro ao excluir o usuário.";

      if (error instanceof Error) {
        errorMessage = error.message;
      }

      showToast(errorMessage, false);
    }
  }

  if (!userList || userList.length === 0) {
    return (
      <SidebarLayout pageTitle="Usuários">
        <p>Nenhum usuário encontrado ou erro ao carregar.</p>
      </SidebarLayout>
    );
  }

  return (
    <SidebarLayout pageTitle="Usuários">
      <Table>
        <TableCaption>Lista de todos os usuários cadastrados.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px] px-4">ID</TableHead>
            <TableHead className="px-4">Nome</TableHead>
            <TableHead className="px-4">Email</TableHead>
            <TableHead className="px-4 flex justify-end items-center">
              Ação
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {userList.map((user) => (
            <TableRow key={user._id}>
              <TableCell className="font-medium px-4">{user._id}</TableCell>
              <TableCell className="px-4">{user.name}</TableCell>
              <TableCell className="px-4">{user.email}</TableCell>

              <TableCell className="px-4 flex justify-end items-center">
                <DeleteUserDialog
                  userId={user._id}
                  userName={user.name}
                  onConfirm={handleDeleteUser}
                ></DeleteUserDialog>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={3} className="px-4">
              Total de Usuários
            </TableCell>
            <TableCell className="text-right px-4">{userList.length}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </SidebarLayout>
  );
};

export default UsersPage;
