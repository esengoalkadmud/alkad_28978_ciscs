-- Name: MUDAHINYUKA ESENGO Alkad

SELECT IngredientID, SUM(Quantity) as Total_Sold,
       RANK() OVER (ORDER BY SUM(Quantity) DESC) as Sales_Rank
FROM Order_Items
GROUP BY IngredientID;

SELECT OrderDate, SUM(TotalPrice) as Daily_Revenue,
       SUM(SUM(TotalPrice)) OVER (ORDER BY OrderDate) as Running_Total
FROM Orders
GROUP BY OrderDate;

SELECT OrderDate, SUM(TotalPrice) as Daily_Revenue,
       LAG(SUM(TotalPrice)) OVER (ORDER BY OrderDate) as Yesterday_Revenue
FROM Orders
GROUP BY OrderDate;

SELECT s.SupplierName, SUM(i.Current_Stock) as Total_Stock,
       DENSE_RANK() OVER (ORDER BY SUM(i.Current_Stock) DESC) as Supplier_Rank
FROM Suppliers s
JOIN Ingredients i ON s.SupplierID = i.SupplierID
GROUP BY s.SupplierName;
