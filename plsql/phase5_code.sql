---------------------------------------------------------
-- 1. PROCEDURE: Process a Sale (Uses IN and OUT)
---------------------------------------------------------
CREATE OR REPLACE PROCEDURE process_sale (
    p_order_id IN NUMBER,
    p_menu_item_id IN NUMBER,
    p_quantity IN NUMBER,
    p_status_msg OUT VARCHAR2
) IS
    v_price NUMBER;
    v_current_stock NUMBER;
BEGIN
    SELECT Price INTO v_price FROM Menu_Items WHERE MenuItemID = p_menu_item_id;
    SELECT Current_Stock INTO v_current_stock FROM Ingredients WHERE IngredientID = p_menu_item_id;
    
    IF v_current_stock < p_quantity THEN
        p_status_msg := 'FAILED: Not enough stock!';
        RETURN;
    END IF;

    INSERT INTO Orders (OrderID, OrderDate, TotalPrice) VALUES (p_order_id, SYSDATE, v_price * p_quantity);
    INSERT INTO Order_Items (OrderID, MenuItemID, IngredientID, Quantity) VALUES (p_order_id, p_menu_item_id, p_menu_item_id, p_quantity);
    UPDATE Ingredients SET Current_Stock = Current_Stock - p_quantity WHERE IngredientID = p_menu_item_id;
    
    COMMIT;
    p_status_msg := 'SUCCESS: Order processed.';
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        p_status_msg := 'FAILED: Invalid Menu Item ID.';
    WHEN OTHERS THEN
        ROLLBACK;
        p_status_msg := 'FAILED: ' || SQLERRM;
END;
/

---------------------------------------------------------
-- 2. PROCEDURE: Update Stock (Uses IN OUT)
---------------------------------------------------------
CREATE OR REPLACE PROCEDURE update_stock_inout (
    p_ingredient_id IN NUMBER,
    p_added_stock IN OUT NUMBER
) IS
BEGIN
    UPDATE Ingredients 
    SET Current_Stock = Current_Stock + p_added_stock 
    WHERE IngredientID = p_ingredient_id;
        
    p_added_stock := p_added_stock * 1.05; -- Proves IN OUT changed the variable
    COMMIT;
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('Error: ' || SQLERRM);
END;
/

---------------------------------------------------------
-- 3. FUNCTION: Calculate Total Inventory Value
---------------------------------------------------------
CREATE OR REPLACE FUNCTION calculate_inventory_value 
RETURN NUMBER IS
    v_total NUMBER;
BEGIN
    SELECT SUM(Current_Stock) INTO v_total FROM Ingredients;
    RETURN v_total;
EXCEPTION
    WHEN OTHERS THEN
        RETURN 0;
END;
/

---------------------------------------------------------
-- 4. PACKAGE: Contains a Public Procedure and Private Function
---------------------------------------------------------
CREATE OR REPLACE PACKAGE ciscs_pkg AS
    PROCEDURE add_new_ingredient(p_id NUMBER, p_name VARCHAR2, p_stock NUMBER);
    FUNCTION get_spoilage_risk(p_ingredient_id NUMBER) RETURN VARCHAR2;
END ciscs_pkg;
/

CREATE OR REPLACE PACKAGE BODY ciscs_pkg AS
    -- PRIVATE function (not declared in the spec!)
    FUNCTION calculate_days_left(p_stock NUMBER) RETURN NUMBER IS
    BEGIN
        RETURN p_stock / 10; 
    END calculate_days_left;

    PROCEDURE add_new_ingredient(p_id NUMBER, p_name VARCHAR2, p_stock NUMBER) IS
    BEGIN
        INSERT INTO Ingredients (IngredientID, Name, Current_Stock, Min_Threshold) 
        VALUES (p_id, p_name, p_stock, 10);
        COMMIT;
    END add_new_ingredient;

    FUNCTION get_spoilage_risk(p_ingredient_id NUMBER) RETURN VARCHAR2 IS
        v_stock NUMBER;
        v_days NUMBER;
    BEGIN
        SELECT Current_Stock INTO v_stock FROM Ingredients WHERE IngredientID = p_ingredient_id;
        v_days := calculate_days_left(v_stock);
        IF v_days < 2 THEN
            RETURN 'HIGH RISK';
        ELSE
            RETURN 'LOW RISK';
        END IF;
    END get_spoilage_risk;
END ciscs_pkg;
/

---------------------------------------------------------
-- 5. PROCEDURE: Bulk Processing (Explicit Cursor + BULK COLLECT)
---------------------------------------------------------
CREATE OR REPLACE PROCEDURE bulk_update_low_stock IS
    CURSOR c_low_stock IS 
        SELECT IngredientID FROM Ingredients WHERE Current_Stock <= Min_Threshold;
        
    TYPE id_array IS TABLE OF Ingredients.IngredientID%TYPE;
    v_ids id_array;
BEGIN
    OPEN c_low_stock;
    FETCH c_low_stock BULK COLLECT INTO v_ids;
    CLOSE c_low_stock;
    
    IF v_ids.COUNT > 0 THEN
        FORALL i IN 1 .. v_ids.COUNT
            UPDATE Ingredients SET Current_Stock = Current_Stock + 50 WHERE IngredientID = v_ids(i);
        COMMIT;
        DBMS_OUTPUT.PUT_LINE('Restocked ' || v_ids.COUNT || ' items in bulk.');
    ELSE
        DBMS_OUTPUT.PUT_LINE('No items needed restocking.');
    END IF;
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        DBMS_OUTPUT.PUT_LINE('Bulk Error: ' || SQLERRM);
END;
/
