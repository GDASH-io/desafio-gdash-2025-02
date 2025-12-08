import type { HttpResponse } from "@/utils/httpResponse";

export interface getWheatherDataList {
  pais: string;
  cidade: string;
  temperaturaAtual: number;
  sensacaoTermica: number;
  temperaturaMin: number;
  temperaturaMax: number;
  pressao: number;
  umidade: number;
  descricaoClima: string;
  ventoVelocidade: number;
  ventoDirecao: number;
  nuvens: number;
  horaAtual: string;
}

interface getWheatherDataResponse extends HttpResponse {
  success: string;
  data: getWheatherDataList[];
}

export const getWeatherData = async (): Promise<getWheatherDataResponse> => {
  const token = localStorage.getItem("token");
  const url = "http://localhost:3000/api/v1/weather/logs";

  if (!token) {
    throw new Error("Usuário não autorizado!");
  }

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || "Erro ao buscar dados climáticos");
    }

    const responseData = await response.json();

    return responseData;
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Erro desconhecido"
    );
  }
};

export const exportWheatherData = async (): Promise<void> => {
  const token = localStorage.getItem("token");
  const url = "http://localhost:3000/api/v1/weather/logs/export";

  if (!token) {
    throw new Error("Usuário não autorizado!");
  }

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || "Erro ao buscar dados climáticos");
    }

    const csvContent = await response.text();

    // Criar arquivo no navegador
    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const urlBlob = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = urlBlob;
    link.setAttribute("download", "dados_exportados.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Erro desconhecido"
    );
  }
};
