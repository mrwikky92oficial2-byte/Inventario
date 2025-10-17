import { NavLink, Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <div className="min-h-screen grid grid-cols-[240px_1fr]">
      <aside className="border-r border-neutral-200 bg-neutral-50 p-4">
        <h1 className="text-xl font-semibold mb-4">Inventario</h1>
        <nav className="space-y-2 text-sm">
          <NavLink to="/" className={({ isActive }) =>
            `block rounded px-3 py-2 hover:bg-neutral-100 ${isActive ? 'bg-neutral-200 font-medium' : ''}`
          }>Dashboard</NavLink>
          <NavLink to="/items" className={({ isActive }) =>
            `block rounded px-3 py-2 hover:bg-neutral-100 ${isActive ? 'bg-neutral-200 font-medium' : ''}`
          }>Artículos</NavLink>
          <NavLink to="/locations" className={({ isActive }) =>
            `block rounded px-3 py-2 hover:bg-neutral-100 ${isActive ? 'bg-neutral-200 font-medium' : ''}`
          }>Ubicaciones</NavLink>
          <NavLink to="/inventory" className={({ isActive }) =>
            `block rounded px-3 py-2 hover:bg-neutral-100 ${isActive ? 'bg-neutral-200 font-medium' : ''}`
          }>Inventario</NavLink>
          <NavLink to="/receiving" className={({ isActive }) =>
            `block rounded px-3 py-2 hover:bg-neutral-100 ${isActive ? 'bg-neutral-200 font-medium' : ''}`
          }>Recepción</NavLink>
          <NavLink to="/transfers" className={({ isActive }) =>
            `block rounded px-3 py-2 hover:bg-neutral-100 ${isActive ? 'bg-neutral-200 font-medium' : ''}`
          }>Transferencias</NavLink>
          <NavLink to="/purchase-orders" className={({ isActive }) =>
            `block rounded px-3 py-2 hover:bg-neutral-100 ${isActive ? 'bg-neutral-200 font-medium' : ''}`
          }>Órdenes de compra</NavLink>
        </nav>
      </aside>
      <main className="p-6">
        <Outlet />
      </main>
    </div>
  );
}
