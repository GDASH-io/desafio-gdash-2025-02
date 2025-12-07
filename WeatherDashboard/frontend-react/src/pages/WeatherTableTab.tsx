import { useMemo, useState } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

import type { Weather } from '@/types/weather';

interface WeatherTableTabProps {
  isDark: boolean;
  cardBg: string;
  labelText: string;
  inputBg: string;
  tableHeaderBg: string;
  tableRowEven: string;
  tableRowOdd: string;
  tableRowHover: string;
  paginationBtn: string;

  loading: boolean;
  error: string | null;
  entries: Weather[];
  totalPages: number;
  totalEntries: number;
  page: number;

  locationFilter: string;
  dateFrom: string;
  dateTo: string;
  minTemp: string;
  maxTemp: string;

  setLocationFilter: (v: string) => void;
  setDateFrom: (v: string) => void;
  setDateTo: (v: string) => void;
  setMinTemp: (v: string) => void;
  setMaxTemp: (v: string) => void;
  setPage: (updater: (p: number) => number) => void;

  resetFilters: () => void;
  handleExportCsv: () => Promise<void>;
  handleExportExcel: () => Promise<void>;
}

function normalizeDateRange(nextFrom: string, nextTo: string) {
  if (nextFrom && nextTo) {
    const from = new Date(nextFrom);
    const to = new Date(nextTo);
    if (to < from) {
      return { from: nextFrom, to: nextFrom };
    }
  }
  return { from: nextFrom, to: nextTo };
}

function normalizeTempRange(nextMin: string, nextMax: string) {
  if (nextMin !== '' && nextMax !== '') {
    const min = Number(nextMin);
    const max = Number(nextMax);
    if (!Number.isNaN(min) && !Number.isNaN(max) && max < min) {
      return { min: nextMin, max: nextMin };
    }
  }
  return { min: nextMin, max: nextMax };
}

