-- Name: MUDAHINYUKA ESENGO Alkad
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
