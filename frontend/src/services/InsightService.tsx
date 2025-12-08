export const getInsights = async (): Promise<{
  statusCode: number;
  message: string;
  data: string;
}> => {
  const url = "http://localhost:3000/api/v1/insights";
  const token = `Bearer ${localStorage.getItem("token")}`;

  try {
    if (!token) {
      throw new Error("Usuário não Autorizado!");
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
      throw new Error(errorData.message || "Erro ao buscar insight");
    }

    const responseData = await response.json();
    return responseData;
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Erro desconhecido"
    );
  }
};
