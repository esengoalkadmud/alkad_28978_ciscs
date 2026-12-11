-- Name: MUDAHINYUKA ESENGO Alkad
CREATE OR REPLACE PACKAGE ciscs_pkg AS
    PROCEDURE add_new_ingredient(p_id NUMBER, p_name VARCHAR2, p_stock NUMBER);
    FUNCTION get_spoilage_risk(p_ingredient_id NUMBER) RETURN VARCHAR2;
END ciscs_pkg;
/

CREATE OR REPLACE PACKAGE BODY ciscs_pkg AS
    FUNCTION calculate_days_left(p_stock NUMBER) RETURN NUMBER IS
    BEGIN
        RETURN p_stock / 10; 
    END calculate_days_left;

    PROCEDURE add_new_ingredient(p_id NUMBER, p_name VARCHAR2, p_stock NUMBER) IS
    BEGIN
        INSERT INTO Ingredients (IngredientID, Name, Current_Stock, Min_Threshold) VALUES (p_id, p_name, p_stock, 10);
        COMMIT;
    END add_new_ingredient;

    FUNCTION get_spoilage_risk(p_ingredient_id NUMBER) RETURN VARCHAR2 IS
        v_stock NUMBER;
        v_days NUMBER;
    BEGIN
        SELECT Current_Stock INTO v_stock FROM Ingredients WHERE IngredientID = p_ingredient_id;
        v_days := calculate_days_left(v_stock);
        IF v_days < 2 THEN RETURN 'HIGH RISK'; ELSE RETURN 'LOW RISK'; END IF;
    END get_spoilage_risk;
END ciscs_pkg;
/
