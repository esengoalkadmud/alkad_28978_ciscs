CREATE OR REPLACE TRIGGER trg_block_sunday_orders
BEFORE INSERT ON Orders
FOR EACH ROW
DECLARE
    v_day VARCHAR2(10);
BEGIN
    v_day := TO_CHAR(SYSDATE, 'DY', 'NLS_DATE_LANGUAGE=ENGLISH');
    IF v_day = 'SUN' THEN
        RAISE_APPLICATION_ERROR(-20002, 'Orders cannot be placed on Sundays.');
    END IF;
END;
/

CREATE OR REPLACE TRIGGER trg_log_denied_attempt
BEFORE INSERT ON Orders
FOR EACH ROW
DECLARE
    PRAGMA AUTONOMOUS_TRANSACTION;
    v_day VARCHAR2(10);
BEGIN
    v_day := TO_CHAR(SYSDATE, 'DY', 'NLS_DATE_LANGUAGE=ENGLISH');
    IF v_day = 'SUN' THEN
        INSERT INTO Audit_Log (Table_Affected, Action_Type, Details)
        VALUES ('Orders', 'DENIED', 'Insert attempted on ' || v_day || ' by ' || USER || ' at ' || SYSTIMESTAMP);
        COMMIT;
        RAISE_APPLICATION_ERROR(-20002, 'Orders cannot be placed on Sundays.');
    END IF;
END;
/