export function WeatherTableTab(props: WeatherTableTabProps) {
  const {
    isDark,
    cardBg,
    labelText,
    inputBg,
    tableHeaderBg,
    tableRowEven,
    tableRowOdd,
    tableRowHover,
    paginationBtn,
    loading,
    error,
    entries,
    totalPages,
    totalEntries,
    page,
    locationFilter,
    dateFrom,
    dateTo,
    minTemp,
    maxTemp,
    setLocationFilter,
    setDateFrom,
    setDateTo,
    setMinTemp,
    setMaxTemp,
    setPage,
    resetFilters,
    handleExportCsv,
    handleExportExcel,
  } = props;

  const [selectedEntry, setSelectedEntry] = useState<Weather | null>(null);
  const [showEntryDetails, setShowEntryDetails] = useState(false);

  const filteredEntries = useMemo(() => entries, [entries]);

  const currentPage = Math.min(page, totalPages);
  const canPrev = currentPage > 1;
  const canNext = currentPage < totalPages;

  return (
    <Card
      className={`${cardBg} shadow-[0_0_40px_rgba(56,189,248,0.08)] rounded-3xl`}
    >
      <CardHeader className="border-b border-slate-800/40 pb-3">
        <CardTitle
          className={isDark ? 'text-slate-300' : 'text-slate-700'}
        >
          Registros de clima
        </CardTitle>
        <CardDescription
          className={isDark ? 'text-slate-400' : 'text-slate-500'}
        >
          Veja análises de clima com filtros,
          paginação e exportação para CSV/Excel.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3 pt-3">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
          <div className="space-y-1 md:col-span-2">
            <Label
              htmlFor="locationFilter"
              className={`text-xs ${labelText}`}
            >
              Localização
            </Label>
            <Input
              id="locationFilter"
              placeholder="Filtrar por localização"
              value={locationFilter}
              onChange={e => {
                setLocationFilter(e.target.value);
                setPage(() => 1);
              }}
              className={`${inputBg} rounded-xl`}
            />
          </div>

          <div className="space-y-1">
            <Label
              htmlFor="dateFrom"
              className={`text-xs ${labelText}`}
            >
              Data inicial
            </Label>
            <Input
              id="dateFrom"
              type="date"
              value={dateFrom}
              onChange={e => {
                const value = e.target.value;
                const { from, to } = normalizeDateRange(value, dateTo);
                setDateFrom(from);
                setDateTo(to);
                setPage(() => 1);
              }}
              className={`${inputBg} rounded-xl`}
            />
          </div>

          <div className="space-y-1">
            <Label
              htmlFor="dateTo"
              className={`text-xs ${labelText}`}
            >
              Data final
            </Label>
            <Input
              id="dateTo"
              type="date"
              value={dateTo}
              onChange={e => {
                const value = e.target.value;
                const { from, to } = normalizeDateRange(dateFrom, value);
                setDateFrom(from);
                setDateTo(to);
                setPage(() => 1);
              }}
              className={`${inputBg} rounded-xl`}
            />
          </div>

          <div className="space-y-1">
            <Label
              htmlFor="minTemp"
              className={`text-xs ${labelText}`}
            >
              Temp. mín. (°C)
            </Label>
            <Input
              id="minTemp"
              type="number"
              step="0.1"
              value={minTemp}
              onChange={e => {
                const value = e.target.value;
                const { min, max } = normalizeTempRange(value, maxTemp);
                setMinTemp(min);
                setMaxTemp(max);
                setPage(() => 1);
              }}
              className={`${inputBg} rounded-xl`}
            />
          </div>

          <div className="space-y-1">
            <Label
              htmlFor="maxTemp"
              className={`text-xs ${labelText}`}
            >
              Temp. máx. (°C)
            </Label>
            <Input
              id="maxTemp"
              type="number"
              step="0.1"
              value={maxTemp}
              onChange={e => {
                const value = e.target.value;
                const { min, max } = normalizeTempRange(minTemp, value);
                setMinTemp(min);
                setMaxTemp(max);
                setPage(() => 1);
              }}
              className={`${inputBg} rounded-xl`}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <Button
            variant="default"
            size="sm"
            type="button"
            className="bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white border-0 rounded-full px-4"
            onClick={resetFilters}
          >
            Limpar filtros
          </Button>

          <div className="space-x-2">
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={handleExportCsv}
              className={`rounded-full ${
                isDark
                  ? 'border-sky-500 text-sky-300 hover:bg-sky-500/10 hover:text-sky-100 bg-slate-900/80'
                  : 'border-sky-500 text-sky-700 hover:bg-sky-50 bg-white'
              }`}
            >
              Exportar CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={handleExportExcel}
              className={`rounded-full ${
                isDark
                  ? 'border-emerald-500 text-emerald-300 hover:bg-emerald-500/10 hover:text-emerald-100 bg-slate-900/80'
                  : 'border-emerald-500 text-emerald-700 hover:bg-emerald-50 bg-white'
              }`}
            >
              Exportar Excel
            </Button>
          </div>
        </div>

        {loading && (
          <p
            className={`text-sm pt-2 ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            Carregando...
          </p>
        )}

        {error && (
          <p className="text-sm text-red-500 whitespace-pre-line pt-2">
            {error}
          </p>
        )}

        {!loading && !error && (
          <>
            <div className="overflow-x-auto rounded-2xl border border-slate-800/40 bg-transparent">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className={`bg-gradient-to-r ${tableHeaderBg}`}>
                    <th className="px-4 py-3 text-left font-medium">Data</th>
                    <th className="px-4 py-3 text-left font-medium">
                      Localização
                    </th>
                    <th className="px-4 py-3 text-right font-medium">
                      Temp (°C)
                    </th>
                    <th className="px-4 py-3 text-right font-medium">
                      Umidade (%)
                    </th>
                    <th className="px-4 py-3 text-right font-medium">
                      Chuva (mm)
                    </th>
                    <th className="px-4 py-3 text-right font-medium">
                      Prob. Chuva (%)
                    </th>
                    <th className="px-4 py-3 text-right font-medium">
                      Vento (m/s)
                    </th>
                    <th className="px-4 py-3 text-right font-medium">
                      Nuvens (%)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEntries.length === 0 && (
                    <tr>
                      <td
                        colSpan={8}
                        className={`px-4 py-6 text-center ${
                          isDark ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        Nenhum resultado para os filtros selecionados.
                      </td>
                    </tr>
                  )}

                  {filteredEntries.map((entry, index) => (
                    <tr
                      key={entry._id}
                      onClick={() => {
                        setSelectedEntry(entry);
                        setShowEntryDetails(true);
                      }}
                      className={`cursor-pointer border-t ${
                        isDark ? 'border-slate-800/30' : 'border-slate-200'
                      } ${
                        index % 2 === 0 ? tableRowEven : tableRowOdd
                      } ${tableRowHover} transition-colors`}
                    >
                      <td
                        className={`px-4 py-2.5 ${
                          isDark ? 'text-slate-100' : 'text-slate-800'
                        }`}
                      >
                        {new Date(entry.date).toLocaleDateString('pt-BR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                        })}
                      </td>
                      <td
                        className={`px-4 py-2.5 ${
                          isDark ? 'text-slate-100' : 'text-slate-800'
                        }`}
                      >
                        {entry.location}
                      </td>
                      <td className="px-4 py-2.5 text-right text-sky-600">
                        {entry.temperature.toFixed(1)}
                      </td>
                      <td
                        className={`px-4 py-2.5 text-right ${
                          isDark ? 'text-slate-100' : 'text-slate-800'
                        }`}
                      >
                        {entry.humidity}
                      </td>
                      <td
                        className={`px-4 py-2.5 text-right ${
                          isDark ? 'text-slate-100' : 'text-slate-800'
                        }`}
                      >
                        {entry.rain}
                      </td>
                      <td
                        className={`px-4 py-2.5 text-right ${
                          isDark ? 'text-slate-100' : 'text-slate-800'
                        }`}
                      >
                        {entry.rainProbability}
                      </td>
                      <td
                        className={`px-4 py-2.5 text-right ${
                          isDark ? 'text-slate-100' : 'text-slate-800'
                        }`}
                      >
                        {entry.windSpeed.toFixed(1)}
                      </td>
                      <td
                        className={`px-4 py-2.5 text-right ${
                          isDark ? 'text-slate-100' : 'text-slate-800'
                        }`}
                      >
                        {entry.clouds}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between text-xs mt-3">
              <span
                className={isDark ? 'text-slate-400' : 'text-slate-600'}
              >
                Página {currentPage} de {totalPages} — {totalEntries} registros
              </span>
              <div className="space-x-2">
                <button
                  type="button"
                  disabled={!canPrev}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  className={paginationBtn}
                >
                  Anterior
                </button>
                <button
                  type="button"
                  disabled={!canNext}
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  className={paginationBtn}
                >
                  Próxima
                </button>
              </div>
            </div>

            {showEntryDetails && selectedEntry && (
              <div
                className={
                  isDark
                    ? 'mt-4 rounded-2xl border border-slate-800/60 bg-slate-950/60 p-4'
                    : 'mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4'
                }
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3
                      className={
                        isDark
                          ? 'text-sm font-semibold text-slate-100'
                          : 'text-sm font-semibold text-slate-800'
                      }
                    >
                      Detalhes do registro
                    </h3>
                    <p
                      className={
                        isDark
                          ? 'text-xs text-slate-400'
                          : 'text-xs text-slate-600'
                      }
                    >
                      Clique em outra linha da tabela para ver seus detalhes.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setShowEntryDetails(false);
                      setSelectedEntry(null);
                    }}
                    className={
                      isDark
                        ? 'rounded-full border-slate-700 text-slate-600 hover:bg-slate-600'
                        : 'rounded-full border-slate-300 text-slate-700 hover:bg-slate-100'
                    }
                  >
                    Fechar
                  </Button>
                </div>

                <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="space-y-0.5">
                    <dt
                      className={
                        isDark ? 'text-slate-400' : 'text-slate-500'
                      }
                    >
                      ID do registro
                    </dt>
                    <dd
                      className={
                        isDark
                          ? 'font-mono text-[11px] text-slate-200 break-all'
                          : 'font-mono text-[11px] text-slate-800 break-all'
                      }
                    >
                      {selectedEntry._id}
                    </dd>
                  </div>

                  <div className="space-y-0.5">
                    <dt
                      className={
                        isDark ? 'text-slate-400' : 'text-slate-500'
                      }
                    >
                      Data
                    </dt>
                    <dd
                      className={
                        isDark ? 'text-slate-100' : 'text-slate-800'
                      }
                    >
                      {new Date(selectedEntry.date).toLocaleString('pt-BR')}
                    </dd>
                  </div>

                  <div className="space-y-0.5">
                    <dt
                      className={
                        isDark ? 'text-slate-400' : 'text-slate-500'
                      }
                    >
                      Localização
                    </dt>
                    <dd
                      className={
                        isDark ? 'text-slate-100' : 'text-slate-800'
                      }
                    >
                      {selectedEntry.location}
                    </dd>
                  </div>

                  <div className="space-y-0.5">
                    <dt
                      className={
                        isDark ? 'text-slate-400' : 'text-slate-500'
                      }
                    >
                      Temperatura (°C)
                    </dt>
                    <dd
                      className={
                        isDark ? 'text-sky-300' : 'text-sky-700'
                      }
                    >
                      {selectedEntry.temperature.toFixed(1)}
                    </dd>
                  </div>

                  <div className="space-y-0.5">
                    <dt
                      className={
                        isDark ? 'text-slate-400' : 'text-slate-500'
                      }
                    >
                      Umidade (%)
                    </dt>
                    <dd
                      className={
                        isDark ? 'text-slate-100' : 'text-slate-800'
                      }
                    >
                      {selectedEntry.humidity}
                    </dd>
                  </div>

                  <div className="space-y-0.5">
                    <dt
                      className={
                        isDark ? 'text-slate-400' : 'text-slate-500'
                      }
                    >
                      Chuva (mm)
                    </dt>
                    <dd
                      className={
                        isDark ? 'text-slate-100' : 'text-slate-800'
                      }
                    >
                      {selectedEntry.rain}
                    </dd>
                  </div>

                  <div className="space-y-0.5">
                    <dt
                      className={
                        isDark ? 'text-slate-400' : 'text-slate-500'
                      }
                    >
                      Prob. chuva (%)
                    </dt>
                    <dd
                      className={
                        isDark ? 'text-slate-100' : 'text-slate-800'
                      }
                    >
                      {selectedEntry.rainProbability}
                    </dd>
                  </div>

                  <div className="space-y-0.5">
                    <dt
                      className={
                        isDark ? 'text-slate-400' : 'text-slate-500'
                      }
                    >
                      Vento (m/s)
                    </dt>
                    <dd
                      className={
                        isDark ? 'text-slate-100' : 'text-slate-800'
                      }
                    >
                      {selectedEntry.windSpeed.toFixed(1)}
                    </dd>
                  </div>

                  <div className="space-y-0.5">
                    <dt
                      className={
                        isDark ? 'text-slate-400' : 'text-slate-500'
                      }
                    >
                      Nuvens (%)
                    </dt>
                    <dd
                      className={
                        isDark ? 'text-slate-100' : 'text-slate-800'
                      }
                    >
                      {selectedEntry.clouds}
                    </dd>
                  </div>
                </dl>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}