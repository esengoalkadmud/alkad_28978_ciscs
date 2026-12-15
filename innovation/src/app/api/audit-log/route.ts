import { NextRequest, NextResponse } from "next/server";
import { handleOracleError, oracledb, withConnection } from "@/lib/oracle";
import type { AuditLogEntry } from "@/types/ciscs";

interface AuditSqlRow {
  AUDITID: number;
  ACTION_DATE: string;
  TABLE_AFFECTED: string;
  ACTION_TYPE: string;
  DETAILS: string;
}

export async function GET(
  request: NextRequest,
): Promise<NextResponse<AuditLogEntry[] | { message: string }>> {
  try {
    const table = request.nextUrl.searchParams.get("table")?.trim() ?? "";
    const action = request.nextUrl.searchParams.get("action")?.trim() ?? "";

    const rows = await withConnection("ciscs-admin", async (conn) => {
      const clauses: string[] = [];
      const binds: oracledb.BindParameters = {};

      if (table.length > 0 && table !== "ALL") {
        clauses.push("UPPER(Table_Affected) = UPPER(:table_affected)");
        binds.table_affected = table;
      }
      if (action.length > 0 && action !== "ALL") {
        clauses.push("UPPER(Action_Type) = UPPER(:action_type)");
        binds.action_type = action;
      }

      const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";

      const res = await conn.execute<AuditSqlRow>(
        `SELECT AuditID,
                TO_CHAR(Action_Date, 'YYYY-MM-DD HH24:MI:SS') AS ACTION_DATE,
                Table_Affected,
                Action_Type,
                Details
           FROM alkad_admin.vw_audit_log
           ${whereSql}
          ORDER BY AuditID DESC
          FETCH FIRST 100 ROWS ONLY`,
        binds,
      );

      return (res.rows ?? []).map((row) => ({
        auditId: row.AUDITID,
        actionDate: row.ACTION_DATE,
        tableAffected: row.TABLE_AFFECTED,
        actionType: row.ACTION_TYPE,
        details: row.DETAILS,
      }));
    });

    return NextResponse.json(rows);
  } catch (err) {
    return handleOracleError(err);
  }
}
