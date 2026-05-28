import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { z } from "zod";

const folderSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  icon: z.string().optional(),
});

// GET - Get all folders for the current user
export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const folders = await prisma.folder.findMany({
      where: {
        userId: session.userId,
      },
      include: {
        _count: {
          select: { passwords: true },
        },
      },
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json(folders);
  } catch (error) {
    console.error("Get folders error:", error);
    return NextResponse.json(
      { error: "Error al obtener carpetas" },
      { status: 500 }
    );
  }
}

// POST - Create a new folder
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = folderSchema.parse(body);

    const folder = await prisma.folder.create({
      data: {
        ...validatedData,
        userId: session.userId,
      },
    });

    return NextResponse.json(folder, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      );
    }
    console.error("Create folder error:", error);
    return NextResponse.json(
      { error: "Error al crear carpeta" },
      { status: 500 }
    );
  }
}

