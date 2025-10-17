import { useMemo, useState } from 'react';
import { useInventoryStore } from '../store/store';
import type { Receiving } from '../store/types';

export default function Receiving() {
  const { items, locations, receive } = useInventoryStore();
  const [locationId, setLocationId] = useState<string>('');
  const [lines, setLines] = useState<Array<{ itemId: string; quantity: number }>>([]);
  const [note, setNote] = useState('');

  const canSubmit = useMemo(() => locationId && lines.length > 0 && lines.every(l => l.itemId && l.quantity > 0), [locationId, lines]);

  function addLine() {
    setLines([...lines, { itemId: '', quantity: 0 }]);
  }

  function updateLine(idx: number, patch: Partial<{ itemId: string; quantity: number }>) {
    setLines(lines.map((l, i) => i === idx ? { ...l, ...patch } : l));
  }

  function removeLine(idx: number) {
    setLines(lines.filter((_, i) => i !== idx));
  }

  function submit() {
    if (!canSubmit) return;
    const rec: Receiving = {
      id: crypto.randomUUID(),
      locationId,
      date: new Date().toISOString(),
      notes: note,
      lines: lines.map(l => ({ itemId: l.itemId, quantity: l.quantity })),
    };
    receive(rec);
    setLines([]);
    setNote('');
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Recepción de inventario</h2>

      <div className="flex gap-3 items-center">
        <label className="text-sm">
          <div className="text-neutral-700 mb-1">Ubicación</div>
          <select className="border rounded px-3 py-2 min-w-64" value={locationId} onChange={(e) => setLocationId((e.target as HTMLSelectElement).value)}>
            <option value="">Seleccionar</option>
            {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </label>
        <label className="text-sm flex-1">
          <div className="text-neutral-700 mb-1">Notas</div>
          <input className="border rounded px-3 py-2 w-full" value={note} onChange={(e) => setNote((e.target as HTMLInputElement).value)} />
        </label>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-medium">Líneas</h3>
          <button className="px-3 py-2 rounded border" onClick={addLine}>Agregar línea</button>
        </div>

        {lines.length === 0 && <div className="text-sm text-neutral-500">Agrega líneas de artículos a recibir.</div>}

        {lines.map((line, idx) => (
          <div key={idx} className="grid md:grid-cols-[1fr_160px_100px] gap-3 items-end">
            <label className="text-sm">
              <div className="text-neutral-700 mb-1">Artículo</div>
              <select className="border rounded px-3 py-2 w-full" value={line.itemId} onChange={(e) => updateLine(idx, { itemId: (e.target as HTMLSelectElement).value })}>
                <option value="">Seleccionar</option>
                {items.map(it => <option key={it.id} value={it.id}>{it.sku} - {it.name}</option>)}
              </select>
            </label>
            <label className="text-sm">
              <div className="text-neutral-700 mb-1">Cantidad</div>
              <input type="number" className="border rounded px-3 py-2 w-full" value={line.quantity} onChange={(e) => updateLine(idx, { quantity: parseFloat((e.target as HTMLInputElement).value) || 0 })} />
            </label>
            <div className="flex gap-2">
              <button className="px-3 py-2 rounded border" onClick={() => removeLine(idx)}>Quitar</button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <button className="px-4 py-2 rounded bg-black text-white disabled:opacity-50" disabled={!canSubmit} onClick={submit}>Registrar recepción</button>
      </div>
    </div>
  );
}
