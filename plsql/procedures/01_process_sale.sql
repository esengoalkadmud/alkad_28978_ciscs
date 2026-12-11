-- Name: MUDAHINYUKA ESENGO Alkad
-- Student ID: 28978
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
    WHEN OTHERS THEN
        ROLLBACK;
        p_status_msg := 'FAILED: ' || SQLERRM;
END;
/
