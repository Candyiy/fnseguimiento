import { NextRequest, NextResponse } from "next/server";

import {
  listarCargos,
  registrarCargo
} from "@/controllers/cargo.controller";

export async function GET() {
  try {
    const cargos = await listarCargos();

    return NextResponse.json(cargos);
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

    const cargo = await registrarCargo(body);

    return NextResponse.json(cargo, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}