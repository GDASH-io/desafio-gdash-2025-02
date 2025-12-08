import { Card, CardContent } from '@/components/ui/card';

interface ComfortScoreCardProps {
  score: number;
}

export function ComfortScoreCard({ score }: ComfortScoreCardProps) {
  const getScoreColor = () => {
    if (score > 70) return '#10b981';
    if (score > 40) return '#f59e0b';
    return '#ef4444';
  };

  const getScoreMessage = () => {
    if (score > 70) return 'Clima muito confortável para atividades ao ar livre.';
    if (score > 40) return 'Clima moderado, adequado para a maioria das atividades.';
    return 'Condições climáticas desconfortáveis. Tome precauções.';
  };

  return (
    <Card className="bg-white border-none shadow-sm">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Score de Conforto Climático</h3>
        <div className="flex items-center gap-6">
          <div className="relative w-32 h-32">
            <svg className="w-full h-full" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="#e5e7eb"
                strokeWidth="8"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke={getScoreColor()}
                strokeWidth="8"
                strokeDasharray={`${score * 2.51} 251`}
                strokeLinecap="round"
                transform="rotate(-90 50 50)"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-3xl font-bold text-gray-900">{score}</span>
            </div>
          </div>
          <div className="flex-1">
            <p className="text-gray-700 mb-2">{getScoreMessage()}</p>
            <p className="text-sm text-gray-500">
              Score baseado em temperatura (ideal 20-26°C) e umidade (ideal 40-60%)
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
