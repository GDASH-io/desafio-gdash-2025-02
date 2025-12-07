import { useEffect, useState, type FormEvent } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  getCurrentUser,
  getAllUsers,
  updateCurrentUser,
  deleteCurrentUser,
  type CurrentUser,
} from '@/lib/user';

interface UsersTabProps {
  isDark: boolean;
  cardBg: string;
  inputBg: string;
  onLogout: () => void;
}

export function UsersTab({ isDark, cardBg, inputBg, onLogout }: UsersTabProps) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [usersList, setUsersList] = useState<CurrentUser[]>([]);
  const [userLoading, setUserLoading] = useState(false);
  const [userError, setUserError] = useState<string | null>(null);

  const [editNickname, setEditNickname] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [savingUser, setSavingUser] = useState(false);
  const [deletingUser, setDeletingUser] = useState(false);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setUserLoading(true);
        setUserError(null);

        const [current, all] = await Promise.all([
          getCurrentUser(),
          getAllUsers(),
        ]);

        setUser(current);
        setUsersList(all);

        setEditNickname(current.nickname);
        setEditEmail(current.email);
      } catch (err: any) {
        setUserError(err?.message ?? 'Erro ao carregar usuário.');
      } finally {
        setUserLoading(false);
      }
    })();
  }, []);

  async function handleSaveUser(e: FormEvent) {
    e.preventDefault();
    if (!user) return;

    try {
      setSavingUser(true);
      setUserError(null);

      await updateCurrentUser(user.id, {
        nickname: editNickname,
        email: editEmail,
        password: editPassword || undefined,
      });

      const updated: CurrentUser = {
        ...user,
        nickname: editNickname,
        email: editEmail,
      };
      setUser(updated);
      setUsersList(prev =>
        prev.map(u => (u.id === updated.id ? updated : u)),
      );

      setEditPassword('');
    } catch (err: any) {
      setUserError(err?.message ?? 'Erro ao salvar usuário.');
    } finally {
      setSavingUser(false);
    }
  }

  async function performDeleteUser() {
    if (!user) return;

    try {
      setDeletingUser(true);
      setUserError(null);

      await deleteCurrentUser(user.id);
      setUser(null);
      setShowDeleteConfirm(false);
      onLogout();
    } catch (err: any) {
      setUserError(err?.message ?? 'Erro ao excluir usuário.');
      setDeletingUser(false);
    }
  }

  function handleDeleteClick() {
    setShowDeleteConfirm(true);
  }

  return (
    <>
      <Card
        className={`${cardBg} shadow-[0_0_40px_rgba(56,189,248,0.08)] rounded-3xl`}
      >
        <CardHeader className="border-b border-slate-800/40 pb-3">
          <CardTitle className={isDark ? 'text-slate-300' : 'text-slate-700'}>
            Perfil do usuário
          </CardTitle>
          <CardDescription
            className={isDark ? 'text-slate-400' : 'text-slate-500'}
          >
            Visualize, atualize seus dados e, se desejar, exclua sua conta.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4 space-y-4">
          {userLoading && (
            <p
              className={
                isDark ? 'text-sm text-slate-300' : 'text-sm text-slate-700'
              }
            >
              Carregando informações do usuário...
            </p>
          )}

          {userError && (
            <p className="text-sm text-red-500 whitespace-pre-line">
              {userError}
            </p>
          )}

          {!userLoading && usersList.length > 0 && (
            <div
              className={
                isDark
                  ? 'rounded-2xl border border-slate-800/60 bg-slate-950/40 p-4'
                  : 'rounded-2xl border border-slate-200 bg-slate-50 p-4'
              }
            >
              <h3
                className={
                  isDark
                    ? 'text-sm font-semibold text-slate-100'
                    : 'text-sm font-semibold text-slate-800'
                }
              >
                Todos os usuários
              </h3>
              <p
                className={`mt-1 text-xs ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                Lista de membros cadastrados no sistema.
              </p>

              <ul className="mt-3 space-y-2 max-h-72 overflow-y-auto pr-1 text-xs">
                {usersList.map(u => (
                  <li
                    key={u.email}
                    className={
                      isDark
                        ? 'rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2'
                        : 'rounded-xl border border-slate-200 bg-white px-3 py-2'
                    }
                  >
                    <div className="flex justify-between items-center gap-2">
                      <div className="space-y-1">
                        <div
                          className={
                            isDark
                              ? 'text-[13px] font-semibold text-slate-100'
                              : 'text-[13px] font-semibold text-slate-800'
                          }
                        >
                          nickname: {u.nickname}
                        </div>
                        <div
                          className={
                            isDark
                              ? 'text-[11px] text-slate-300'
                              : 'text-[11px] text-slate-600'
                          }
                        >
                          email para contato: {u.email}
                        </div>
                      </div>
                    </div>
                    <div
                      className={
                        isDark
                          ? 'mt-1 text-[11px] text-slate-400'
                          : 'mt-1 text-[11px] text-slate-500'
                      }
                    >
                      membro desde:{' '}
                      {new Date(u.createdAt).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                      })}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {!userLoading && user && (
            <>
              <div
                className={
                  isDark
                    ? 'rounded-2xl border border-slate-800/60 bg-slate-950/40 p-4'
                    : 'rounded-2xl border border-slate-200 bg-slate-50 p-4'
                }
              >
                <h3
                  className={
                    isDark
                      ? 'text-sm font-semibold text-slate-100'
                      : 'text-sm font-semibold text-slate-800'
                  }
                >
                  Seus dados
                </h3>
                <dl className="mt-3 text-xs space-y-1">
                  <div className="flex justify-between">
                    <dt
                      className={isDark ? 'text-slate-400' : 'text-slate-500'}
                    >
                      E-mail
                    </dt>
                    <dd
                      className={isDark ? 'text-slate-100' : 'text-slate-800'}
                    >
                      {user.email}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt
                      className={isDark ? 'text-slate-400' : 'text-slate-500'}
                    >
                      Nickname
                    </dt>
                    <dd
                      className={isDark ? 'text-slate-100' : 'text-slate-800'}
                    >
                      {user.nickname}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt
                      className={isDark ? 'text-slate-400' : 'text-slate-500'}
                    >
                      Criado em
                    </dt>
                    <dd
                      className={isDark ? 'text-slate-100' : 'text-slate-800'}
                    >
                      {new Date(user.createdAt).toLocaleString('pt-BR')}
                    </dd>
                  </div>
                </dl>
              </div>

              <form onSubmit={handleSaveUser} className="space-y-3">
                <h3
                  className={
                    isDark
                      ? 'text-sm font-semibold text-slate-100'
                      : 'text-sm font-semibold text-slate-800'
                  }
                >
                  Atualizar dados
                </h3>

                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label
                      className={`block text-xs mb-1 ${
                        isDark ? 'text-slate-300' : 'text-slate-700'
                      }`}
                    >
                      Nickname
                    </label>
                    <Input
                      type="text"
                      value={editNickname}
                      onChange={e => setEditNickname(e.target.value)}
                      className={`${inputBg} rounded-xl`}
                    />
                  </div>

                  <div>
                    <label
                      className={`block text-xs mb-1 ${
                        isDark ? 'text-slate-300' : 'text-slate-700'
                      }`}
                    >
                      E-mail
                    </label>
                    <Input
                      type="email"
                      value={editEmail}
                      onChange={e => setEditEmail(e.target.value)}
                      className={`${inputBg} rounded-xl`}
                    />
                  </div>

                  <div>
                    <label
                      className={`block text-xs mb-1 ${
                        isDark ? 'text-slate-300' : 'text-slate-700'
                      }`}
                    >
                      Nova senha (opcional)
                    </label>
                    <Input
                      type="password"
                      value={editPassword}
                      onChange={e => setEditPassword(e.target.value)}
                      className={`${inputBg} rounded-xl`}
                    />
                    <p
                      className={`mt-1 text-[11px] ${
                        isDark ? 'text-slate-500' : 'text-slate-500'
                      }`}
                    >
                      Deixe em branco se não quiser alterar a senha.
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <Button
                    type="submit"
                    disabled={savingUser}
                    className="rounded-full bg-gradient-to-r from-emerald-500 to-sky-500 text-white px-5"
                  >
                    {savingUser ? 'Salvando...' : 'Salvar alterações'}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    disabled={deletingUser}
                    onClick={handleDeleteClick}
                    className={`rounded-full border-red-500 text-red-400 hover:bg-red-500/10 hover:text-red-200 ${
                      isDark ? 'bg-slate-900/80' : 'bg-white'
                    }`}
                  >
                    {deletingUser ? 'Excluindo...' : 'Excluir conta'}
                  </Button>
                </div>
              </form>
            </>
          )}
        </CardContent>
      </Card>

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
          <div
            className={
              isDark
                ? 'w-full max-w-md mx-4 rounded-3xl border border-slate-700 bg-slate-950/95 text-slate-50 shadow-2xl'
                : 'w-full max-w-md mx-4 rounded-3xl border border-slate-200 bg-white text-slate-900 shadow-2xl'
            }
          >
            <div className="px-6 py-4 border-b border-slate-700/60">
              <h2
                className={
                  isDark
                    ? 'text-base font-semibold text-red-400'
                    : 'text-base font-semibold text-red-600'
                }
              >
                Confirmar exclusão de conta
              </h2>
            </div>

            <div className="px-6 py-4 space-y-3 text-sm">
              <p
                className={
                  isDark ? 'text-slate-200' : 'text-slate-800'
                }
              >
                Tem certeza que deseja excluir sua conta? Essa ação
                <strong> não pode ser desfeita</strong>.
              </p>
            </div>

            <div className="px-6 py-4 border-t border-slate-700/60 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={deletingUser}
                onClick={() => setShowDeleteConfirm(false)}
                className={
                  isDark
                    ? 'rounded-full border-slate-600 text-slate-700 hover:bg-slate-700'
                    : 'rounded-full border-slate-300 text-slate-700 hover:bg-slate-100'
                }
              >
                Cancelar
              </Button>
              <Button
                type="button"
                disabled={deletingUser}
                onClick={performDeleteUser}
                className="rounded-full bg-red-600 hover:bg-red-700 text-white"
              >
                {deletingUser ? 'Excluindo...' : 'Excluir conta'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}