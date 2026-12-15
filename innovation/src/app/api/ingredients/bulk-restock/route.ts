import { NextResponse } from "next/server";
import { handleOracleError, withConnection } from "@/lib/oracle";

export async function POST(): Promise<NextResponse<{ ok: boolean } | { message: string }>> {
  try {
    await withConnection("ciscs-inventory", async (conn) => {
      await conn.execute(`BEGIN alkad_admin.bulk_update_low_stock; END;`);
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleOracleError(err);
  }
}
