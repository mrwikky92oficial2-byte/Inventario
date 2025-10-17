export type UUID = string;

export type LocationType = 'store' | 'warehouse';

export interface Location {
  id: UUID;
  name: string;
  type: LocationType;
  address?: string;
  phone?: string;
  isActive: boolean;
}

export interface Item {
  id: UUID;
  sku: string;
  name: string;
  description?: string;
  minQuantity?: number;
  maxQuantity?: number;
  purchasePrice: number;
  salePrice: number;
  isActive: boolean;
}

export interface InventoryRecord {
  id: UUID;
  itemId: UUID;
  locationId: UUID;
  quantity: number;
  // FIFO cost layers can be added later
}

export interface Receiving {
  id: UUID;
  locationId: UUID;
  date: string; // ISO
  lines: Array<{ itemId: UUID; quantity: number; unitCost?: number }>;
  notes?: string;
}

export type TransferStatus = 'draft' | 'requested' | 'in_transit' | 'completed' | 'cancelled';

export interface Transfer {
  id: UUID;
  fromLocationId: UUID;
  toLocationId: UUID;
  status: TransferStatus;
  createdAt: string;
  lines: Array<{ itemId: UUID; quantity: number }>;
}

export type PurchaseOrderStatus = 'draft' | 'ordered' | 'partially_received' | 'received' | 'cancelled';

export interface PurchaseOrder {
  id: UUID;
  supplierName: string;
  status: PurchaseOrderStatus;
  createdAt: string;
  lines: Array<{ itemId: UUID; quantity: number; unitCost: number }>;
}
