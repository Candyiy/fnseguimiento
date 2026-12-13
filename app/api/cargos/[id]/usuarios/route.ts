import { NextRequest, NextResponse } from "next/server";

import { listarUsuariosDeCargo } from "@/controllers/usuarioCargo.controller";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const usuarios = await listarUsuariosDeCargo(id);

    return NextResponse.json(usuarios);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}