import { useMemo, useState } from 'react';
import { useInventoryStore } from '../store/store';
import type { PurchaseOrder } from '../store/types';

export default function PurchaseOrders() {
  const { items, purchaseOrders, createPO, receivePO } = useInventoryStore();
  const [supplier, setSupplier] = useState('');
  const [lines, setLines] = useState<Array<{ itemId: string; quantity: number; unitCost: number }>>([]);

  const canSubmit = useMemo(() => supplier && lines.length > 0 && lines.every(l => l.itemId && l.quantity > 0 && l.unitCost > 0), [supplier, lines]);

  function addLine() { setLines([...lines, { itemId: '', quantity: 0, unitCost: 0 }]); }
  function updateLine(idx: number, patch: Partial<{ itemId: string; quantity: number; unitCost: number }>) { setLines(lines.map((l, i) => i === idx ? { ...l, ...patch } : l)); }
  function removeLine(idx: number) { setLines(lines.filter((_, i) => i !== idx)); }

  function submit() {
    if (!canSubmit) return;
    const po: PurchaseOrder = {
      id: crypto.randomUUID(),
      supplierName: supplier,
      status: 'ordered',
      createdAt: new Date().toISOString(),
      lines: lines.map(l => ({ itemId: l.itemId, quantity: l.quantity, unitCost: l.unitCost })),
    };
    createPO(po);
    setSupplier(''); setLines([]);
  }

  function receive(poId: string) {
    const po = purchaseOrders.find(p => p.id === poId);
    if (!po) return;
    // receive full order into default warehouse
    const linesReceived = po.lines.map(l => ({ itemId: l.itemId, quantity: l.quantity }));
    receivePO(poId, linesReceived);
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Órdenes de compra</h2>

      <div className="space-y-3">
        <div className="flex items-end gap-3">
          <label className="text-sm flex-1">
            <div className="text-neutral-700 mb-1">Proveedor</div>
            <input className="border rounded px-3 py-2 w-full" value={supplier} onChange={(e) => setSupplier((e.target as HTMLInputElement).value)} />
          </label>
          <button className="px-3 py-2 rounded border" onClick={addLine}>Agregar línea</button>
          <button className="px-3 py-2 rounded bg-black text-white disabled:opacity-50" disabled={!canSubmit} onClick={submit}>Crear PO</button>
        </div>

        {lines.length === 0 && <div className="text-sm text-neutral-500">Agrega líneas de artículos para el pedido.</div>}

        {lines.map((line, idx) => (
          <div key={idx} className="grid md:grid-cols-[1fr_140px_140px_80px] gap-3 items-end">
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
            <label className="text-sm">
              <div className="text-neutral-700 mb-1">Costo unitario</div>
              <input type="number" step="0.01" className="border rounded px-3 py-2 w-full" value={line.unitCost} onChange={(e) => updateLine(idx, { unitCost: parseFloat((e.target as HTMLInputElement).value) || 0 })} />
            </label>
            <div className="flex gap-2">
              <button className="px-3 py-2 rounded border" onClick={() => removeLine(idx)}>Quitar</button>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <h3 className="font-medium">Órdenes recientes</h3>
        <table className="w-full text-sm border border-neutral-200 rounded overflow-hidden">
          <thead className="bg-neutral-50">
            <tr>
              <th className="text-left p-2 border-b">Fecha</th>
              <th className="text-left p-2 border-b">Proveedor</th>
              <th className="text-left p-2 border-b">Estado</th>
              <th className="text-left p-2 border-b">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {purchaseOrders.slice().reverse().map(po => (
              <tr key={po.id} className="odd:bg-white even:bg-neutral-50">
                <td className="p-2 border-b">{new Date(po.createdAt).toLocaleString()}</td>
                <td className="p-2 border-b">{po.supplierName}</td>
                <td className="p-2 border-b">{po.status}</td>
                <td className="p-2 border-b space-x-2">
                  {po.status !== 'received' && (
                    <button className="px-2 py-1 rounded border" onClick={() => receive(po.id)}>Recibir todo</button>
                  )}
                </td>
              </tr>
            ))}
            {purchaseOrders.length === 0 && (
              <tr>
                <td className="p-3 text-center text-neutral-500" colSpan={4}>Sin órdenes</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
