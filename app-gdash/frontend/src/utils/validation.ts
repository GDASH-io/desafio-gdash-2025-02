import * as yup from 'yup';
import { AxiosError } from 'axios';

export async function validateData<T>(
  schema: yup.Schema<T>,
  data: unknown
): Promise<T> {
  return await schema.validate(data, { abortEarly: false });
}

export function extractApiError(error: unknown): string {
  if (error instanceof AxiosError) {
    if (error.response?.data?.message) {
      return error.response.data.message;
    }
    if (error.response?.data?.errors) {
      const errors = error.response.data.errors;
      if (Array.isArray(errors)) {
        return errors.map((e) => String(e?.message || e)).join(', ');
      }
      if (typeof errors === 'object') {
        return Object.values(errors).flat().map((e) => String(e)).join(', ');
      }
    }
    if (error.response?.status) {
      return `Erro ${error.response.status}: ${error.response.statusText}`;
    }
    if (error.request) {
      return 'Erro de conexão. Verifique sua internet.';
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Erro desconhecido. Tente novamente.';
}
