import { NextResponse } from "next/server";

import { tieneUsuarios } from "@/controllers/usuario.controller";

export async function GET() {
  try {
    const hayUsuarios = await tieneUsuarios();

    return NextResponse.json({ hayUsuarios });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}