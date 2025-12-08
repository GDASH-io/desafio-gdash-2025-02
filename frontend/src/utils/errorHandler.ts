export function formatApiError(err: unknown): string {
  const error = err as { 
    response?: { 
      data?: { 
        message?: string | string[];
        error?: string;
      } 
    };
    message?: string;
  };

  if (error.response?.data?.message) {
    const { message } = error.response.data;

    if (Array.isArray(message)) {
      return message
        .map((msg) => formatValidationMessage(msg))
        .join(', ');
    }
    
    return formatValidationMessage(message);
  }

  if (error.response?.data?.error) {
    return error.response.data.error;
  }

  if (error.message) {
    return error.message;
  }

  return 'Ocorreu um erro inesperado. Por favor, tente novamente.';
}

function formatValidationMessage(message: string): string {
  const translations: Record<string, string> = {
    'email must be an email': 'Email inválido',
    'email should not be empty': 'Email é obrigatório',
    'password must be longer than or equal to 6 characters': 'A senha deve ter pelo menos 6 caracteres',
    'password must be a string': 'A senha deve ser um texto válido',
    'password should not be empty': 'Senha é obrigatória',
    'name must be longer than or equal to 3 characters': 'O nome deve ter pelo menos 3 caracteres',
    'name must be a string': 'O nome deve ser um texto válido',
    'name should not be empty': 'Nome é obrigatório',
  };

  const lowerMessage = message.toLowerCase();

  if (translations[lowerMessage]) {
    return translations[lowerMessage];
  }

  for (const [key, value] of Object.entries(translations)) {
    if (lowerMessage.includes(key)) {
      return value;
    }
  }

  return message;
}
