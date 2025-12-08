import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Props = { title: string; description: string; type?: "alert" | "info" };

export default function InsightCard({
  title,
  description,
  type = "info",
}: Props) {
  return (
    <Card className={`w-full ${type === "alert" ? "bg-red-50" : "bg-blue-50"}`}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>{description}</CardContent>
    </Card>
  );
}
