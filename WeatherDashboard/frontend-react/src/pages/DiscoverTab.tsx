import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

import type { EldenBoss, EldenBossApiResponse } from '@/types/eldenRing';

interface DiscoverTabProps {
  isDark: boolean;
  cardBg: string;
}

export function DiscoverTab({ isDark, cardBg }: DiscoverTabProps) {
  const [bosses, setBosses] = useState<EldenBoss[]>([]);
  const [bossesLoading, setBossesLoading] = useState(false);
  const [bossesError, setBossesError] = useState<string | null>(null);
  const [bossesPage, setBossesPage] = useState(0);
  const [bossesTotalPages, setBossesTotalPages] = useState(1);
  const [bossesSearch, setBossesSearch] = useState('');
  const [selectedBoss, setSelectedBoss] = useState<EldenBoss | null>(null);

  async function fetchBosses(page = 0) {
    setBossesLoading(true);
    setBossesError(null);

    try {
      const limit = 9;

      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', String(limit));

      if (bossesSearch.trim()) {
        params.set('name', bossesSearch.trim());
      }

      const res = await apiFetch(
        `/external-api/bosses?${params.toString()}`,
        { method: 'GET' },
      );

      const data = (await res.json()) as EldenBossApiResponse;

      setBosses(data.data ?? []);
      setBossesPage(page);

      const apiTotalPages = data.totalPages ?? 0;
      const realTotalPages = apiTotalPages > 0 ? apiTotalPages + 1 : 1;
      setBossesTotalPages(realTotalPages);
    } catch (err: any) {
      setBossesError(
        err.message ?? 'Erro ao carregar bosses de Elden Ring.',
      );
    } finally {
      setBossesLoading(false);
    }
  }

  async function fetchBossDetails(id: string) {
    setBossesLoading(true);
    setBossesError(null);
    try {
      const res = await apiFetch(`/external-api/bosses/${id}`, {
        method: 'GET',
      });

      const raw = await res.json();
      const boss = raw && raw.data ? (raw.data as EldenBoss) : (raw as EldenBoss);
      setSelectedBoss(boss);
    } catch (err: any) {
      setBossesError(
        err.message ?? 'Erro ao carregar detalhes do boss.',
      );
    } finally {
      setBossesLoading(false);
    }
  }

  useEffect(() => {
    fetchBosses(0);
  }, []);

  return (
    <>
      <Card
        className={`${cardBg} shadow-[0_0_40px_rgba(148,163,184,0.35)] rounded-3xl`}
      >
        <CardHeader
          className={`pb-3 border-b ${
            isDark ? 'border-slate-800/60' : 'border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle
                className={
                  isDark
                    ? 'text-base font-semibold text-slate-100'
                    : 'text-base font-semibold text-slate-800'
                }
              >
                Elden Ring – Lista de Bosses
              </CardTitle>
              <CardDescription
                className={
                  isDark ? 'text-xs text-slate-400' : 'text-xs text-slate-600'
                }
              >
                Veja os chefes de Elden Ring.
              </CardDescription>
            </div>
            <span
              className={
                isDark
                  ? 'hidden md:inline text-[10px] uppercase tracking-[0.2em] text-yellow-400/80'
                  : 'hidden md:inline text-[10px] uppercase tracking-[0.2em] text-yellow-600/80'
              }
            >
              Terras Intermédias
            </span>
          </div>
        </CardHeader>

        <CardContent className="pt-4 space-y-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div className="flex-1 max-w-md space-y-1">
              <Label
                htmlFor="bossSearch"
                className={
                  isDark ? 'text-xs text-slate-200' : 'text-xs text-slate-700'
                }
              >
                Procurar boss por nome
              </Label>
              <div className="flex gap-2">
                <Input
                  id="bossSearch"
                  placeholder="Ex: Mohg, Godrick, Malenia..."
                  value={bossesSearch}
                  onChange={e => setBossesSearch(e.target.value)}
                  className={`rounded-full ${
                    isDark
                      ? 'bg-slate-950/80 border-slate-700 text-slate-100 placeholder:text-slate-500'
                      : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400'
                  }`}
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={() => fetchBosses(0)}
                  disabled={bossesLoading}
                  className="rounded-full bg-gradient-to-r from-yellow-500 to-amber-600 text-slate-950"
                >
                  Buscar
                </Button>
              </div>
              <p
                className={
                  isDark ? 'text-[11px] text-slate-400' : 'text-[11px] text-slate-600'
                }
              >
                Dica: deixe em branco para ver todos da página atual.
              </p>
            </div>

            <div
              className={
                isDark
                  ? 'flex items-center gap-3 text-xs text-slate-300'
                  : 'flex items-center gap-3 text-xs text-slate-700'
              }
            >
              <button
                type="button"
                disabled={bossesLoading || bossesPage <= 0}
                onClick={() => fetchBosses(bossesPage - 1)}
                className={`px-3 py-1 rounded-full border text-xs ${
                  isDark
                    ? 'border-slate-700 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed'
                    : 'border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed'
                }`}
              >
                Página anterior
              </button>
              <span>
                Página {bossesPage + 1} de {bossesTotalPages}
              </span>
              <button
                type="button"
                disabled={bossesLoading || bossesPage >= bossesTotalPages - 1}
                onClick={() => fetchBosses(bossesPage + 1)}
                className={`px-3 py-1 rounded-full border text-xs ${
                  isDark
                    ? 'border-slate-700 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed'
                    : 'border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed'
                }`}
              >
                Próxima página
              </button>
            </div>
          </div>

          {bossesError && (
            <p className="text-sm text-red-500 whitespace-pre-line">
              {bossesError}
            </p>
          )}

          {bossesLoading && (
            <p
              className={
                isDark ? 'text-sm text-slate-200' : 'text-sm text-slate-700'
              }
            >
              Carregando bosses...
            </p>
          )}

          {!bossesLoading && !bossesError && (
            <>
              {bosses.length === 0 ? (
                <p
                  className={
                    isDark ? 'text-sm text-slate-200' : 'text-sm text-slate-700'
                  }
                >
                  Nenhum boss encontrado para esse filtro.
                </p>
              ) : (
                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {bosses.map(boss => (
                    <button
                      key={boss.id}
                      type="button"
                      onClick={() => fetchBossDetails(boss.id)}
                      className={`group text-left rounded-2xl border transition-all overflow-hidden ${
                        isDark
                          ? 'border-slate-800 bg-slate-950/90 hover:bg-slate-900 hover:border-yellow-500/70 shadow-[0_0_25px_rgba(15,23,42,0.9)]'
                          : 'border-slate-200 bg-white hover:bg-slate-100 hover:border-yellow-500/70 shadow-sm'
                      }`}
                    >
                      <div
                        className={`h-24 flex items-center justify-between px-4 ${
                          isDark
                            ? 'bg-gradient-to-r from-slate-950 via-slate-900 to-slate-800'
                            : 'bg-gradient-to-r from-slate-100 via-slate-50 to-white'
                        }`}
                      >
                        <div>
                          <h3
                            className={
                              isDark
                                ? 'text-sm font-semibold text-slate-100 group-hover:text-yellow-300'
                                : 'text-sm font-semibold text-slate-800 group-hover:text-yellow-700'
                            }
                          >
                            {boss.name}
                          </h3>
                          <p
                            className={
                              isDark
                                ? 'text-[11px] text-slate-400 mt-1'
                                : 'text-[11px] text-slate-600 mt-1'
                            }
                          >
                            {boss.region || 'Região desconhecida'}
                          </p>
                        </div>
                        <span
                          className={
                            isDark
                              ? 'text-[10px] text-yellow-400/90 uppercase tracking-[0.2em]'
                              : 'text-[10px] text-yellow-600/90 uppercase tracking-[0.2em]'
                          }
                        >
                          Boss
                        </span>
                      </div>
                      <div
                        className={
                          isDark
                            ? 'p-3 space-y-1.5 text-xs text-slate-100'
                            : 'p-3 space-y-1.5 text-xs text-slate-800'
                        }
                      >
                        {boss.location && (
                          <p
                            className={
                              isDark ? 'text-slate-300' : 'text-slate-700'
                            }
                          >
                            Localização:{' '}
                            <span
                              className={
                                isDark ? 'text-slate-50' : 'text-slate-900'
                              }
                            >
                              {boss.location}
                            </span>
                          </p>
                        )}
                        {boss.description && (
                          <p
                            className={
                              isDark
                                ? 'text-[11px] text-slate-300 line-clamp-3'
                                : 'text-[11px] text-slate-700 line-clamp-3'
                            }
                          >
                            {boss.description}
                          </p>
                        )}
                        <p
                          className={
                            isDark
                              ? 'mt-2 text-[11px] text-yellow-300/90 group-hover:text-yellow-200'
                              : 'mt-2 text-[11px] text-yellow-700/90 group-hover:text-yellow-600'
                          }
                        >
                          Ver detalhes →
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {selectedBoss && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
          <div
            className={
              isDark
                ? 'w-full max-w-3xl mx-4 rounded-3xl border border-slate-700 bg-slate-950/95 text-slate-50 shadow-2xl'
                : 'w-full max-w-3xl mx-4 rounded-3xl border border-slate-200 bg-white text-slate-900 shadow-2xl'
            }
          >
            <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-700/60">
              <div className="flex items-center gap-4">
                {selectedBoss.image && (
                  <img
                    src={selectedBoss.image}
                    alt={selectedBoss.name}
                    className="w-20 h-20 rounded-xl object-cover border border-slate-700/70 bg-slate-900/80"
                  />
                )}
                <div>
                  <h2
                    className={
                      isDark
                        ? 'text-lg font-semibold text-yellow-300'
                        : 'text-lg font-semibold text-yellow-700'
                    }
                  >
                    {selectedBoss.name}
                  </h2>
                  <p
                    className={
                      isDark
                        ? 'text-[12px] text-slate-300'
                        : 'text-[12px] text-slate-600'
                    }
                  >
                    {selectedBoss.region || 'Região desconhecida'} •{' '}
                    {selectedBoss.location || 'Localização desconhecida'}
                  </p>
                  <p
                    className={
                      isDark
                        ? 'mt-1 text-[11px] text-slate-400'
                        : 'mt-1 text-[11px] text-slate-500'
                    }
                  >
                    ID:{' '}
                    <span className="font-mono break-all">
                      {selectedBoss.id}
                    </span>
                  </p>
                </div>
              </div>

              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setSelectedBoss(null)}
                className={
                  isDark
                    ? 'mt-1 rounded-full border-slate-700 text-slate-600 hover:bg-slate-600'
                    : 'mt-1 rounded-full border-slate-300 text-slate-700 hover:bg-slate-100'
                }
              >
                Fechar
              </Button>
            </div>

            <div className="px-6 py-5 space-y-5 text-sm max-h-[75vh] overflow-y-auto">
              {selectedBoss.description && (
                <section>
                  <h3
                    className={
                      isDark
                        ? 'text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400 mb-1.5'
                        : 'text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500 mb-1.5'
                    }
                  >
                    Descrição
                  </h3>
                  <p
                    className={
                      isDark
                        ? 'text-[15px] text-slate-100'
                        : 'text-[15px] text-slate-800'
                    }
                  >
                    {selectedBoss.description}
                  </p>
                </section>
              )}

              {selectedBoss.healthPoints && (
                <section>
                  <h3
                    className={
                      isDark
                        ? 'text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400 mb-1.5'
                        : 'text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500 mb-1.5'
                    }
                  >
                    Pontos de vida
                  </h3>
                  <p
                    className={
                      isDark
                        ? 'font-mono text-[15px] text-slate-100'
                        : 'font-mono text-[15px] text-slate-800'
                    }
                  >
                    {selectedBoss.healthPoints.trim()}
                  </p>
                </section>
              )}

              {selectedBoss.drops && selectedBoss.drops.length > 0 && (
                <section>
                  <h3
                    className={
                      isDark
                        ? 'text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400 mb-1.5'
                        : 'text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500 mb-1.5'
                    }
                  >
                    Drops
                  </h3>
                  <ul className="list-disc pl-5 space-y-1.5 text-[14px]">
                    {selectedBoss.drops.map((drop, idx) => (
                      <li
                        key={idx}
                        className={
                          isDark ? 'text-slate-100' : 'text-slate-800'
                        }
                      >
                        {drop}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}