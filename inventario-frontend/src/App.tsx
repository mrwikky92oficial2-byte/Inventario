import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './pages/_app/Layout';
import Dashboard from './pages/Dashboard';
import Items from './pages/Items';
import Locations from './pages/Locations';
import Inventory from './pages/Inventory';
import Receiving from './pages/Receiving';
import Transfers from './pages/Transfers';
import PurchaseOrders from './pages/PurchaseOrders';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/items" element={<Items />} />
          <Route path="/locations" element={<Locations />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/receiving" element={<Receiving />} />
          <Route path="/transfers" element={<Transfers />} />
          <Route path="/purchase-orders" element={<PurchaseOrders />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
