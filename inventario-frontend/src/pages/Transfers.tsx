import { useMemo, useState } from 'react';
import { useInventoryStore } from '../store/store';
import type { Transfer } from '../store/types';

export default function Transfers() {
  const { items, locations, transfers, createTransfer, completeTransfer } = useInventoryStore();
  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [lines, setLines] = useState<Array<{ itemId: string; quantity: number }>>([]);

  const canSubmit = useMemo(() => fromId && toId && fromId !== toId && lines.length > 0 && lines.every(l => l.itemId && l.quantity > 0), [fromId, toId, lines]);

  function addLine() { setLines([...lines, { itemId: '', quantity: 0 }]); }
  function updateLine(idx: number, patch: Partial<{ itemId: string; quantity: number }>) { setLines(lines.map((l, i) => i === idx ? { ...l, ...patch } : l)); }
  function removeLine(idx: number) { setLines(lines.filter((_, i) => i !== idx)); }

  function submit() {
    if (!canSubmit) return;
    const t: Transfer = {
      id: crypto.randomUUID(),
      fromLocationId: fromId,
      toLocationId: toId,
      status: 'requested',
      createdAt: new Date().toISOString(),
      lines: lines.map(l => ({ itemId: l.itemId, quantity: l.quantity })),
    };
    createTransfer(t);
    setLines([]); setFromId(''); setToId('');
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Transferencias</h2>

      <div className="grid md:grid-cols-3 gap-3">
        <label className="text-sm">
          <div className="text-neutral-700 mb-1">Desde</div>
          <select className="border rounded px-3 py-2 w-full" value={fromId} onChange={(e) => setFromId((e.target as HTMLSelectElement).value)}>
            <option value="">Seleccionar</option>
            {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </label>
        <label className="text-sm">
          <div className="text-neutral-700 mb-1">Hacia</div>
          <select className="border rounded px-3 py-2 w-full" value={toId} onChange={(e) => setToId((e.target as HTMLSelectElement).value)}>
            <option value="">Seleccionar</option>
            {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </label>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-medium">Líneas</h3>
          <button className="px-3 py-2 rounded border" onClick={addLine}>Agregar línea</button>
        </div>
        {lines.length === 0 && <div className="text-sm text-neutral-500">Agrega artículos a transferir.</div>}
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
        <button className="px-4 py-2 rounded bg-black text-white disabled:opacity-50" disabled={!canSubmit} onClick={submit}>Solicitar transferencia</button>
      </div>

      <div className="space-y-3">
        <h3 className="font-medium">Transferencias recientes</h3>
        <table className="w-full text-sm border border-neutral-200 rounded overflow-hidden">
          <thead className="bg-neutral-50">
            <tr>
              <th className="text-left p-2 border-b">Fecha</th>
              <th className="text-left p-2 border-b">Desde</th>
              <th className="text-left p-2 border-b">Hacia</th>
              <th className="text-left p-2 border-b">Estado</th>
              <th className="text-left p-2 border-b">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {transfers.slice().reverse().map(t => (
              <tr key={t.id} className="odd:bg-white even:bg-neutral-50">
                <td className="p-2 border-b">{new Date(t.createdAt).toLocaleString()}</td>
                <td className="p-2 border-b">{locations.find(l => l.id === t.fromLocationId)?.name ?? t.fromLocationId}</td>
                <td className="p-2 border-b">{locations.find(l => l.id === t.toLocationId)?.name ?? t.toLocationId}</td>
                <td className="p-2 border-b">{t.status}</td>
                <td className="p-2 border-b space-x-2">
                  {t.status !== 'completed' && (
                    <button className="px-2 py-1 rounded border" onClick={() => completeTransfer(t.id)}>Completar</button>
                  )}
                </td>
              </tr>
            ))}
            {transfers.length === 0 && (
              <tr>
                <td className="p-3 text-center text-neutral-500" colSpan={5}>Sin transferencias</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
