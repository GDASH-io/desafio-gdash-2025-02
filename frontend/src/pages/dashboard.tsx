import React, { useEffect, useState } from "react";
import { SidebarLayout } from "@/components/sidebarLayout";
import {
  getWeatherData,
  type getWheatherDataList,
} from "@/services/wheatherService";
import { showToast } from "@/utils/showToast";
import { ThermometerSun, ThermometerSnowflake, Droplets } from "lucide-react";
import { ChartAreaWheather } from "@/components/chartAreaWheather";
import { TableWheatherData } from "@/components/tableWheatherData";

const DashBoardContent: React.FC = () => {
  const [wheatherData, setWheatherData] = useState<
    getWheatherDataList[] | null
  >(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchWeatherData = async () => {
      try {
        const response = await getWeatherData();
        setWheatherData(response.data);
      } catch (error) {
        let errorMessage = "Ocorreu um erro desconhecido ao buscar os dados.";

        if (error instanceof Error) {
          errorMessage = error.message;
        }

        showToast(errorMessage, false);
        setWheatherData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchWeatherData();
  }, []);

  if (loading) {
    return <div>Carregando...</div>;
  }

  if (!wheatherData || wheatherData.length === 0) {
    return <div>Sem dados de clima disponíveis.</div>;
  }

  // Pega o registro mais recente
  const lastWeather = wheatherData[wheatherData.length - 1];
  const last24WheatherData = wheatherData.slice(-24).map((register) => {
    return {
      temperatura: register.temperaturaAtual,
      hora: register.horaAtual.split(" ")[1].slice(0, 5) + "h",
    };
  });

  return (
    <div className="flex flex-col gap-4">
      {/* Linha com 4 cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        {/* Cidade + clima */}
        <div
          className="bg-white border shadow-sm rounded-xl flex flex-col justify-center items-center h-80 sm:h-48 
transition-transform duration-300 hover:scale-96"
        >
          <p className="text-xl font-semibold">{lastWeather.cidade}</p>
          <p className="text-center">
            Temperatura: {lastWeather.temperaturaAtual}°C
          </p>
          <p>{lastWeather.descricaoClima}</p>
        </div>

        {/* Temperatura mínima */}
        <div
          className="bg-white border shadow-sm rounded-xl flex flex-col justify-center items-center h-80 sm:h-48 
transition-transform duration-300 hover:scale-96"
        >
          <ThermometerSnowflake className="w-8 h-8" />
          <p className="text-base text-center font-semibold sm:text-lg lg:text-xl">
            Temperatura mínima
          </p>
          <p>{lastWeather.temperaturaMin}°C</p>
        </div>

        {/* Temperatura máxima */}
        <div
          className="bg-white border shadow-sm rounded-xl flex flex-col justify-center items-center h-80 sm:h-48 
transition-transform duration-300 hover:scale-96"
        >
          <ThermometerSun className="w-8 h-8" />
          <p className="text-base text-center font-semibold sm:text-lg lg:text-xl ">
            Temperatura máxima
          </p>
          <p>{lastWeather.temperaturaMax}°C</p>
        </div>

        {/* Umidade */}
        <div
          className="bg-white border shadow-sm rounded-xl flex flex-col justify-center items-center h-80 sm:h-48 
transition-transform duration-300 hover:scale-96"
        >
          <Droplets className="w-8 h-8" />
          <p className="text-base text-center font-semibold sm:text-lg lg:text-xl ">
            Umidade
          </p>
          <p>{lastWeather.umidade}%</p>
        </div>
      </div>

      {/* Linha com 1 card */}
      <div className="bg-white border rounded-xl h-fit">
        <ChartAreaWheather data={last24WheatherData} />
      </div>

      {/* Linha com 1 card */}
      <div className="bg-white border shadow-sm rounded-xl h-fit">
        <TableWheatherData data={wheatherData.slice(-7)} />
      </div>
    </div>
  );
};

const DashBoardPage: React.FC = () => {
  return (
    <SidebarLayout pageTitle="Visão Geral">
      <DashBoardContent />
    </SidebarLayout>
  );
};

export default DashBoardPage;
