import { useEffect, useState } from 'react';
import { apiFetch, setAuthToken } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Moon, Sun } from 'lucide-react';
import { DiscoverTab } from './DiscoverTab';
import { WeatherTableTab } from './WeatherTableTab';
import { WeatherChartsTab } from './WeatherChartsTab';
import { UsersTab } from './UsersTab';
import { AiInsightsTab } from './AiInsightsTab';
import { getAuthUser, type AuthUser } from '@/lib/auth';
import type { AiWeatherInsight } from './AiInsightsTab';
import type { Weather, WeatherApiResponse } from '@/types/weather';

interface DashboardProps {
  onLogout: () => void;
}

const DEFAULT_PAGE_SIZE = 10;
type TabId = 'table' | 'charts' | 'users' | 'discover' | 'ai';
type Theme = 'dark' | 'light';

export function Dashboard({ onLogout }: DashboardProps) {
  const [entries, setEntries] = useState<Weather[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [allEntries, setAllEntries] = useState<Weather[]>([]);
  const [loadingCharts, setLoadingCharts] = useState<boolean>(false);

  const [locationFilter, setLocationFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [minTemp, setMinTemp] = useState<string>('');
  const [maxTemp, setMaxTemp] = useState<string>('');

  const [page, setPage] = useState(1);
  const [limit] = useState(DEFAULT_PAGE_SIZE);
  const [totalPages, setTotalPages] = useState(1);
  const [totalEntries, setTotalEntries] = useState(0);

  const [activeTab, setActiveTab] = useState<TabId>('table');
  const [theme, setTheme] = useState<Theme>('dark');

  const [aiInsight, setAiInsight] = useState<AiWeatherInsight | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiIdInput, setAiIdInput] = useState('');

  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        params.set('page', String(page));
        params.set('limit', String(limit.toString()));

        if (locationFilter) params.set('location', locationFilter);
        if (dateFrom) params.set('dateFrom', dateFrom);
        if (dateTo) params.set('dateTo', dateTo);
        if (minTemp) params.set('minTemp', minTemp);
        if (maxTemp) params.set('maxTemp', maxTemp);

        const res = await apiFetch(`/weather?${params.toString()}`, {
          method: 'GET',
        });

        const raw = (await res.json()) as WeatherApiResponse;
        setEntries(raw.weatherEntries ?? []);
        setTotalPages(raw.totalPages ?? 1);
        setTotalEntries(raw.totalEntries ?? raw.weatherEntries?.length ?? 0);
      } catch (err: any) {
        setError(err.message ?? 'Erro ao carregar dados');
      } finally {
        setLoading(false);
      }
    })();
  }, [page, limit, locationFilter, dateFrom, dateTo, minTemp, maxTemp]);

  useEffect(() => {
    const stored = getAuthUser();
    if (stored) {
      setUser(stored);
    }
  }, []);

  useEffect(() => {
    (async () => {
      setLoadingCharts(true);
      try {
        const params = new URLSearchParams();

        params.set('page', '1');
        params.set('limit', '1000');

        if (locationFilter) params.set('location', locationFilter);
        if (dateFrom) params.set('dateFrom', dateFrom);
        if (dateTo) params.set('dateTo', dateTo);
        if (minTemp) params.set('minTemp', minTemp);
        if (maxTemp) params.set('maxTemp', maxTemp);

        const res = await apiFetch(`/weather?${params.toString()}`, {
          method: 'GET',
        });

        const raw = (await res.json()) as WeatherApiResponse;

        setAllEntries(raw.weatherEntries ?? []);
      } catch (err) {
        console.error('Erro ao carregar dados para gráficos', err);
      } finally {
        setLoadingCharts(false);
      }
    })();
  }, [locationFilter, dateFrom, dateTo, minTemp, maxTemp]);

  function handleLogout() {
    setAuthToken(null);
    onLogout();
  }

  function resetFilters() {
    setLocationFilter('');
    setDateFrom('');
    setDateTo('');
    setMinTemp('');
    setMaxTemp('');
    setPage(1);
  }

  async function handleExportCsv() {
    try {
      const params = new URLSearchParams();
      if (locationFilter) params.set('location', locationFilter);
      if (dateFrom) params.set('dateFrom', dateFrom);
      if (dateTo) params.set('dateTo', dateTo);
      if (minTemp) params.set('minTemp', minTemp);
      if (maxTemp) params.set('maxTemp', maxTemp);

      const url = `/weather/export/csv?${params.toString()}`;
      const res = await apiFetch(url, { method: 'GET' });
      const blob = await res.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = 'weather.csv';
      a.click();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error(err);
      alert('Erro ao exportar CSV');
    }
  }

  async function handleExportExcel() {
    try {
      const params = new URLSearchParams();
      if (locationFilter) params.set('location', locationFilter);
      if (dateFrom) params.set('dateFrom', dateFrom);
      if (dateTo) params.set('dateTo', dateTo);
      if (minTemp) params.set('minTemp', minTemp);
      if (maxTemp) params.set('maxTemp', maxTemp);

      const url = `/weather/export/xlsx?${params.toString()}`;
      const res = await apiFetch(url, { method: 'GET' });
      const blob = await res.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = 'weather.xlsx';
      a.click();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error(err);
      alert('Erro ao exportar Excel');
    }
  }

  async function fetchAiOverview() {
    setAiLoading(true);
    setAiError(null);
    setAiInsight(null);

    try {
      const res = await apiFetch('/ai/weather', { method: 'GET' });
      const data = (await res.json()) as AiWeatherInsight;
      setAiInsight(data);
    } catch (err: any) {
      setAiError(err.message ?? 'Erro ao gerar insights de IA.');
    } finally {
      setAiLoading(false);
    }
  }

  async function fetchAiByLocation() {
    if (!locationFilter) {
      setAiError('Defina uma localização no filtro para usar esta opção.');
      return;
    }

    setAiLoading(true);
    setAiError(null);
    setAiInsight(null);

    try {
      const encoded = encodeURIComponent(locationFilter);
      const res = await apiFetch(`/ai/weather/location/${encoded}`, {
        method: 'GET',
      });
      const data = (await res.json()) as AiWeatherInsight;
      setAiInsight(data);
    } catch (err: any) {
      setAiError(err.message ?? 'Erro ao gerar insights para a localização.');
    } finally {
      setAiLoading(false);
    }
  }

  async function fetchAiByEntryId() {
    const id = aiIdInput.trim();

    if (!id) {
      setAiError('Informe um ID de registro para gerar insights.');
      return;
    }

    setAiLoading(true);
    setAiError(null);
    setAiInsight(null);

    try {
      const res = await apiFetch(`/ai/weather/${id}`, {
        method: 'GET',
      });
      const data = (await res.json()) as AiWeatherInsight;
      setAiInsight(data);
    } catch (err: any) {
      setAiError(
        err.message ?? 'Erro ao gerar insights para o ID informado.',
      );
    } finally {
      setAiLoading(false);
    }
  }

  const isDark = theme === 'dark';

  const appBg = isDark
    ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-50'
    : 'bg-slate-100 text-slate-900';

  const headerBg = isDark
    ? 'bg-slate-950/70 border-slate-800/80'
    : 'bg-white/80 border-slate-200';

  const navBg = isDark
    ? 'bg-slate-950/60 border-slate-800/80'
    : 'bg-white/80 border-slate-200';

  const cardBg = isDark
    ? 'bg-slate-950/80 border-slate-800'
    : 'bg-white border-slate-200';

  const inputBg = isDark
    ? 'bg-slate-900/80 border-slate-700 text-slate-100 placeholder:text-slate-500'
    : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400';

  const labelText = isDark ? 'text-slate-300' : 'text-slate-700';

  const tableHeaderBg = isDark
    ? 'from-slate-900 via-slate-900 to-slate-950 text-slate-100'
    : 'from-slate-100 via-slate-100 to-slate-50 text-slate-700';

  const tableRowEven = isDark ? 'bg-slate-900/60' : 'bg-white';
  const tableRowOdd = isDark ? 'bg-slate-900/40' : 'bg-slate-50';
  const tableRowHover = isDark ? 'hover:bg-sky-900/30' : 'hover:bg-sky-50';

  const paginationBtnBase =
    'rounded-full border px-3 py-1 text-xs font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed';

  const paginationBtn = isDark
    ? `${paginationBtnBase} border-slate-700 bg-slate-900 text-slate-100 hover:bg-slate-800`
    : `${paginationBtnBase} border-slate-300 bg-slate-200 text-black hover:bg-slate-300`;

  const tabBaseClasses =
    'px-4 py-2 rounded-full text-sm font-medium transition-colors border';
  const tabActive = 'bg-blue-600 text-white border-blue-500 shadow-sm';
  const tabInactive = isDark
    ? 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
    : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200';

  return (
    <div className={`min-h-screen flex flex-col ${appBg}`}>
      <header className={`w-full border-b backdrop-blur ${headerBg}`}>
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-xl font-semibold tracking-tight">
                Relatório de Clima
              </h1>
              {user && (
                <p className={isDark ? 'text-xs text-slate-200' : 'text-xs text-slate-600'}>
                  Bem vindo,{' '}
                  <span className="font-semibold text-blue-400">
                    {user.nickname}
                  </span>
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))}
              className={`rounded-full px-3 py-2 h-9 w-9 flex items-center justify-center ${
                isDark
                  ? 'border-slate-700 bg-slate-900/60 text-slate-100 hover:bg-slate-800 hover:border-slate-500'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
              }`}
            >
              {isDark ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>

            <Button
              variant="outline"
              onClick={handleLogout}
              className={`rounded-full px-5 ${
                isDark
                  ? 'border-slate-700 bg-slate-900/60 text-slate-100 hover:bg-slate-800 hover:border-slate-500 hover:text-slate-100'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              Sair
            </Button>
          </div>
        </div>
      </header>

      <nav className={`border-b backdrop-blur ${navBg}`}>
        <div className="max-w-6xl mx-auto px-4 py-2 flex items-center justify-between">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('table')}
              className={`${tabBaseClasses} ${
                activeTab === 'table' ? tabActive : tabInactive
              }`}
            >
              Tabela
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('charts')}
              className={`${tabBaseClasses} ${
                activeTab === 'charts' ? tabActive : tabInactive
              }`}
            >
              Gráficos
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('users')}
              className={`${tabBaseClasses} ${
                activeTab === 'users' ? tabActive : tabInactive
              }`}
            >
              Usuários
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('ai')}
              className={`${tabBaseClasses} ${
                activeTab === 'ai' ? tabActive : tabInactive
              }`}
            >
              IA Insights
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('discover')}
              className={`${tabBaseClasses} ${
                activeTab === 'discover' ? tabActive : tabInactive
              }`}
            >
              Descobrir
            </button>
          </div>
          <span
            className={`hidden md:inline text-xs ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
          </span>
        </div>
      </nav>

      <main className="flex-1 w-full">
        <div className="max-w-6xl mx-auto px-4 py-6 space-y-4">
          {activeTab === 'table' && (
            <WeatherTableTab
              isDark={isDark}
              cardBg={cardBg}
              labelText={labelText}
              inputBg={inputBg}
              tableHeaderBg={tableHeaderBg}
              tableRowEven={tableRowEven}
              tableRowOdd={tableRowOdd}
              tableRowHover={tableRowHover}
              paginationBtn={paginationBtn}
              loading={loading}
              error={error}
              entries={entries}
              totalPages={totalPages}
              totalEntries={totalEntries}
              page={page}
              locationFilter={locationFilter}
              dateFrom={dateFrom}
              dateTo={dateTo}
              minTemp={minTemp}
              maxTemp={maxTemp}
              setLocationFilter={setLocationFilter}
              setDateFrom={setDateFrom}
              setDateTo={setDateTo}
              setMinTemp={setMinTemp}
              setMaxTemp={setMaxTemp}
              setPage={updater => setPage(updater)}
              resetFilters={resetFilters}
              handleExportCsv={handleExportCsv}
              handleExportExcel={handleExportExcel}
            />
          )}

          {activeTab === 'users' && (
            <UsersTab
              isDark={isDark}
              cardBg={cardBg}
              inputBg={inputBg}
              onLogout={handleLogout}
            />
          )}

          {activeTab === 'charts' && (
            <WeatherChartsTab
              isDark={isDark}
              cardBg={cardBg}
              loadingCharts={loadingCharts}
              allEntries={allEntries}
            />
          )}

          {activeTab === 'discover' && (
            <DiscoverTab isDark={isDark} cardBg={cardBg} />
          )}

          {activeTab === 'ai' && (
            <AiInsightsTab
              isDark={isDark}
              cardBg={cardBg}
              inputBg={inputBg}
              aiInsight={aiInsight}
              aiLoading={aiLoading}
              aiError={aiError}
              aiIdInput={aiIdInput}
              setAiIdInput={setAiIdInput}
              fetchAiOverview={fetchAiOverview}
              fetchAiByLocation={fetchAiByLocation}
              fetchAiByEntryId={fetchAiByEntryId}
            />
          )}
        </div>
      </main>
    </div>
  );
}
