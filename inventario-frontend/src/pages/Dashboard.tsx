import { useMemo } from 'react';
import { useInventoryStore } from '../store/store';

export default function Dashboard() {
  const { items, inventory } = useInventoryStore();

  const kpis = useMemo(() => {
    const totalSkus = items.length;
    const totalQty = inventory.reduce((sum, r) => sum + r.quantity, 0);
    const belowMin = items.filter((i) => {
      const qty = inventory.filter((r) => r.itemId === i.id).reduce((s, r) => s + r.quantity, 0);
      return (i.minQuantity ?? 0) > 0 && qty < (i.minQuantity ?? 0);
    }).length;
    return { totalSkus, totalQty, belowMin };
  }, [items, inventory]);

  return (
    <div className="rounded-xl p-6 bg-purple-300 text-black animate-fade-in">
      <h2 className="text-2xl font-semibold mb-4">Dashboard</h2>
      <div className="grid md:grid-cols-3 gap-4">
        <div className="p-4 border rounded bg-white/80 backdrop-blur transition-shadow hover:shadow-md">
          <div className="text-sm text-neutral-700">Artículos</div>
          <div className="text-3xl font-semibold">{kpis.totalSkus}</div>
        </div>
        <div className="p-4 border rounded bg-white/80 backdrop-blur transition-shadow hover:shadow-md">
          <div className="text-sm text-neutral-700">Unidades en stock</div>
          <div className="text-3xl font-semibold">{kpis.totalQty}</div>
        </div>
        <div className="p-4 border rounded bg-white/80 backdrop-blur transition-shadow hover:shadow-md">
          <div className="text-sm text-neutral-700">Bajo mínimo</div>
          <div className="text-3xl font-semibold">{kpis.belowMin}</div>
        </div>
      </div>
    </div>
  );
}
