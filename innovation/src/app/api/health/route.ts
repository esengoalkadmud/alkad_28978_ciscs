import { NextResponse } from "next/server";
import { handleOracleError, withConnection } from "@/lib/oracle";
import type { HealthResponse } from "@/types/ciscs";

interface HealthRow {
  CON_NAME: string;
  DB_USER: string;
}

export async function GET(): Promise<NextResponse<HealthResponse | { message: string }>> {
  try {
    const result = await withConnection("ciscs-health", async (conn) => {
      const res = await conn.execute<HealthRow>(
        `SELECT SYS_CONTEXT('USERENV', 'CON_NAME') AS CON_NAME,
                USER AS DB_USER
           FROM DUAL`,
      );
      const row = res.rows?.[0];
      return {
        ok: true,
        pdb: row?.CON_NAME ?? "UNKNOWN",
        user: row?.DB_USER ?? "UNKNOWN",
      };
    });

    return NextResponse.json(result);
  } catch (err) {
    return handleOracleError(err);
  }
}
