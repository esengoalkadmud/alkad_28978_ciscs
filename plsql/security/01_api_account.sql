-- Name       : MUDAHINYUKA ESENGO Alkad
-- Student ID : 28978
-- Project    : Culinary Inventory & Spoilage Control System (CISCS)
-- PDB        : alkad_28978_ciscs_db

ACCEPT v_api_password CHAR PROMPT 'Enter password for ciscs_api: ' HIDE

CREATE ROLE ciscs_api_role;

CREATE USER ciscs_api IDENTIFIED BY "&v_api_password"
    DEFAULT TABLESPACE ciscs_data
    TEMPORARY TABLESPACE ciscs_temp
    QUOTA 0 ON ciscs_data
    QUOTA 0 ON ciscs_idx;

GRANT CREATE SESSION TO ciscs_api_role;

-- PL/SQL subprograms and packages
GRANT EXECUTE ON alkad_admin.pkg_ciscs_const TO ciscs_api_role;
GRANT EXECUTE ON alkad_admin.ciscs_pkg TO ciscs_api_role;
GRANT EXECUTE ON alkad_admin.calculate_inventory_value TO ciscs_api_role;
GRANT EXECUTE ON alkad_admin.bulk_update_low_stock TO ciscs_api_role;
GRANT EXECUTE ON alkad_admin.process_sale TO ciscs_api_role;
GRANT EXECUTE ON alkad_admin.update_stock_inout TO ciscs_api_role;
GRANT EXECUTE ON alkad_admin.sp_place_order TO ciscs_api_role;
GRANT EXECUTE ON alkad_admin.sp_restock_ingredient TO ciscs_api_role;
GRANT EXECUTE ON alkad_admin.sp_add_ingredient TO ciscs_api_role;
GRANT EXECUTE ON alkad_admin.sp_delete_supplier TO ciscs_api_role;

-- Read-only views (no direct table privileges)
GRANT SELECT ON alkad_admin.vw_order_details TO ciscs_api_role;
GRANT SELECT ON alkad_admin.vw_daily_sales TO ciscs_api_role;
GRANT SELECT ON alkad_admin.vw_low_stock TO ciscs_api_role;
GRANT SELECT ON alkad_admin.vw_inventory_status TO ciscs_api_role;
GRANT SELECT ON alkad_admin.vw_menu_items TO ciscs_api_role;
GRANT SELECT ON alkad_admin.vw_suppliers_summary TO ciscs_api_role;
GRANT SELECT ON alkad_admin.vw_audit_log TO ciscs_api_role;
GRANT SELECT ON alkad_admin.vw_sales_analytics TO ciscs_api_role;

GRANT ciscs_api_role TO ciscs_api;
