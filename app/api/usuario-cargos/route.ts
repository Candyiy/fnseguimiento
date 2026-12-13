import { NextResponse } from "next/server";

import { listarCargosPorUsuario } from "@/controllers/usuarioCargo.controller";

export async function GET() {
  try {
    const cargos = await listarCargosPorUsuario();

    return NextResponse.json(cargos);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
