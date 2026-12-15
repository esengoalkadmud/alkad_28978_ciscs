import { NextRequest, NextResponse } from "next/server";
import { handleOracleError, withConnection } from "@/lib/oracle";

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse<{ ok: boolean } | { message: string }>> {
  try {
    const { id } = await context.params;
    const supplierId = Number(id);
    if (!Number.isInteger(supplierId) || supplierId <= 0) {
      return NextResponse.json(
        { message: "Invalid supplier ID." },
        { status: 400 },
      );
    }

    await withConnection("ciscs-admin", async (conn) => {
      await conn.execute(
        `BEGIN
           alkad_admin.sp_delete_supplier(p_supplier_id => :p_supplier_id);
         END;`,
        { p_supplier_id: supplierId },
      );
      await conn.commit();
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleOracleError(err);
  }
}
