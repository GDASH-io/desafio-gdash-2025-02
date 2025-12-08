/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

export type TemperatureUnit = 'celsius' | 'fahrenheit' | 'kelvin';

interface TemperatureContextType {
  unit: TemperatureUnit;
  setUnit: (unit: TemperatureUnit) => void;
  convertTemperature: (temp: number) => number;
  getUnitSymbol: () => string;
  formatTemperature: (temp: number, decimals?: number) => string;
}

const TemperatureContext = createContext<TemperatureContextType | undefined>(undefined);

function useTemperature() {
  const context = useContext(TemperatureContext);
  if (!context) {
    throw new Error('useTemperature must be used within a TemperatureProvider');
  }
  return context;
}

export { useTemperature };

interface TemperatureProviderProps {
  children: ReactNode;
}

export const TemperatureProvider: React.FC<TemperatureProviderProps> = ({ children }) => {
  const [unit, setUnit] = useState<TemperatureUnit>('celsius');

  const convertTemperature = (temp: number): number => {
    switch (unit) {
      case 'fahrenheit':
        return (temp * 9/5) + 32;
      case 'kelvin':
        return temp + 273.15;
      default:
        return temp;
    }
  };

  const getUnitSymbol = (): string => {
    switch (unit) {
      case 'fahrenheit':
        return '°F';
      case 'kelvin':
        return 'K';
      default:
        return '°C';
    }
  };

  const formatTemperature = (temp: number, decimals: number = 1): string => {
    const converted = convertTemperature(temp);
    return `${converted.toFixed(decimals)}${getUnitSymbol()}`;
  };

  const value: TemperatureContextType = {
    unit,
    setUnit,
    convertTemperature,
    getUnitSymbol,
    formatTemperature,
  };

  return (
    <TemperatureContext.Provider value={value}>
      {children}
    </TemperatureContext.Provider>
  );
};
