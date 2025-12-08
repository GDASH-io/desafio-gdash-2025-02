import type { HttpResponse } from "@/utils/httpResponse";

export interface GetusersData {
  _id: string;
  name: string;
  email: string;
}

export interface GetUsersResponse extends HttpResponse {
  data: GetusersData[];
}

interface DeleteUserByIdResponse extends HttpResponse {
  data: GetusersData;
}

const urlGetUsers = "http://localhost:3000/api/v1/user";
export const getUsers = async (): Promise<GetUsersResponse> => {
  const token = `Bearer ${localStorage.getItem("token")}`;
  try {
    if (!token) {
      throw new Error("Usuário não autorizado!");
    }

    const response = await fetch(urlGetUsers, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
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

export const deleteUserById = async (
  id: string
): Promise<DeleteUserByIdResponse> => {
  const deleteUserById = `http://localhost:3000/api/v1/user/${id}`;
  const token = `Bearer ${localStorage.getItem("token")}`;
  try {
    if (!token) {
      throw new Error("Usuário não autorizado!");
    }
    const response = await fetch(deleteUserById, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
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

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  password: string;
}

export interface UserProfileResponse extends HttpResponse {
  data: UserProfile;
}

export const fetchUserProfile = async (): Promise<UserProfile> => {
  const url = `http://localhost:3000/api/v1/user/profile`;
  const token = `Bearer ${localStorage.getItem("token")}`;

  try {
    if (!token) {
      throw new Error("Usuário não autorizado!");
    }

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Erro ao buscar perfil");
    }

    const responseData: UserProfileResponse = await response.json();
    return responseData.data;
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Erro desconhecido"
    );
  }
};

export interface updateUserData {
  email?: string;
  name?: string;
  password?: string;
}

export const updateUserProfile = async (
  userData: updateUserData
): Promise<void> => {
  const url = `http://localhost:3000/api/v1/user`;
  const token = `Bearer ${localStorage.getItem("token")}`;

  try {
    if (!token) {
      throw new Error("Usuário não autorizado!");
    }

    const response = await fetch(url, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Erro ao buscar perfil");
    }

    await response.json();
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Erro desconhecido"
    );
  }
};
