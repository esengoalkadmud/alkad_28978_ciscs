-- Name       : MUDAHINYUKA ESENGO Alkad
-- Student ID : 28978
-- Project    : Culinary Inventory & Spoilage Control System (CISCS)
-- PDB        : alkad_28978_ciscs_db

CREATE OR REPLACE PACKAGE pkg_ciscs_const AS
    -- Phase VI trigger error code (used by trg_prevent_supplier_delete)
    c_err_supplier_has_items CONSTANT NUMBER := -20001;

    -- Innovation API business rule error codes (-20002 to -20019)
    c_err_invalid_qty        CONSTANT NUMBER := -20002;
    c_err_menu_item_missing  CONSTANT NUMBER := -20003;
    c_err_insufficient_stock CONSTANT NUMBER := -20004;
    c_err_ingredient_missing CONSTANT NUMBER := -20005;
    c_err_duplicate_ing      CONSTANT NUMBER := -20006;
    c_err_supplier_missing   CONSTANT NUMBER := -20007;
    c_err_invalid_threshold  CONSTANT NUMBER := -20008;
    c_err_invalid_stock      CONSTANT NUMBER := -20009;
    c_err_invalid_name       CONSTANT NUMBER := -20010;
END pkg_ciscs_const;
/
SHOW ERRORS;
