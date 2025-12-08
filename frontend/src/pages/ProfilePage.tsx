import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { UpdatePersonalInfoFormData, UpdatePasswordFormData } from '@/lib/validations';
import { updatePersonalInfoSchema, updatePasswordSchema } from '@/lib/validations';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User, Save, Trash2, AlertCircle, ArrowLeft, Lock, UserCircle } from 'lucide-react';
import { authService } from '../services/auth.service';
import { formatApiError } from '../utils/errorHandler';
import { useUserProfile, useUpdateProfile, useDeleteAccount } from '@/hooks/useUserQueries';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';

export default function ProfilePage() {
  const navigate = useNavigate();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const { data: user, isLoading } = useUserProfile();
  const updateProfile = useUpdateProfile();
  const deleteAccount = useDeleteAccount();

  const {
    register: registerInfo,
    handleSubmit: handleSubmitInfo,
    formState: { errors: errorsInfo },
    setValue: setValueInfo,
  } = useForm<UpdatePersonalInfoFormData>({
    resolver: zodResolver(updatePersonalInfoSchema),
  });

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    formState: { errors: errorsPassword },
    reset: resetPassword,
  } = useForm<UpdatePasswordFormData>({
    resolver: zodResolver(updatePasswordSchema),
  });

  useEffect(() => {
    if (user) {
      setValueInfo('name', user.name);
      setValueInfo('email', user.email);
    }
  }, [user, setValueInfo]);

  const onSubmitInfo = async (data: UpdatePersonalInfoFormData) => {
    if (!user) return;

    try {
      await updateProfile.mutateAsync({
        id: user._id,
        data: {
          name: data.name,
          email: data.email,
        },
      });
      toast.success('Perfil atualizado!', {
        description: 'Suas informações foram atualizadas com sucesso.',
      });
    } catch {
      // Erro já é tratado pelo mutation
    }
  };

  const onSubmitPassword = async (data: UpdatePasswordFormData) => {
    if (!user) return;

    try {
      await updateProfile.mutateAsync({
        id: user._id,
        data: {
          password: data.password,
        },
      });
      toast.success('Senha alterada!', {
        description: 'Sua senha foi atualizada com sucesso.',
      });
      resetPassword();
    } catch {
      // Erro já é tratado pelo mutation
    }
  };

  const handleDelete = async () => {
    if (!user) return;

    try {
      await deleteAccount.mutateAsync(user._id);
      authService.logout();
      navigate('/login');
    } catch {
      // Erro já é tratado pelo mutation
    }
  };

  const error = updateProfile.error || deleteAccount.error;
  const errorMessage = error ? formatApiError(error) : null;

  if (isLoading) {
    return null;
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center py-32">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">Erro ao Carregar Perfil</h2>
            <p className="text-gray-600 mb-4">Não foi possível carregar suas informações</p>
            <Button onClick={() => navigate('/dashboard')}>Voltar ao Dashboard</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <Button
        variant="outline"
        onClick={() => navigate('/dashboard')}
        className="mb-6 h-11"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Voltar ao Dashboard
      </Button>

      <Card className="shadow-xl">
        <CardHeader className="border-b">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-linear-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
               {user.name ? (
                <span className="text-white font-semibold text-lg">
                  {user.name.charAt(0).toUpperCase()}
                </span>
              ) : (
                <User className="w-6 h-6 text-white" />
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Meu Perfil</h1>
              <p className="text-gray-600">Gerencie suas informações pessoais</p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          {errorMessage && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2 mb-6">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <p className="text-sm text-red-600">{errorMessage}</p>
            </div>
          )}

          <Tabs defaultValue="info" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="info" className="flex items-center gap-2">
                <UserCircle className="w-4 h-4" />
                Informações Pessoais
              </TabsTrigger>
              <TabsTrigger value="password" className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                Alterar Senha
              </TabsTrigger>
            </TabsList>

            <TabsContent value="info">
              <form onSubmit={handleSubmitInfo(onSubmitInfo)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nome Completo</Label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="João Silva"
                      {...registerInfo("name")}
                      disabled={updateProfile.isPending || deleteAccount.isPending}
                      className="h-11"
                    />
                    {errorsInfo.name && (
                      <p className="text-sm text-red-600">{errorsInfo.name.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="seu@email.com"
                      {...registerInfo("email")}
                      disabled={updateProfile.isPending || deleteAccount.isPending}
                      className="h-11"
                    />
                    {errorsInfo.email && (
                      <p className="text-sm text-red-600">{errorsInfo.email.message}</p>
                    )}
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <Button 
                    type="submit" 
                    className="h-11 w-full md:w-auto bg-blue-500 hover:bg-blue-600"
                    disabled={updateProfile.isPending || deleteAccount.isPending}
                  >
                    {updateProfile.isPending ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Salvando...
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Save className="w-4 h-4" />
                        Salvar Alterações
                      </div>
                    )}
                  </Button>
                </div>
              </form>
            </TabsContent>

            <TabsContent value="password">
              <form onSubmit={handleSubmitPassword(onSubmitPassword)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="password">Nova Senha</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      {...registerPassword("password")}
                      disabled={updateProfile.isPending || deleteAccount.isPending}
                      className="h-11"
                    />
                    {errorsPassword.password && (
                      <p className="text-sm text-red-600">{errorsPassword.password.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirmar Nova Senha</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="••••••••"
                      {...registerPassword("confirmPassword")}
                      disabled={updateProfile.isPending || deleteAccount.isPending}
                      className="h-11"
                    />
                    {errorsPassword.confirmPassword && (
                      <p className="text-sm text-red-600">{errorsPassword.confirmPassword.message}</p>
                    )}
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <Button 
                    type="submit" 
                    className="h-11 w-full md:w-auto bg-blue-500 hover:bg-blue-600"
                    disabled={updateProfile.isPending || deleteAccount.isPending}
                  >
                    {updateProfile.isPending ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Salvando...
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Save className="w-4 h-4" />
                        Alterar Senha
                      </div>
                    )}
                  </Button>
                </div>
              </form>
            </TabsContent>
          </Tabs>

          <div className="mt-8 pt-6 border-t border-red-200">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-red-600 mb-1">Zona de Perigo</h3>
                <p className="text-sm text-gray-600">
                  Excluir sua conta é permanente e não pode ser desfeito.
                </p>
              </div>

              <Button
                type="button"
                variant="destructive"
                onClick={() => setShowDeleteDialog(true)}
                disabled={updateProfile.isPending || deleteAccount.isPending}
                className="h-11 w-full md:w-auto"
              >
                {deleteAccount.isPending ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Excluindo...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Trash2 className="w-4 h-4" />
                    Excluir Conta
                  </div>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Excluir Conta"
        description="Tem certeza que deseja excluir sua conta? Esta ação é permanente e não pode ser desfeita. Todos os seus dados serão perdidos."
        confirmText="Excluir Conta"
        cancelText="Cancelar"
        onConfirm={handleDelete}
        variant="destructive"
        isLoading={deleteAccount.isPending}
      />
    </div>
  );
}