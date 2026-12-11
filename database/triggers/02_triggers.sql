-- Name: MUDAHINYUKA ESENGO Alkad
-- Student ID: 28978

-- Trigger 1: Log when a new Order is placed
CREATE OR REPLACE TRIGGER trg_log_new_order
AFTER INSERT ON Orders
FOR EACH ROW
BEGIN
    INSERT INTO Audit_Log (Table_Affected, Action_Type, Details)
    VALUES ('Orders', 'INSERT', 'New Order ' || :NEW.OrderID || ' placed for Ksh ' || :NEW.TotalPrice);
END;
/

-- Trigger 2: Log when Stock falls below Minimum Threshold
CREATE OR REPLACE TRIGGER trg_log_low_stock
AFTER UPDATE OF Current_Stock ON Ingredients
FOR EACH ROW
WHEN (NEW.Current_Stock <= NEW.Min_Threshold)
BEGIN
    INSERT INTO Audit_Log (Table_Affected, Action_Type, Details)
    VALUES ('Ingredients', 'LOW STOCK', 'ALERT: ' || :NEW.Name || ' is low! Current: ' || :NEW.Current_Stock);
END;
/

-- Trigger 3: Restriction Rule (Prevent deleting a Supplier)
CREATE OR REPLACE TRIGGER trg_prevent_supplier_delete
BEFORE DELETE ON Suppliers
FOR EACH ROW
DECLARE
    PRAGMA AUTONOMOUS_TRANSACTION;
    v_count NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_count FROM Ingredients WHERE SupplierID = :OLD.SupplierID;
    IF v_count > 0 THEN
        RAISE_APPLICATION_ERROR(-20001, 'Cannot delete Supplier. They still provide ' || v_count || ' ingredients.');
    END IF;
    COMMIT;
END;
/
