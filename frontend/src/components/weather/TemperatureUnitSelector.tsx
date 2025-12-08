import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useTemperature } from '@/contexts/TemperatureContext';
import type { TemperatureUnit } from '@/contexts/TemperatureContext';

export function TemperatureUnitSelector() {
  const { unit, setUnit } = useTemperature();

  return (
    <Select value={unit} onValueChange={(value: TemperatureUnit) => setUnit(value)}>
      <SelectTrigger className="w-[90px] h-11">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="celsius">°C</SelectItem>
        <SelectItem value="fahrenheit">°F</SelectItem>
        <SelectItem value="kelvin">K</SelectItem>
      </SelectContent>
    </Select>
  );
}
