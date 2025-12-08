import { api } from "./api";
import {
  saveInsight,
  getLatestInsight,
  hasValidCachedInsight,
} from "./insights.storage.service";

export const getWeatherData = async () => {
  try {
    const response = await api.get(`/weather/logs`);
    return response.data;
  } catch (error) {
    console.error("Erro ao buscar dados meteorológicos:", error);
    throw error;
  }
};

/**
 * Processa o conteúdo de texto da IA em estrutura de insights
 */
const parseInsightContent = (content: string) => {
  const insights = {
    alerts: [] as Array<{ title: string; description: string }>,
    classics: [] as Array<{ title: string; description: string }>,
    rawContent: content,
  };

  if (!content) return insights;

  try {
    // Divide por seções usando ### ou ####
    const sections = content.split(/####?\s+/);

    sections.forEach((section) => {
      const lines = section
        .trim()
        .split("\n")
        .filter((line) => line.trim());
      if (lines.length === 0) return;

      const sectionTitle = lines[0].toLowerCase();

      // Identifica tipo de seção
      const isAlertSection =
        sectionTitle.includes("alerta") ||
        sectionTitle.includes("recomenda") ||
        sectionTitle.includes("atenção") ||
        sectionTitle.includes("cuidado");

      const isInsightSection =
        sectionTitle.includes("insight") ||
        sectionTitle.includes("clínico") ||
        sectionTitle.includes("meteorológico") ||
        sectionTitle.includes("observa");

      // Processa itens numerados (1. **Título**: descrição)
      let currentItem: { title: string; description: string } | null = null;

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line || line.startsWith("-")) continue;

        // Detecta item numerado: "1. **Título**:" ou "1. **Título**"
        const itemMatch = line.match(/^\d+\.\s+\*\*(.+?)\*\*:?\s*(.*)$/);

        if (itemMatch) {
          // Salva item anterior
          if (currentItem) {
            if (isAlertSection) {
              insights.alerts.push(currentItem);
            } else if (isInsightSection) {
              insights.classics.push(currentItem);
            }
          }

          // Novo item
          currentItem = {
            title: itemMatch[1].trim(),
            description: itemMatch[2].trim(),
          };
        } else if (currentItem && line.startsWith("   -")) {
          // Subitens (descrição adicional)
          currentItem.description += " " + line.replace(/^\s+-\s*/, "").trim();
        } else if (currentItem) {
          // Continua descrição
          currentItem.description += " " + line;
        }
      }

      // Adiciona último item
      if (currentItem) {
        if (isAlertSection) {
          insights.alerts.push(currentItem);
        } else if (isInsightSection) {
          insights.classics.push(currentItem);
        }
      }
    });
  } catch (error) {
    console.error("Erro ao processar insights:", error);
  }

  return insights;
};

export const getWeatherInsights = async (city: string) => {
  try {
    // Verifica cache válido (< 1 hora)
    const hasValidCache = await hasValidCachedInsight(city);

    if (hasValidCache) {
      console.log("✅ Usando insight em cache...");
      const cachedInsight = await getLatestInsight(city);
      return cachedInsight;
    }

    // Busca da API
    console.log("🔄 Buscando novo insight da API...");
    const response = await api.get(`/weather/insights?city=${city}`);
    const rawData = response.data;

    // Processa o conteúdo
    let processedData;

    if (typeof rawData === "string") {
      // Se vier como string, faz o parse
      processedData = parseInsightContent(rawData);
    } else if (rawData.content) {
      // Se vier como objeto com campo 'content'
      processedData = parseInsightContent(rawData.content);
    } else if (rawData.alerts && rawData.classics) {
      // Se já vier estruturado
      processedData = rawData;
    } else {
      // Fallback: tenta converter para string
      processedData = parseInsightContent(JSON.stringify(rawData));
    }

    console.log("📊 Insights processados:", {
      alerts: processedData.alerts?.length || 0,
      classics: processedData.classics?.length || 0,
    });

    // Salva no storage
    const saved = await saveInsight(city, processedData);
    if (saved) {
      console.log("💾 Insight salvo com sucesso!");
    }

    return processedData;
  } catch (error) {
    console.error("❌ Erro ao buscar insights:", error);

    // Fallback para cache antigo
    try {
      const cachedInsight = await getLatestInsight(city);
      if (cachedInsight) {
        console.log("⚠️ Usando insight em cache (fallback)...");
        return cachedInsight;
      }
    } catch (cacheError) {
      console.error("Erro ao buscar cache:", cacheError);
    }

    throw error;
  }
};
