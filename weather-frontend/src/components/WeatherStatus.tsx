import { Skeleton } from "@/components/ui/skeleton";
import InsightCard from "@/components/InsightCard";
import { translateWeather } from "../utils/weatherTranslations";

interface Props {
  loading: boolean;
  last: any;
}

export default function WeatherStats({ loading, last }: Props) {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        <div className="text-primary">
          <h3 className="text-lg font-semibold mb-2">Temperatura Atual</h3>
          <p className="text-4xl font-bold">
            {loading ? <Skeleton className="h-10 w-[120px]" /> : `${last?.temperature}°C`}
          </p>
        </div>

        <div className="text-primary">
          <h3 className="text-lg font-semibold mb-2">Umidade</h3>
          <p className="text-4xl font-bold">
            {loading ? <Skeleton className="h-10 w-[120px]" /> : `${last?.humidity}%`}
          </p>
        </div>

        <div className="text-primary">
          <h3 className="text-lg font-semibold mb-2">Velocidade do Vento</h3>
          <p className="text-3xl font-bold">
            {loading ? <Skeleton className="h-10 w-[120px]" /> : `${last?.wind_speed} km/h`}
          </p>
        </div>

        <div className="text-primary">
        <h3 className="text-lg font-semibold mb-2">Condição</h3>
        <p className="text-2xl font-semibold">
            {loading ? (
            <Skeleton className="h-10 w-[120px]" />
            ) : (
            translateWeather(last?.weather_code, last?.condition)
            )}
        </p>
        </div>

        <div className="sm:col-span-2 lg:col-span-4 mt-6">
          <InsightCard />
        </div>
      </div>
    </>
  );
}
