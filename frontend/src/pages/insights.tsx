import { SidebarLayout } from "@/components/sidebarLayout";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getInsights } from "@/services/InsightService";
import { showToast } from "@/utils/showToast";
import React, { useEffect, useState } from "react";

const InsightPage: React.FC = () => {
  const [insights, setInsights] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  useEffect(() => {
    const getInsightsData = async () => {
      try {
        setLoading(true);
        const insightsResponse = await getInsights();
        const insightsData = insightsResponse.data;
        setLoading(false);
        setInsights(insightsData);
      } catch (error) {
        let errorMessage = "Ocorreu um erro desconhecido durante o login.";

        if (error instanceof Error) {
          errorMessage = error.message;
        }
        showToast(errorMessage, false);
        setLoading(false);
      }
    };

    getInsightsData();
  }, []);
  return (
    <SidebarLayout pageTitle="Insights">
      <main className="w-full h-full flex justify-center items-center flex-col gap-4">
        {loading ? (
          <Skeleton className="w-full max-w-xl h-[400px] rounded-xl p-4" />
        ) : (
          <Card className="w-full max-w-xl h-[400px] p-4 flex flex-col justify-center items-center">
            <h1 className="text-center font-bold text-3xl">
              Resumo climático dos últimos registros
            </h1>
            {insights ? (
              <p>{insights}</p>
            ) : (
              <p className="text-center text-gray-500">
                Nenhum insight disponível no momento.
              </p>
            )}
          </Card>
        )}
      </main>
    </SidebarLayout>
  );
};

export default InsightPage;
