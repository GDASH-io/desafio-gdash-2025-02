import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bug, Copy, CheckCircle2 } from "lucide-react";
import { useState } from "react";

interface DebugInsightsProps {
  data: any;
}

export default function DebugInsights({ data }: DebugInsightsProps) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="bg-gray-900 text-white border-yellow-500 border-2">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bug className="w-5 h-5 text-yellow-500" />
            <span className="text-yellow-500">Debug - Dados da API</span>
          </div>
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-2 px-3 py-1 bg-yellow-500 text-black rounded hover:bg-yellow-400 transition-colors text-sm"
          >
            {copied ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Copiado!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copiar JSON
              </>
            )}
          </button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Tipo do dado */}
          <div>
            <span className="text-yellow-500 font-semibold">Tipo: </span>
            <span className="text-green-400">{typeof data}</span>
          </div>

          {/* Se for string, mostra preview */}
          {typeof data === "string" && (
            <div>
              <span className="text-yellow-500 font-semibold">
                Preview (primeiros 500 chars):{" "}
              </span>
              <pre className="bg-gray-800 p-3 rounded mt-2 overflow-x-auto text-xs">
                {data.substring(0, 500)}...
              </pre>
            </div>
          )}

          {/* Se for objeto, mostra estrutura */}
          {typeof data === "object" && data !== null && (
            <div>
              <span className="text-yellow-500 font-semibold">Estrutura: </span>
              <div className="bg-gray-800 p-3 rounded mt-2 space-y-2 text-sm">
                {Object.keys(data).map((key) => (
                  <div key={key} className="flex gap-2">
                    <span className="text-purple-400">{key}:</span>
                    <span className="text-blue-400">{typeof data[key]}</span>
                    {Array.isArray(data[key]) && (
                      <span className="text-green-400">
                        (array com {data[key].length} itens)
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* JSON completo */}
          <div>
            <span className="text-yellow-500 font-semibold">
              JSON Completo:{" "}
            </span>
            <pre className="bg-gray-800 p-3 rounded mt-2 overflow-x-auto text-xs max-h-96 overflow-y-auto">
              {JSON.stringify(data, null, 2)}
            </pre>
          </div>

          {/* Verificações */}
          <div className="border-t border-gray-700 pt-4">
            <span className="text-yellow-500 font-semibold block mb-2">
              Verificações:{" "}
            </span>
            <div className="space-y-1 text-sm">
              <div className="flex items-center gap-2">
                {data?.alerts ? (
                  <span className="text-green-400">✓ Tem campo 'alerts'</span>
                ) : (
                  <span className="text-red-400">✗ Não tem campo 'alerts'</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {data?.classics ? (
                  <span className="text-green-400">✓ Tem campo 'classics'</span>
                ) : (
                  <span className="text-red-400">
                    ✗ Não tem campo 'classics'
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {data?.content ? (
                  <span className="text-green-400">✓ Tem campo 'content'</span>
                ) : (
                  <span className="text-red-400">
                    ✗ Não tem campo 'content'
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {typeof data === "string" ? (
                  <span className="text-blue-400">
                    ℹ É uma string (precisa fazer parse)
                  </span>
                ) : (
                  <span className="text-green-400">
                    ✓ É um objeto (estruturado)
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
