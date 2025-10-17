import { useMemo, useState } from 'react';
import { useInventoryStore } from '../store/store';
import type { Item } from '../store/types';
import { NumberInput, Section, Switch, TextInput } from '../components/Form';

export default function Items() {
  const { items, addItem, updateItem, deleteItem } = useInventoryStore();
  const [editing, setEditing] = useState<Item | null>(null);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) => i.sku.toLowerCase().includes(q) || i.name.toLowerCase().includes(q),
    );
  }, [items, query]);

  function startCreate() {
    setEditing({
      id: crypto.randomUUID(),
      sku: '',
      name: '',
      description: '',
      minQuantity: 0,
      maxQuantity: 0,
      purchasePrice: 0,
      salePrice: 0,
      isActive: true,
    });
  }

  function save() {
    if (!editing) return;
    const has = items.some((i) => i.id === editing.id);
    if (has) updateItem(editing);
    else addItem(editing);
    setEditing(null);
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Artículos</h2>
        <button className="px-3 py-2 rounded bg-purple-600 text-white hover:bg-purple-700 transition-colors" onClick={startCreate}>
          Nuevo artículo
        </button>
      </div>

      <div className="flex gap-3 items-center">
        <input
          placeholder="Buscar por SKU o nombre"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="border rounded px-3 py-2 w-full"
        />
      </div>

      <table className="w-full text-sm border border-neutral-200 rounded overflow-hidden">
        <thead className="bg-neutral-50">
          <tr>
            <th className="text-left p-2 border-b">SKU</th>
            <th className="text-left p-2 border-b">Nombre</th>
            <th className="text-left p-2 border-b">Min</th>
            <th className="text-left p-2 border-b">Max</th>
            <th className="text-left p-2 border-b">Compra</th>
            <th className="text-left p-2 border-b">Venta</th>
            <th className="text-left p-2 border-b">Estado</th>
            <th className="text-left p-2 border-b">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((i) => (
            <tr key={i.id} className="odd:bg-white even:bg-neutral-50 hover:bg-purple-50 transition-colors">
              <td className="p-2 border-b">{i.sku}</td>
              <td className="p-2 border-b">{i.name}</td>
              <td className="p-2 border-b">{i.minQuantity ?? 0}</td>
              <td className="p-2 border-b">{i.maxQuantity ?? 0}</td>
              <td className="p-2 border-b">${i.purchasePrice.toFixed(2)}</td>
              <td className="p-2 border-b">${i.salePrice.toFixed(2)}</td>
              <td className="p-2 border-b">{i.isActive ? 'Activo' : 'Inactivo'}</td>
              <td className="p-2 border-b space-x-2">
                <button className="px-2 py-1 rounded border transition-colors hover:bg-neutral-100" onClick={() => setEditing(i)}>
                  Editar
                </button>
                <button className="px-2 py-1 rounded border text-red-600 transition-colors hover:bg-red-50" onClick={() => deleteItem(i.id)}>
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && (
            <tr>
              <td className="p-3 text-center text-neutral-500" colSpan={8}>
                Sin resultados
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {editing && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded shadow-lg w-full max-w-2xl p-4 space-y-4 animate-scale-in">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">
                {items.some((i) => i.id === editing.id) ? 'Editar' : 'Nuevo'} artículo
              </h3>
              <button onClick={() => setEditing(null)} className="text-neutral-600 transition-colors hover:text-black">
                Cerrar
              </button>
            </div>

            <Section title="Información básica">
              <TextInput label="SKU" value={editing.sku} onChange={(v) => setEditing({ ...editing, sku: v })} />
              <TextInput label="Nombre" value={editing.name} onChange={(v) => setEditing({ ...editing, name: v })} />
              <TextInput label="Descripción" value={editing.description ?? ''} onChange={(v) => setEditing({ ...editing, description: v })} />
            </Section>

            <Section title="Parámetros y precios">
              <NumberInput label="Cantidad mínima" value={editing.minQuantity ?? 0} onChange={(v) => setEditing({ ...editing, minQuantity: v })} />
              <NumberInput label="Cantidad máxima" value={editing.maxQuantity ?? 0} onChange={(v) => setEditing({ ...editing, maxQuantity: v })} />
              <NumberInput label="Precio de compra" value={editing.purchasePrice} onChange={(v) => setEditing({ ...editing, purchasePrice: v })} step={0.01} />
              <NumberInput label="Precio de venta" value={editing.salePrice} onChange={(v) => setEditing({ ...editing, salePrice: v })} step={0.01} />
              <div className="md:col-span-2">
                <Switch label="Activo" checked={editing.isActive} onChange={(v) => setEditing({ ...editing, isActive: v })} />
              </div>
            </Section>

            <div className="flex justify-end gap-2">
              <button className="px-3 py-2 rounded border transition-colors hover:bg-neutral-100" onClick={() => setEditing(null)}>
                Cancelar
              </button>
              <button className="px-3 py-2 rounded bg-purple-600 text-white hover:bg-purple-700 transition-colors" onClick={save}>
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
