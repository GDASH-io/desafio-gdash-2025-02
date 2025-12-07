import { ArrowUp, ArrowDown, Minus } from 'lucide-react';

interface TrendIndicatorProps {
  current: number;
  previous: number;
  label?: string;
  format?: (value: number) => string;
}

export function TrendIndicator({
  current,
  previous,
  label,
  format = (v) => v.toFixed(1),
}: TrendIndicatorProps) {
  const diff = current - previous;
  const percentChange = previous !== 0 ? ((diff / previous) * 100).toFixed(1) : '0';
  const isPositive = diff > 0;
  const isNegative = diff < 0;
  const isNeutral = diff === 0;

  return (
    <div className="flex items-center gap-2">
      {isPositive && <ArrowUp className="h-4 w-4 text-green-500" />}
      {isNegative && <ArrowDown className="h-4 w-4 text-red-500" />}
      {isNeutral && <Minus className="h-4 w-4 text-gray-500" />}
      <span
        className={`text-sm font-medium ${
          isPositive ? 'text-green-500' : isNegative ? 'text-red-500' : 'text-gray-500'
        }`}
      >
        {format(Math.abs(diff))} ({percentChange}%)
      </span>
      {label && <span className="text-xs text-gray-400">{label}</span>}
    </div>
  );
}




