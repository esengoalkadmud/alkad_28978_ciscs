import { NextResponse } from "next/server";
import oracledb from "oracledb";

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

const globalForOracle = globalThis as typeof globalThis & {
  __ciscsPoolPromise?: Promise<oracledb.Pool>;
};

function getPool(): Promise<oracledb.Pool> {
  if (!globalForOracle.__ciscsPoolPromise) {
    const user = process.env.ORACLE_USER;
    const password = process.env.ORACLE_PASSWORD;
    const connectString = process.env.ORACLE_CONNECT_STRING;

    if (!user || !password || !connectString) {
      throw new Error(
        "Missing ORACLE_USER, ORACLE_PASSWORD, or ORACLE_CONNECT_STRING in environment.",
      );
    }

    globalForOracle.__ciscsPoolPromise = oracledb.createPool({
      user,
      password,
      connectString,
      poolMin: 1,
      poolMax: 5,
      poolIncrement: 1,
    });
  }

  return globalForOracle.__ciscsPoolPromise;
}

export async function withConnection<T>(
  moduleName: string,
  fn: (conn: oracledb.Connection) => Promise<T>,
): Promise<T> {
  const pool = await getPool();
  const conn = await pool.getConnection();
  try {
    conn.module = moduleName;
    return await fn(conn);
  } finally {
    await conn.close();
  }
}

function cleanOracleMessage(rawMessage: string): string {
  const firstLine = rawMessage.split(/\r?\n/)[0] ?? rawMessage;
  return firstLine.replace(/^ORA-\d{5}:\s*/i, "").trim();
}

export function handleOracleError(err: unknown): NextResponse<{ message: string }> {
  const oraErr = err as { errorNum?: number; message?: string };
  const code = oraErr?.errorNum;
  const raw = oraErr?.message ?? "";

  if (
    typeof code === "number" &&
    ((code >= 20000 && code <= 20999) ||
      code === 1 ||
      code === 2290 ||
      code === 2291 ||
      code === 2292)
  ) {
    return NextResponse.json(
      { message: cleanOracleMessage(raw) },
      { status: 409 },
    );
  }

  console.error("[CISCS Oracle Error]", err);
  return NextResponse.json(
    { message: "Internal server error" },
    { status: 500 },
  );
}

export { oracledb };
