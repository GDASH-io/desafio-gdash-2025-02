import type { ExplorerItem } from "../../model/Explorer";

interface Props {
  item: ExplorerItem;
}

export function ExplorerCard({ item }: Props) {
  return (
    <div className="flex bg-[#1E293B] p-4 rounded-xl shadow-md border border-white/10 hover:border-[#3B82F6] hover:shadow-lg transition cursor-pointer">
      {item.image && (
        <img
          src={item.image}
          alt={item.name}
          className="w-24 h-24 object-cover rounded-md flex-shrink-0"
        />
      )}

      <div className="ml-4 flex flex-col justify-between">
        <div>
          <h3 className="text-white text-md font-semibold">{item.name}</h3>
          {item.description && (
            <p className="text-[#94A3B8] text-sm mt-1 line-clamp-2">{item.description}</p>
          )}
        </div>

        {item.type && (
          <span className="mt-2 inline-block text-xs bg-[#3B82F6] px-2 py-1 rounded-md text-white">
            {item.type}
          </span>
        )}
      </div>
    </div>
  );
}
