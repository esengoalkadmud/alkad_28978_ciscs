export interface HealthResponse {
  ok: boolean;
  pdb: string;
  user: string;
}

export interface IngredientItem {
  ingredientId: number;
  name: string;
  currentStock: number;
  minThreshold: number;
  supplierId: number | null;
  supplierName: string;
  spoilageRisk: "HIGH RISK" | "LOW RISK";
  stockStatus: "LOW STOCK" | "OK";
}

export interface SupplierSummary {
  supplierId: number;
  supplierName: string;
  ingredientCount: number;
}

export interface MenuItem {
  menuItemId: number;
  name: string;
  price: number;
}

export interface OrderDetailRow {
  orderId: number;
  orderDate: string;
  menuItem: string;
  ingredient: string;
  quantity: number;
}

export interface DashboardSummary {
  totalInventoryUnits: number;
  lowStockCount: number;
  totalIngredients: number;
  totalOrders: number;
  totalRevenue: number;
}

export interface SalesAnalyticsPoint {
  orderDate: string;
  totalOrders: number;
  dailyRevenue: number;
  runningTotal: number;
  yesterdayRevenue: number | null;
}

export interface AuditLogEntry {
  auditId: number;
  actionDate: string;
  tableAffected: string;
  actionType: string;
  details: string;
}

export interface ApiErrorResponse {
  message: string;
}
