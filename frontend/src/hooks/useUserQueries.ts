// frontend/src/hooks/useUserQueries.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userService } from '@/services/user.service';
import type { UpdateUserDto } from '@/services/user.service';
import { toast } from 'sonner';
import { formatApiError } from '@/utils/errorHandler';

// Query Keys
export const userKeys = {
  all: ['user'] as const,
  profile: () => [...userKeys.all, 'profile'] as const,
};

// Hook para buscar perfil do usuário
export function useUserProfile() {
  return useQuery({
    queryKey: userKeys.profile(),
    queryFn: () => userService.getProfile(),
    staleTime: 10 * 60 * 1000, // 10 minutos (perfil não muda com frequência)
    retry: 1,
  });
}

// Hook para atualizar perfil
export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUserDto }) =>
      userService.update(id, data),
    onSuccess: (updatedUser) => {
      // Atualiza o cache
      queryClient.setQueryData(userKeys.profile(), updatedUser);
      
      // Atualiza localStorage
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      localStorage.setItem('user', JSON.stringify({
        ...user,
        name: updatedUser.name,
        email: updatedUser.email,
      }));
    },
    onError: (error) => {
      toast.error('Erro ao atualizar perfil', {
        description: formatApiError(error),
      });
    },
  });
}

// Hook para deletar conta
export function useDeleteAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => userService.delete(id),
    onSuccess: () => {
      // Limpa todo o cache
      queryClient.clear();
      toast.success('Conta excluída', {
        description: 'Sua conta foi excluída com sucesso.',
      });
    },
    onError: (error) => {
      toast.error('Erro ao excluir conta', {
        description: formatApiError(error),
      });
    },
  });
}