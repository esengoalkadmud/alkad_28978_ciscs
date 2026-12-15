# CISCS Vault — Next.js Innovation Interface

## Overview
CISCS Vault is a Next.js (App Router) TypeScript web interface built on top of the Oracle PDB `alkad_28978_ciscs_db`. It provides a live operational dashboard for the Culinary Inventory & Spoilage Control System (CISCS), allowing managers to inspect inventory, view orders, manage suppliers, and review the audit log without writing SQL.

## Architecture
- **Framework:** Next.js (App Router) + TypeScript (strict mode)
- **Database driver:** `node-oracledb` (no ORM)
- **Validation:** `zod`
- **Icons:** Lucide React
- **Styling:** Tailwind CSS

## Business Rules (enforced in PL/SQL)
The Next.js Route Handlers never perform direct `INSERT`, `UPDATE`, or `DELETE` on tables. Every write operation calls a stored PL/SQL procedure:

| Action | PL/SQL Call |
|---|---|
| Place an order | `process_sale` / `sp_place_order` |
| Restock an ingredient | `update_stock_inout` / `sp_restock_ingredient` |
| Add an ingredient | `ciscs_pkg.add_new_ingredient` / `sp_add_ingredient` |
| Bulk restock low stock | `bulk_update_low_stock` |
| Delete a supplier | `sp_delete_supplier` (blocked by `trg_prevent_supplier_delete` if ingredients exist) |

Read operations use views and functions:
- `vw_order_details`
- `vw_daily_sales`
- `vw_low_stock`
- `calculate_inventory_value`
- `ciscs_pkg.get_spoilage_risk`

## Security
- All SQL uses **bind variables** via `node-oracledb`. No string concatenation with user input.
- The app connects as `alkad_admin` (never `SYSDBA`).
- Credentials are stored in `.env.local` and never committed.
- The Phase VI trigger `trg_prevent_supplier_delete` remains active; the UI displays the `ORA-20001` error message to the user and does not attempt to bypass it.

## Pages
- **Dashboard** — KPI cards: total inventory value, low-stock count, total orders.
- **Inventory** — Ingredient explorer with search, stock levels, supplier, and spoilage risk (`ciscs_pkg.get_spoilage_risk`).
- **Orders / POS** — Order list and sale entry form (calls `process_sale`).
- **Suppliers** — Supplier list with delete action (blocked when active ingredients exist).
- **Audit Log** — Live read of `Audit_Log` showing insert and low-stock alert entries.

## Environment Variables
Create a `.env.local` file in `innovation/`:

```env
ORACLE_USER=alkad_admin
ORACLE_PASSWORD=<your_password>
ORACLE_CONNECT_STRING=localhost:1521/alkad_28978_ciscs_db
