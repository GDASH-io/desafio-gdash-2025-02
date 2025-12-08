import type { HttpResponse } from "@/utils/httpResponse";

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData extends LoginData {
  name: string;
}

// interface AuthResponse {
//   statusCode: string;
//   message: string;
// }

interface AuthResponseLogin extends HttpResponse {
  token: string;
  data: {
    id: number;
    email: string;
    name: string;
  };
}

interface AuthResponseRegister extends HttpResponse {
  data: null;
}

const urlLogin = "http://localhost:3000/api/v1/auth/login";
const urlRegister = "http://localhost:3000/api/v1/auth/register";

export const loginApi = async (data: LoginData): Promise<AuthResponseLogin> => {
  try {
    const response = await fetch(urlLogin, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Erro ao realizar login");
    }

    const responseData = await response.json();
    return responseData;
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Erro desconhecido"
    );
  }
};

export const registerApi = async (
  data: RegisterData
): Promise<AuthResponseRegister> => {
  try {
    const response = await fetch(urlRegister, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Erro ao realizar login");
    }

    const responseData = await response.json();
    return responseData;
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Erro desconhecido"
    );
  }
};
