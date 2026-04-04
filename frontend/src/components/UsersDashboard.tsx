import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Edit, Loader2, Plus, Trash2, User } from "lucide-react";
import { useEffect, useState } from "react";
import {
  createUser,
  deleteUser,
  getUserProfile,
  getUsers,
  updateUser,
  type UserProfile,
} from "../services/api";
import { DashboardHeader } from "./dashboard/DashboardHeader";
import { DashboardSidebar } from "./dashboard/DashboardSidebar";

/* ─── Styled Input ─────────────────────────────────── */
function ObsInput({
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <div className="space-y-1.5">
      <label className="text-[11px] font-bold uppercase tracking-widest text-on-surface-variant">
        {label}
      </label>
      <input
        {...props}
        className="w-full h-10 px-3 text-sm text-on-surface rounded-lg outline-none transition-all focus:ring-1 focus:ring-primary"
        style={{
          background: "#0b1326",
          border: "1px solid rgba(60,74,70,0.30)",
        }}
        onFocus={(e) => {
          (e.currentTarget as HTMLInputElement).style.borderColor = "#57f1db";
        }}
        onBlur={(e) => {
          (e.currentTarget as HTMLInputElement).style.borderColor =
            "rgba(60,74,70,0.30)";
        }}
      />
    </div>
  );
}

/* ─── Icon button ──────────────────────────────────── */
function IconBtn({
  onClick,
  color,
  children,
  title,
}: {
  onClick?: () => void;
  color: string;
  children: React.ReactNode;
  title?: string;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="p-1.5 rounded-lg transition-colors"
      style={{ color }}
      onMouseEnter={(e) =>
        ((e.currentTarget as HTMLButtonElement).style.background = `${color}18`)
      }
      onMouseLeave={(e) =>
        ((e.currentTarget as HTMLButtonElement).style.background =
          "transparent")
      }
    >
      {children}
    </button>
  );
}

