// Service para gerenciar armazenamento de insights usando localStorage

export interface StoredInsight {
  id: string;
  city: string;
  timestamp: number;
  alerts: Array<{ title: string; description: string }>;
  classics: Array<{ title: string; description: string }>;
  rawContent?: string;
}

/**
 * Salva um novo insight no localStorage
 */
export const saveInsight = async (
  city: string,
  insightData: any
): Promise<boolean> => {
  try {
    const insight: StoredInsight = {
      id: `insight-${Date.now()}`,
      city,
      timestamp: Date.now(),
      alerts: insightData.alerts || [],
      classics: insightData.classics || [],
      rawContent: insightData.content || insightData.rawContent,
    };

    // Salva o insight mais recente
    localStorage.setItem(`latest-insight:${city}`, JSON.stringify(insight));

    // Também salva no histórico
    const historyKey = `insight-history:${insight.id}`;
    localStorage.setItem(historyKey, JSON.stringify(insight));

    // Atualiza a lista de keys do histórico
    const historyKeys = getHistoryKeys();
    if (!historyKeys.includes(historyKey)) {
      historyKeys.push(historyKey);
      localStorage.setItem("insight-history-keys", JSON.stringify(historyKeys));
    }

    return true;
  } catch (error) {
    console.error("Erro ao salvar insight:", error);
    return false;
  }
};

/**
 * Recupera o último insight salvo para uma cidade
 */
export const getLatestInsight = async (
  city: string
): Promise<StoredInsight | null> => {
  try {
    const data = localStorage.getItem(`latest-insight:${city}`);

    if (data) {
      return JSON.parse(data);
    }

    return null;
  } catch (error) {
    console.error("Erro ao recuperar insight:", error);
    return null;
  }
};

/**
 * Obtém a lista de keys do histórico
 */
const getHistoryKeys = (): string[] => {
  try {
    const keys = localStorage.getItem("insight-history-keys");
    return keys ? JSON.parse(keys) : [];
  } catch (error) {
    console.error("Erro ao recuperar keys do histórico:", error);
    return [];
  }
};

/**
 * Lista todos os insights históricos
 */
export const getInsightHistory = async (): Promise<StoredInsight[]> => {
  try {
    const keys = getHistoryKeys();
    const insights: StoredInsight[] = [];

    for (const key of keys) {
      try {
        const data = localStorage.getItem(key);
        if (data) {
          insights.push(JSON.parse(data));
        }
      } catch (error) {
        console.error(`Erro ao recuperar insight ${key}:`, error);
      }
    }

    // Ordena por timestamp (mais recente primeiro)
    return insights.sort((a, b) => b.timestamp - a.timestamp);
  } catch (error) {
    console.error("Erro ao listar histórico:", error);
    return [];
  }
};

/**
 * Limpa o histórico de insights
 */
export const clearInsightHistory = async (): Promise<boolean> => {
  try {
    const keys = getHistoryKeys();

    for (const key of keys) {
      localStorage.removeItem(key);
    }

    // Limpa a lista de keys
    localStorage.removeItem("insight-history-keys");

    // Limpa também os latest-insight
    const allKeys = Object.keys(localStorage);
    allKeys.forEach((key) => {
      if (key.startsWith("latest-insight:")) {
        localStorage.removeItem(key);
      }
    });

    return true;
  } catch (error) {
    console.error("Erro ao limpar histórico:", error);
    return false;
  }
};

/**
 * Verifica se há um insight em cache e se ainda é válido (menos de 1 hora)
 */
export const hasValidCachedInsight = async (city: string): Promise<boolean> => {
  try {
    const cached = await getLatestInsight(city);

    if (!cached) {
      return false;
    }

    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    return cached.timestamp > oneHourAgo;
  } catch (error) {
    return false;
  }
};

/**
 * Migra dados antigos (se existirem) para o novo formato
 * Execute esta função uma vez se você já tinha dados salvos
 */
export const migrateOldData = (): void => {
  try {
    const allKeys = Object.keys(localStorage);
    const historyKeys: string[] = [];

    allKeys.forEach((key) => {
      if (key.startsWith("insight-history:")) {
        historyKeys.push(key);
      }
    });

    if (historyKeys.length > 0) {
      localStorage.setItem("insight-history-keys", JSON.stringify(historyKeys));
      console.log(
        `Migrados ${historyKeys.length} insights para o novo formato`
      );
    }
  } catch (error) {
    console.error("Erro ao migrar dados:", error);
  }
};
