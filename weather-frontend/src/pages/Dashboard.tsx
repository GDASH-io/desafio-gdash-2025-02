import { Card } from "@/components/ui/card";
import { useWeather } from "@/hooks/useWeather";
import WeatherTable from "@/components/WeatherTable";
import Navbar from "@/components/NavBar";
import WeatherStatus from "@/components/WeatherStatus";
import WeatherCharts from "@/components/WeatherCharts";

export default function Dashboard() {
  const { logs, loading, last } = useWeather();

  return (
    <div className="w-full bg-gray-50 flex flex-col items-center">
      <Navbar />
      <div className="pt-24 px-4 sm:px-6 lg:px-8 w-full">
        <div className="max-w-7xl mx-auto space-y-8 w-full">

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-rec mb-4">
            Bem-vindo ao Haley ☀️  
            <span className="block text-slate-600 text-xl sm:text-2xl">
              Sua dashboard climática 
            </span>
          </h1>
          <Card className="bg-white shadow-lg p-4 sm:p-6">
            <WeatherStatus loading={loading} last={last} />
          </Card>
           <div className="w-full">
            <WeatherCharts loading={loading} logs={logs} />
          </div>
          <WeatherTable />
        </div>
      </div>
    </div>
  );
}