/* ─── Main ─────────────────────────────────────────── */
export function UsersDashboard() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [newName, setNewName] = useState("");

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newUserData, setNewUserData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [usersList, me] = await Promise.all([getUsers(), getUserProfile()]);
      setUsers(usersList);
      setCurrentUser(me);
    } catch (error) {
      console.error("Erro ao carregar dados", error);
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = currentUser?.email === "admin@example.com";

  const handleCreate = async () => {
    setActionLoading(true);
    try {
      await createUser(newUserData);
      setIsCreateOpen(false);
      setNewUserData({ name: "", email: "", password: "" });
      loadData();
    } catch (error: any) {
      alert(
        error.response?.status === 409
          ? "Email já existe."
          : "Erro ao criar usuário.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdate = async () => {
    setActionLoading(true);
    try {
      await updateUser({ name: newName });
      setIsEditOpen(false);
      loadData();
    } catch {
      alert("Erro ao atualizar.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (
      confirm(
        "⚠️ PERIGO: Deletar sua própria conta irá deslogar você. Continuar?",
      )
    ) {
      try {
        await deleteUser();
        window.location.href = "/";
      } catch {
        alert("Erro ao deletar.");
      }
    }
  };

  /* ── Dialog base styles ── */
  const dialogContentStyle = {
    background: "#222a3d",
    border: "1px solid rgba(60,74,70,0.20)",
    color: "#dae2fd",
  };

  return (
    <div
      className="flex min-h-screen"
      style={{
        background: "#0b1326",
        color: "#dae2fd",
        fontFamily: "Inter, sans-serif",
      }}
    >
      <div className="hidden lg:flex">
        <DashboardSidebar />
      </div>

      <main
        className="flex-1 p-4 md:p-8 pb-24 overflow-y-auto w-full"
        style={{ marginLeft: "18rem" }}
      >
        <DashboardHeader
          title="Gestão de Usuários"
          statusLabel="Administração de contas"
          showExport={false}
        />

        {/* Card container */}
        <div
          className="rounded-[0.75rem] p-6"
          style={{
            background: "#222a3d",
            border: "1px solid rgba(60,74,70,0.10)",
          }}
        >
          {/* Card header */}
          <div className="flex justify-between items-center mb-6">
            <h2
              className="text-base font-bold text-on-surface flex items-center gap-2"
              style={{ fontFamily: "Plus Jakarta Sans, sans-serif" }}
            >
              <User className="h-4 w-4" style={{ color: "#57f1db" }} />
              Lista de Usuários
            </h2>

            {isAdmin && (
              <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogTrigger asChild>
                  <button
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold active:scale-95 transition-all"
                    style={{
                      background: "linear-gradient(135deg, #57f1db, #2dd4bf)",
                      color: "#003731",
                    }}
                  >
                    <Plus className="h-4 w-4" />
                    Novo Usuário
                  </button>
                </DialogTrigger>
                <DialogContent
                  style={dialogContentStyle}
                  className="sm:max-w-md"
                >
                  <DialogHeader>
                    <DialogTitle
                      className="text-on-surface"
                      style={{ fontFamily: "Plus Jakarta Sans, sans-serif" }}
                    >
                      Adicionar Novo Usuário
                    </DialogTitle>
                    <DialogDescription className="text-on-surface-variant">
                      Crie uma conta para um novo membro da equipe.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <ObsInput
                      label="Nome Completo"
                      value={newUserData.name}
                      onChange={(e) =>
                        setNewUserData({ ...newUserData, name: e.target.value })
                      }
                    />
                    <ObsInput
                      label="Email Corporativo"
                      type="email"
                      value={newUserData.email}
                      onChange={(e) =>
                        setNewUserData({
                          ...newUserData,
                          email: e.target.value,
                        })
                      }
                    />
                    <ObsInput
                      label="Senha Inicial"
                      type="password"
                      value={newUserData.password}
                      onChange={(e) =>
                        setNewUserData({
                          ...newUserData,
                          password: e.target.value,
                        })
                      }
                    />
                  </div>
                  <button
                    onClick={handleCreate}
                    disabled={actionLoading}
                    className="w-full h-10 rounded-lg text-sm font-bold active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                    style={{
                      background: "linear-gradient(135deg, #57f1db, #2dd4bf)",
                      color: "#003731",
                    }}
                  >
                    {actionLoading ? (
                      <Loader2 className="animate-spin h-4 w-4" />
                    ) : (
                      "Criar Usuário"
                    )}
                  </button>
                </DialogContent>
              </Dialog>
            )}
          </div>

          {/* Table */}
          <div
            className="rounded-xl overflow-hidden"
            style={{
              background: "rgba(11,19,38,0.30)",
              border: "1px solid rgba(255,255,255,0.04)",
            }}
          >
            {/* Header */}
            <div
              className="grid grid-cols-12 px-4 py-3 text-[11px] font-bold uppercase tracking-widest text-on-surface-variant"
              style={{ background: "rgba(255,255,255,0.04)" }}
            >
              <span className="col-span-4">Nome</span>
              <span className="col-span-5">Email</span>
              <span className="col-span-3 text-right">Ações</span>
            </div>

            {/* Rows */}
            {loading
              ? Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="grid grid-cols-12 px-4 py-4 gap-4 border-t border-white/5"
                  >
                    <div
                      className="col-span-4 h-4 rounded animate-pulse"
                      style={{ background: "rgba(255,255,255,0.08)" }}
                    />
                    <div
                      className="col-span-5 h-4 rounded animate-pulse"
                      style={{ background: "rgba(255,255,255,0.08)" }}
                    />
                    <div
                      className="col-span-3 h-4 rounded animate-pulse ml-auto w-16"
                      style={{ background: "rgba(255,255,255,0.08)" }}
                    />
                  </div>
                ))
              : users.map((user) => (
                  <div
                    key={user._id}
                    className="grid grid-cols-12 px-4 py-4 items-center transition-colors border-t"
                    style={{ borderColor: "rgba(255,255,255,0.04)" }}
                    onMouseEnter={(e) =>
                      ((e.currentTarget as HTMLDivElement).style.background =
                        "rgba(255,255,255,0.03)")
                    }
                    onMouseLeave={(e) =>
                      ((e.currentTarget as HTMLDivElement).style.background =
                        "transparent")
                    }
                  >
                    <span className="col-span-4 text-sm font-medium text-on-surface truncate">
                      {user.name}
                    </span>
                    <span className="col-span-5 text-sm text-on-surface-variant truncate">
                      {user.email}
                    </span>
                    <div className="col-span-3 flex justify-end gap-1">
                      {currentUser?._id === user._id ? (
                        <>
                          {/* Edit */}
                          <Dialog
                            open={isEditOpen}
                            onOpenChange={setIsEditOpen}
                          >
                            <DialogTrigger asChild>
                              <span>
                                <IconBtn
                                  color="#60a5fa"
                                  title="Editar"
                                  onClick={() => setNewName(user.name)}
                                >
                                  <Edit className="h-4 w-4" />
                                </IconBtn>
                              </span>
                            </DialogTrigger>
                            <DialogContent style={dialogContentStyle}>
                              <DialogHeader>
                                <DialogTitle
                                  className="text-on-surface"
                                  style={{
                                    fontFamily: "Plus Jakarta Sans, sans-serif",
                                  }}
                                >
                                  Editar Perfil
                                </DialogTitle>
                              </DialogHeader>
                              <div className="py-4">
                                <ObsInput
                                  label="Nome"
                                  value={newName}
                                  onChange={(e) => setNewName(e.target.value)}
                                />
                              </div>
                              <button
                                onClick={handleUpdate}
                                disabled={actionLoading}
                                className="w-full h-10 rounded-lg text-sm font-bold flex items-center justify-center active:scale-[0.98] transition-all"
                                style={{
                                  background:
                                    "linear-gradient(135deg, #57f1db, #2dd4bf)",
                                  color: "#003731",
                                }}
                              >
                                {actionLoading ? (
                                  <Loader2 className="animate-spin h-4 w-4" />
                                ) : (
                                  "Salvar"
                                )}
                              </button>
                            </DialogContent>
                          </Dialog>

                          {/* Delete */}
                          <IconBtn
                            color="#f87171"
                            title="Excluir conta"
                            onClick={handleDelete}
                          >
                            <Trash2 className="h-4 w-4" />
                          </IconBtn>
                        </>
                      ) : (
                        <span className="text-[11px] text-on-surface-variant italic pr-2">
                          Somente leitura
                        </span>
                      )}
                    </div>
                  </div>
                ))}
          </div>
        </div>
      </main>
    </div>
  );
}
