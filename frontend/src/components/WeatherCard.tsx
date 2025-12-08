import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Props = { title: string; value: string | number; unit?: string };

export default function WeatherCard({ title, value, unit }: Props) {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="text-2xl font-bold text-center">
        {value} {unit || ""}
      </CardContent>
    </Card>
  );
}
