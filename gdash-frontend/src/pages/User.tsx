/* eslint-disable react-hooks/immutability */
import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, Save, X, Mail } from "lucide-react";
import type { UserProps } from "@/types/types";
import api from "@/services/axios";

export default function User() {
  const [users, setUsers] = useState<UserProps[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<UserProps>({
    name: "",
    email: "",
  });

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    const stored = await api.get("/api/users").then((res) => {
      // console.log(res.data)
      return res.data;
    });
    if (stored) {
      console.log(stored);
      setUsers(stored);
    } else {
      //TODO: TOASTFY
    }
  };

  const handleSaveUser = async () => {
    if (editingId) {
      delete formData._id;
      delete formData.createdAt;
      if (!formData.name || !formData.email) {
        alert("Preencha todos os campos");
        return;
      }
      await api.patch(`/api/users/${editingId}`, formData);
      setUsers((prev) =>
        prev.map((u) =>
          u._id === editingId
            ? {
                ...u,
                ...formData,
              }
            : u
        )
      );

      setEditingId(null);
    } else {
      if (!formData.name || !formData.email || !formData.password) {
        alert("Preencha todos os campos");
        return;
      }
      delete formData._id;
      const response = await api.post("/api/users", formData);
      //TODO: TOASTFY
      if (response.status === 201) {
        console.log(response);
        //TODO: TOASTFY
      } else {
        //TODO: TOASTFY
      }
      //   const newUser: UserProps = {
      //     ...formData,
      //     createdAt: new Date().toISOString(),
      //   };
      //   setUsers((prev) => [...prev, newUser]);
    }

    setFormData({ name: "", email: "", createdAt: "", _id: "" });
    setShowForm(false);
  };

  const handleEdit = (user: UserProps) => {
    setFormData({
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      _id: user._id,
    });
    setEditingId(user._id!);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    const response = await api.delete(`/api/users/${id}`);
    if (response.status === 200) {
      //TODO: TOASTFY
      setUsers((prev) => prev.filter((u) => u._id !== id));
    } else {
      //TODO: TOASTFY
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({ name: "", email: "", createdAt: "", _id: "" });
  };
  return (
    <div className="space-y-6">
     
      <button
        onClick={() => setShowForm(true)}
        className="bg-linear-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition transform hover:scale-105"
      >
        <Plus className="w-5 h-5" />
        Novo Usuário
      </button>


      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-linear-to-br from-slate-800 to-slate-900 border border-purple-500/30 rounded-lg p-8 w-full max-w-md">
            <h3 className="text-xl font-bold text-white mb-6">
              {editingId ? "Editar Usuário" : "Novo Usuário"}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-slate-300 mb-2">
                  Nome
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full bg-slate-700 border border-purple-500/30 rounded px-3 py-2 text-white text-sm focus:border-purple-500 focus:outline-none"
                  placeholder="Nome completo"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-300 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full bg-slate-700 border border-purple-500/30 rounded px-3 py-2 text-white text-sm focus:border-purple-500 focus:outline-none"
                  placeholder="email@exemplo.com"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-300 mb-2">
                  Senha
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className="w-full bg-slate-700 border border-purple-500/30 rounded px-3 py-2 text-white text-sm focus:border-purple-500 focus:outline-none"
                  placeholder="*******"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleSaveUser}
                  className="flex-1 bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded transition flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Salvar
                </button>
                <button
                  onClick={handleCancel}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded transition flex items-center justify-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}


      <div className="bg-linear-to-br from-slate-800 to-slate-900 border border-purple-500/20 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-linear-to-r from-purple-500/20 to-blue-500/20 border-b border-purple-500/20">
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">
                  Usuário
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">
                  Email
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">
                  Criado em
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((user, idx) => (
                <tr
                  key={user._id}
                  className={`border-b border-purple-500/10 hover:bg-purple-500/5 transition ${
                    idx % 2 === 0 ? "bg-slate-800/30" : ""
                  }`}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-linear-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-white font-medium">
                        {user.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-300 text-sm">
                    {user.email}
                  </td>

                  <td className="px-6 py-4 text-slate-400 text-sm">
                    {new Date(user.createdAt!).toLocaleDateString("pt-BR")}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(user)}
                        className="p-2 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/50 text-blue-400 rounded transition"
                        title="Editar"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(user._id!)}
                        className="p-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 text-red-400 rounded transition"
                        title="Deletar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {users.length === 0 && (
          <div className="text-center py-12">
            <Mail className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">Nenhum usuário encontrado</p>
          </div>
        )}
      </div>

      <div className="flex gap-4">
        <div className="bg-linear-to-br from-slate-800 to-slate-900 border border-purple-500/20 rounded-lg p-6">
          <p className="text-slate-400 text-sm mb-2">Total de Usuários</p>
          <p className="text-4xl font-bold text-white">{users.length}</p>
        </div>
      </div>
    </div>
  );
}
