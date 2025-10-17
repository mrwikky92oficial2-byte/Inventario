import { useMemo, useState } from 'react';
import { useInventoryStore } from '../store/store';
import type { Location } from '../store/types';
import { Section, Switch, TextInput } from '../components/Form';

export default function Locations() {
  const { locations, addLocation, updateLocation, deleteLocation } = useInventoryStore();
  const [editing, setEditing] = useState<Location | null>(null);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return locations;
    return locations.filter((l) => l.name.toLowerCase().includes(q) || l.type.toLowerCase().includes(q));
  }, [locations, query]);

  function startCreate() {
    setEditing({
      id: crypto.randomUUID(),
      name: '',
      type: 'store',
      address: '',
      phone: '',
      isActive: true,
    });
  }

  function save() {
    if (!editing) return;
    const has = locations.some((i) => i.id === editing.id);
    if (has) updateLocation(editing);
    else addLocation(editing);
    setEditing(null);
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Ubicaciones</h2>
        <button className="px-3 py-2 rounded bg-purple-600 text-white hover:bg-purple-700 transition-colors" onClick={startCreate}>
          Nueva ubicación
        </button>
      </div>

      <div className="flex gap-3 items-center">
        <input
          placeholder="Buscar por nombre o tipo"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="border rounded px-3 py-2 w-full"
        />
      </div>

      <table className="w-full text-sm border border-neutral-200 rounded overflow-hidden">
        <thead className="bg-neutral-50">
          <tr>
            <th className="text-left p-2 border-b">Nombre</th>
            <th className="text-left p-2 border-b">Tipo</th>
            <th className="text-left p-2 border-b">Dirección</th>
            <th className="text-left p-2 border-b">Teléfono</th>
            <th className="text-left p-2 border-b">Estado</th>
            <th className="text-left p-2 border-b">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((l) => (
            <tr key={l.id} className="odd:bg-white even:bg-neutral-50 hover:bg-purple-50 transition-colors">
              <td className="p-2 border-b">{l.name}</td>
              <td className="p-2 border-b">{l.type === 'store' ? 'Tienda' : 'Bodega'}</td>
              <td className="p-2 border-b">{l.address}</td>
              <td className="p-2 border-b">{l.phone}</td>
              <td className="p-2 border-b">{l.isActive ? 'Activa' : 'Inactiva'}</td>
              <td className="p-2 border-b space-x-2">
                <button className="px-2 py-1 rounded border transition-colors hover:bg-neutral-100" onClick={() => setEditing(l)}>
                  Editar
                </button>
                <button className="px-2 py-1 rounded border text-red-600 transition-colors hover:bg-red-50" onClick={() => deleteLocation(l.id)}>
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && (
            <tr>
              <td className="p-3 text-center text-neutral-500" colSpan={6}>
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
                {locations.some((i) => i.id === editing.id) ? 'Editar' : 'Nueva'} ubicación
              </h3>
              <button onClick={() => setEditing(null)} className="text-neutral-600 transition-colors hover:text-black">
                Cerrar
              </button>
            </div>

            <Section title="Datos de la ubicación">
              <TextInput label="Nombre" value={editing.name} onChange={(v) => setEditing({ ...editing, name: v })} />
              <label className="block text-sm">
                <div className="text-neutral-700 mb-1">Tipo</div>
                <select
                  className="w-full rounded border border-neutral-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-neutral-400"
                  value={editing.type}
                  onChange={(e) => setEditing({ ...editing, type: (e.target as HTMLSelectElement).value as any })}
                >
                  <option value="store">Tienda</option>
                  <option value="warehouse">Bodega</option>
                </select>
              </label>
              <TextInput label="Dirección" value={editing.address ?? ''} onChange={(v) => setEditing({ ...editing, address: v })} />
              <TextInput label="Teléfono" value={editing.phone ?? ''} onChange={(v) => setEditing({ ...editing, phone: v })} />
              <div className="md:col-span-2">
                <Switch label="Activa" checked={editing.isActive} onChange={(v) => setEditing({ ...editing, isActive: v })} />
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
