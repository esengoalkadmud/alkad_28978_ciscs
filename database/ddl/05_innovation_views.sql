-- Name       : MUDAHINYUKA ESENGO Alkad
-- Student ID : 28978
-- Project    : Culinary Inventory & Spoilage Control System (CISCS)
-- PDB        : alkad_28978_ciscs_db

CREATE OR REPLACE VIEW vw_inventory_status AS
SELECT i.IngredientID,
       i.Name,
       i.Current_Stock,
       i.Min_Threshold,
       i.SupplierID,
       NVL(s.SupplierName, 'Unassigned') AS SupplierName,
       ciscs_pkg.get_spoilage_risk(i.IngredientID) AS Spoilage_Risk,
       CASE
           WHEN i.Current_Stock <= i.Min_Threshold THEN 'LOW STOCK'
           ELSE 'OK'
       END AS Stock_Status
  FROM Ingredients i
  LEFT JOIN Suppliers s
    ON i.SupplierID = s.SupplierID
WITH READ ONLY;

CREATE OR REPLACE VIEW vw_menu_items AS
SELECT MenuItemID,
       Name,
       Price
  FROM Menu_Items
WITH READ ONLY;

CREATE OR REPLACE VIEW vw_suppliers_summary AS
SELECT s.SupplierID,
       s.SupplierName,
       COUNT(i.IngredientID) AS Ingredient_Count
  FROM Suppliers s
  LEFT JOIN Ingredients i
    ON s.SupplierID = i.SupplierID
 GROUP BY s.SupplierID, s.SupplierName
WITH READ ONLY;

CREATE OR REPLACE VIEW vw_audit_log AS
SELECT AuditID,
       Action_Date,
       Table_Affected,
       Action_Type,
       Details
  FROM Audit_Log
WITH READ ONLY;

CREATE OR REPLACE VIEW vw_sales_analytics AS
SELECT TRUNC(OrderDate) AS OrderDate,
       COUNT(OrderID) AS Total_Orders,
       SUM(TotalPrice) AS Daily_Revenue,
       SUM(SUM(TotalPrice)) OVER (ORDER BY TRUNC(OrderDate)) AS Running_Total,
       LAG(SUM(TotalPrice)) OVER (ORDER BY TRUNC(OrderDate)) AS Yesterday_Revenue
  FROM Orders
 GROUP BY TRUNC(OrderDate)
WITH READ ONLY;
