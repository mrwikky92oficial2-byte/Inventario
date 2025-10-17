import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Item, Location, InventoryRecord, Receiving, Transfer, PurchaseOrder, UUID } from './types';

interface InventoryState {
  items: Item[];
  locations: Location[];
  inventory: InventoryRecord[];
  receivings: Receiving[];
  transfers: Transfer[];
  purchaseOrders: PurchaseOrder[];

  addItem: (item: Item) => void;
  updateItem: (item: Item) => void;
  deleteItem: (id: UUID) => void;

  addLocation: (location: Location) => void;
  updateLocation: (location: Location) => void;
  deleteLocation: (id: UUID) => void;

  adjustInventory: (locationId: UUID, itemId: UUID, deltaQty: number) => void;

  receive: (receiving: Receiving) => void;
  createTransfer: (transfer: Transfer) => void;
  completeTransfer: (transferId: UUID) => void;

  createPO: (po: PurchaseOrder) => void;
  receivePO: (poId: UUID, linesReceived: Array<{ itemId: UUID; quantity: number }>) => void;
}

export const useInventoryStore = create<InventoryState>()(
  persist<InventoryState>(
    (set) => ({
      items: [],
      locations: [],
      inventory: [],
      receivings: [],
      transfers: [],
      purchaseOrders: [],

      addItem: (item: Item) => set((s) => ({ items: [...s.items, item] })),
      updateItem: (item: Item) => set((s) => ({ items: s.items.map((i) => (i.id === item.id ? item : i)) })),
      deleteItem: (id: UUID) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),

      addLocation: (location: Location) => set((s) => ({ locations: [...s.locations, location] })),
      updateLocation: (location: Location) => set((s) => ({ locations: s.locations.map((l) => (l.id === location.id ? location : l)) })),
      deleteLocation: (id: UUID) => set((s) => ({ locations: s.locations.filter((l) => l.id !== id) })),

      adjustInventory: (locationId: UUID, itemId: UUID, deltaQty: number) => set((s) => {
        const existing = s.inventory.find((r) => r.locationId === locationId && r.itemId === itemId);
        if (!existing) {
          return {
            inventory: [
              ...s.inventory,
              { id: crypto.randomUUID(), locationId, itemId, quantity: Math.max(0, deltaQty) },
            ],
          };
        }
        const nextQty = Math.max(0, existing.quantity + deltaQty);
        return {
          inventory: s.inventory.map((r) => (r.id === existing.id ? { ...r, quantity: nextQty } : r)),
        };
      }),

      receive: (receiving: Receiving) => set((s) => {
        const nextInventory = [...s.inventory];
        for (const line of receiving.lines) {
          const idx = nextInventory.findIndex(
            (r) => r.locationId === receiving.locationId && r.itemId === line.itemId,
          );
          if (idx === -1) {
            nextInventory.push({
              id: crypto.randomUUID(),
              locationId: receiving.locationId,
              itemId: line.itemId,
              quantity: Math.max(0, line.quantity),
            });
          } else {
            nextInventory[idx] = {
              ...nextInventory[idx],
              quantity: nextInventory[idx].quantity + Math.max(0, line.quantity),
            };
          }
        }
        return { receivings: [...s.receivings, receiving], inventory: nextInventory };
      }),

      createTransfer: (transfer: Transfer) => set((s) => ({ transfers: [...s.transfers, transfer] })),
      completeTransfer: (transferId: UUID) => set((s) => {
        const t = s.transfers.find((x) => x.id === transferId);
        if (!t) return {} as Partial<InventoryState>;
        const nextInventory = [...s.inventory];
        for (const line of t.lines) {
          const fromIdx = nextInventory.findIndex(
            (r) => r.locationId === t.fromLocationId && r.itemId === line.itemId,
          );
          if (fromIdx !== -1) {
            nextInventory[fromIdx] = {
              ...nextInventory[fromIdx],
              quantity: Math.max(0, nextInventory[fromIdx].quantity - line.quantity),
            };
          }
          const toIdx = nextInventory.findIndex(
            (r) => r.locationId === t.toLocationId && r.itemId === line.itemId,
          );
          if (toIdx === -1) {
            nextInventory.push({
              id: crypto.randomUUID(),
              locationId: t.toLocationId,
              itemId: line.itemId,
              quantity: Math.max(0, line.quantity),
            });
          } else {
            nextInventory[toIdx] = {
              ...nextInventory[toIdx],
              quantity: nextInventory[toIdx].quantity + Math.max(0, line.quantity),
            };
          }
        }
        return {
          transfers: s.transfers.map((x) => (x.id === transferId ? { ...x, status: 'completed' } : x)),
          inventory: nextInventory,
        };
      }),

      createPO: (po: PurchaseOrder) => set((s) => ({ purchaseOrders: [...s.purchaseOrders, po] })),
      receivePO: (poId: UUID, linesReceived: Array<{ itemId: UUID; quantity: number }>) =>
        set((s) => {
          const po = s.purchaseOrders.find((p) => p.id === poId);
          if (!po) return {} as Partial<InventoryState>;
          const nextInventory = [...s.inventory];
          for (const line of linesReceived) {
            const idx = nextInventory.findIndex(
              (r) => r.locationId === 'warehouse-default' && r.itemId === line.itemId,
            );
            if (idx === -1) {
              nextInventory.push({
                id: crypto.randomUUID(),
                locationId: 'warehouse-default',
                itemId: line.itemId,
                quantity: Math.max(0, line.quantity),
              });
            } else {
              nextInventory[idx] = {
                ...nextInventory[idx],
                quantity: nextInventory[idx].quantity + Math.max(0, line.quantity),
              };
            }
          }
          const totalReceived = linesReceived.reduce((sum, l) => sum + l.quantity, 0);
          const totalOrdered = po.lines.reduce((sum, l) => sum + l.quantity, 0);
          const newStatus: PurchaseOrder['status'] = totalReceived >= totalOrdered ? 'received' : 'partially_received';
          return {
            purchaseOrders: s.purchaseOrders.map((p) => (p.id === poId ? { ...p, status: newStatus } : p)),
            inventory: nextInventory,
          };
        }),
    }),
    {
      name: 'inventory-store',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
