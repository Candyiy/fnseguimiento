import { NextRequest, NextResponse } from "next/server";

import {
  listarUsuarios,
  registrarUsuario
} from "@/controllers/usuario.controller";

export async function GET() {
  try {
    const usuarios = await listarUsuarios();

    return NextResponse.json(usuarios);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const usuario = await registrarUsuario(body);

    return NextResponse.json(usuario, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}