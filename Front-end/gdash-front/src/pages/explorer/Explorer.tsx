import { useEffect, useState } from "react";
import { ExplorerCard } from "../../components/explorer/ExplorerCard";
import { ExplorerPagination } from "../../components/explorer/ExplorerPagination";
import type { ExplorerItem } from "../../model/Explorer";
import { getExplorerExternalData } from "../../services/ExplorerExternalApi";


export default function Explorer() {
  const [itens, setItens] = useState<ExplorerItem[]>([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    loadData();
  }, [page]);

  async function loadData() {
    try {
      setLoading(true);
      const data = await getExplorerExternalData(page, limit);
      setItens(data.items);
      setTotalPages(data.totalPages);
    } catch (err) {
      console.error("Erro ao carregar Explorer", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl text-white font-bold mb-6">Explorer</h1>

      {loading ? (
        <p className="text-white">Carregando...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {itens.map(item => (
            <ExplorerCard key={item.id} item={item} />
          ))}
        </div>
      )}

      <div className="mt-6">
        <ExplorerPagination
          page={page}
          totalPages={totalPages}
          onChangePage={setPage}
        />
      </div>
    </div>
  );
}
