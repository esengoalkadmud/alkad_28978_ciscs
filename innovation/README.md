# Innovation: Power BI Dashboard

## What it does
A live dashboard connected to the Oracle PDB that visualizes current stock levels, low-stock alerts, and audit logs for management. This allows managers to make data-driven decisions in real-time without writing SQL.

## Tool Used
Power BI Desktop (version 2026).

## How to Connect
1. Open Power BI Desktop.
2. Click "Get Data" -> "Oracle Database".
3. Enter the Server: `localhost:1521/alkad_28978_ciscs_db`
4. Enter Username: `alkad_admin`
5. Enter Password: `<your_password>` (never commit the real password).
6. Select the `Ingredients`, `Orders`, and `Audit_Log` tables.
7. Load the data.

## What the Dashboard Shows
- **Bar Chart:** Current Stock vs Minimum Threshold per Ingredient.
- **Table:** The latest entries from the `Audit_Log` (showing low stock alerts and new orders).
- **KPI Card:** Total number of items currently below the minimum threshold.

## Screenshots
See the `screenshots/` folder for the live dashboard image.
