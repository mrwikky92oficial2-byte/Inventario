import { useMemo, useState } from 'react';
import { useInventoryStore } from '../store/store';

export default function Inventory() {
  const { items, locations, inventory } = useInventoryStore();
  const [locationId, setLocationId] = useState<string>('all');
  const [q, setQ] = useState('');

  const rows = useMemo(() => {
    const byKey = new Map<string, number>();
    const relevant = locationId === 'all' ? inventory : inventory.filter(r => r.locationId === locationId);
    for (const r of relevant) {
      const key = `${r.itemId}`;
      byKey.set(key, (byKey.get(key) ?? 0) + r.quantity);
    }
    return items
      .filter(i => i.name.toLowerCase().includes(q.toLowerCase()) || i.sku.toLowerCase().includes(q.toLowerCase()))
      .map(i => ({
        item: i,
        quantity: byKey.get(i.id) ?? 0,
        min: i.minQuantity ?? 0,
        max: i.maxQuantity ?? 0,
      }));
  }, [inventory, items, locationId, q]);

  function locationName(id: string) {
    if (id === 'all') return 'Todas las ubicaciones';
    return locations.find(l => l.id === id)?.name ?? 'Desconocida';
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">Inventario</h2>
        <div className="flex gap-2 items-center">
          <select className="border rounded px-3 py-2" value={locationId} onChange={(e) => setLocationId((e.target as HTMLSelectElement).value)}>
            <option value="all">Todas las ubicaciones</option>
            {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <input className="border rounded px-3 py-2" placeholder="Buscar SKU o nombre" value={q} onChange={(e) => setQ((e.target as HTMLInputElement).value)} />
        </div>
      </div>

      <table className="w-full text-sm border border-neutral-200 rounded overflow-hidden">
        <thead className="bg-neutral-50">
          <tr>
            <th className="text-left p-2 border-b">SKU</th>
            <th className="text-left p-2 border-b">Artículo</th>
            <th className="text-left p-2 border-b">Ubicación</th>
            <th className="text-left p-2 border-b">Cantidad</th>
            <th className="text-left p-2 border-b">Mínimo</th>
            <th className="text-left p-2 border-b">Máximo</th>
            <th className="text-left p-2 border-b">Estado</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.item.id} className="odd:bg-white even:bg-neutral-50">
              <td className="p-2 border-b">{r.item.sku}</td>
              <td className="p-2 border-b">{r.item.name}</td>
              <td className="p-2 border-b">{locationName(locationId)}</td>
              <td className="p-2 border-b">{r.quantity}</td>
              <td className="p-2 border-b">{r.min}</td>
              <td className="p-2 border-b">{r.max}</td>
              <td className="p-2 border-b">{r.quantity < r.min ? 'Bajo mínimo' : r.quantity > r.max ? 'Sobre stock' : 'OK'}</td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td className="p-3 text-center text-neutral-500" colSpan={7}>Sin resultados</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
