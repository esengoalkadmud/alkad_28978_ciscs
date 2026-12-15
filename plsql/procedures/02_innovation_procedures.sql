-- Name       : MUDAHINYUKA ESENGO Alkad
-- Student ID : 28978
-- Project    : Culinary Inventory & Spoilage Control System (CISCS)
-- PDB        : alkad_28978_ciscs_db

CREATE SEQUENCE seq_order_id START WITH 2000 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_ingredient_id START WITH 100 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_supplier_id START WITH 100 INCREMENT BY 1 NOCACHE;

CREATE OR REPLACE PROCEDURE sp_place_order (
    p_menu_item_id IN  Menu_Items.MenuItemID%TYPE,
    p_quantity     IN  Order_Items.Quantity%TYPE,
    p_order_id     OUT Orders.OrderID%TYPE
) IS
    v_price         Menu_Items.Price%TYPE;
    v_current_stock Ingredients.Current_Stock%TYPE;
BEGIN
    IF p_quantity IS NULL OR p_quantity <= 0 THEN
        RAISE_APPLICATION_ERROR(
            pkg_ciscs_const.c_err_invalid_qty,
            'Order quantity must be greater than zero.'
        );
    END IF;

    BEGIN
        SELECT Price
          INTO v_price
          FROM Menu_Items
         WHERE MenuItemID = p_menu_item_id;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            RAISE_APPLICATION_ERROR(
                pkg_ciscs_const.c_err_menu_item_missing,
                'Menu item not found.'
            );
    END;

    BEGIN
        SELECT Current_Stock
          INTO v_current_stock
          FROM Ingredients
         WHERE IngredientID = p_menu_item_id
           FOR UPDATE;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            RAISE_APPLICATION_ERROR(
                pkg_ciscs_const.c_err_ingredient_missing,
                'Linked ingredient not found for this menu item.'
            );
    END;

    IF v_current_stock < p_quantity THEN
        RAISE_APPLICATION_ERROR(
            pkg_ciscs_const.c_err_insufficient_stock,
            'Insufficient stock. Available: ' || TO_CHAR(v_current_stock) ||
            ', requested: ' || TO_CHAR(p_quantity) || '.'
        );
    END IF;

    SELECT seq_order_id.NEXTVAL INTO p_order_id FROM DUAL;

    INSERT INTO Orders (OrderID, OrderDate, TotalPrice)
    VALUES (p_order_id, SYSDATE, v_price * p_quantity);

    INSERT INTO Order_Items (OrderID, MenuItemID, IngredientID, Quantity)
    VALUES (p_order_id, p_menu_item_id, p_menu_item_id, p_quantity);

    UPDATE Ingredients
       SET Current_Stock = Current_Stock - p_quantity
     WHERE IngredientID = p_menu_item_id;
END sp_place_order;
/
SHOW ERRORS;

CREATE OR REPLACE PROCEDURE sp_restock_ingredient (
    p_ingredient_id IN  Ingredients.IngredientID%TYPE,
    p_added_qty     IN  Ingredients.Current_Stock%TYPE,
    p_new_stock     OUT Ingredients.Current_Stock%TYPE
) IS
BEGIN
    IF p_added_qty IS NULL OR p_added_qty <= 0 THEN
        RAISE_APPLICATION_ERROR(
            pkg_ciscs_const.c_err_invalid_qty,
            'Restock quantity must be greater than zero.'
        );
    END IF;

    UPDATE Ingredients
       SET Current_Stock = Current_Stock + p_added_qty
     WHERE IngredientID = p_ingredient_id
    RETURNING Current_Stock INTO p_new_stock;

    IF SQL%ROWCOUNT = 0 THEN
        RAISE_APPLICATION_ERROR(
            pkg_ciscs_const.c_err_ingredient_missing,
            'Ingredient not found.'
        );
    END IF;
END sp_restock_ingredient;
/
SHOW ERRORS;

CREATE OR REPLACE PROCEDURE sp_add_ingredient (
    p_name          IN  Ingredients.Name%TYPE,
    p_stock         IN  Ingredients.Current_Stock%TYPE,
    p_min_threshold IN  Ingredients.Min_Threshold%TYPE,
    p_supplier_id   IN  Ingredients.SupplierID%TYPE,
    p_ingredient_id OUT Ingredients.IngredientID%TYPE
) IS
    v_name      Ingredients.Name%TYPE := TRIM(p_name);
    v_sup_count NUMBER;
BEGIN
    IF v_name IS NULL THEN
        RAISE_APPLICATION_ERROR(
            pkg_ciscs_const.c_err_invalid_name,
            'Ingredient name is required.'
        );
    END IF;

    IF p_stock IS NULL OR p_stock < 0 THEN
        RAISE_APPLICATION_ERROR(
            pkg_ciscs_const.c_err_invalid_stock,
            'Initial stock cannot be negative.'
        );
    END IF;

    IF p_min_threshold IS NULL OR p_min_threshold <= 0 THEN
        RAISE_APPLICATION_ERROR(
            pkg_ciscs_const.c_err_invalid_threshold,
            'Minimum threshold must be greater than zero.'
        );
    END IF;

    IF p_supplier_id IS NOT NULL THEN
        SELECT COUNT(*)
          INTO v_sup_count
          FROM Suppliers
         WHERE SupplierID = p_supplier_id;

        IF v_sup_count = 0 THEN
            RAISE_APPLICATION_ERROR(
                pkg_ciscs_const.c_err_supplier_missing,
                'Selected supplier does not exist.'
            );
        END IF;
    END IF;

    SELECT seq_ingredient_id.NEXTVAL INTO p_ingredient_id FROM DUAL;

    INSERT INTO Ingredients (
        IngredientID,
        Name,
        Current_Stock,
        Min_Threshold,
        SupplierID
    ) VALUES (
        p_ingredient_id,
        v_name,
        p_stock,
        p_min_threshold,
        p_supplier_id
    );
EXCEPTION
    WHEN DUP_VAL_ON_INDEX THEN
        RAISE_APPLICATION_ERROR(
            pkg_ciscs_const.c_err_duplicate_ing,
            'An ingredient with this name already exists.'
        );
END sp_add_ingredient;
/
SHOW ERRORS;

CREATE OR REPLACE PROCEDURE sp_delete_supplier (
    p_supplier_id IN Suppliers.SupplierID%TYPE
) IS
BEGIN
    DELETE FROM Suppliers
     WHERE SupplierID = p_supplier_id;

    IF SQL%ROWCOUNT = 0 THEN
        RAISE_APPLICATION_ERROR(
            pkg_ciscs_const.c_err_supplier_missing,
            'Supplier not found.'
        );
    END IF;
END sp_delete_supplier;
/
SHOW ERRORS;
