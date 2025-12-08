import React, { useEffect, useState } from "react";
import { SidebarLayout } from "@/components/sidebarLayout";
import { FieldSet, FieldGroup, Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  fetchUserProfile,
  updateUserProfile,
  type updateUserData,
} from "@/services/usersService";
import { showToast } from "@/utils/showToast";
import userIcon from "../assets/iconUser.png";
import { useAuth } from "@/context/authContext";
import { UpdateUserDialog } from "@/components/updateUserDialog";
import { EyeOff, Eye } from "lucide-react";

const ProfilePage: React.FC = () => {
  const [userData, setUserData] = useState<updateUserData>({
    name: "",
    email: "",
    password: "",
  });

  const { user } = useAuth();

  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      const response = await fetchUserProfile();
      setUserData(response);
    };

    fetchUser();
  }, []);

  async function handleConfirmUpdate() {
    try {
      const updatedUserData: updateUserData = {};

      // Apenas atualiza os campos preenchidos
      const safeName = userData.name?.trim();
      if (safeName && safeName !== "") {
        updatedUserData.name = safeName;
      }

      const safeEmail = userData.email?.trim();
      if (safeEmail && safeEmail !== "") {
        updatedUserData.email = safeEmail;
      }

      if (password.trim() !== "") {
        updatedUserData.password = password;
      }

      if (Object.keys(updatedUserData).length === 0) {
        showToast("Nenhum dado foi alterado.", false);
        return;
      }

      await updateUserProfile(updatedUserData);

      showToast("Cadastro atualizado com sucesso!", true);
    } catch (error) {
      let errorMessage = "Ocorreu um erro desconhecido ao atualizar.";

      if (error instanceof Error) {
        errorMessage = error.message;
      }

      showToast(errorMessage, false);
    }
  }

  return (
    <SidebarLayout pageTitle="Perfil">
      <main className="w-full h-full flex justify-center items-center flex-col gap-4">
        <form
          className="w-1/2 max-w-xl h-fit p-4 border rounded-lg flex justify-center items-center flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            handleConfirmUpdate();
          }}
        >
          <img
            width={70}
            height={70}
            src={userIcon}
            alt="Imagem do usuário sem foto"
          />
          <h1 className="text-2xl font-bold">Atualize dados da sua conta</h1>
          <FieldSet className="w-full">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  value={userData.email}
                  onChange={(e) =>
                    setUserData((prev) => ({ ...prev, email: e.target.value }))
                  }
                />
              </Field>
            </FieldGroup>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="name">Nome de usuário</FieldLabel>
                <Input
                  id="name"
                  type="text"
                  value={userData.name}
                  onChange={(e) =>
                    setUserData((prev) => ({ ...prev, name: e.target.value }))
                  }
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="password">Senha</FieldLabel>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Digite sua nova senha"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </Field>
            </FieldGroup>
          </FieldSet>

          <UpdateUserDialog
            userId={user?.id ?? "Não encontrado"}
            userName={userData?.name ?? "Não encontrado"}
            onConfirm={handleConfirmUpdate}
          ></UpdateUserDialog>
        </form>
      </main>
    </SidebarLayout>
  );
};

export default ProfilePage;
