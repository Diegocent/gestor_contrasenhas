import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { encryptPassword, decryptPassword } from "@/lib/encryption";
import { z } from "zod";

const updatePasswordSchema = z.object({
  name: z.string().min(1).optional(),
  username: z.string().min(1).optional(),
  password: z.string().min(1).optional(),
  urlWebsite: z.string().optional(),
  notes: z.string().optional(),
  typeElement: z.string().optional(),
  isFavourite: z.boolean().optional(),
  folderId: z.string().optional().nullable(),
});

// GET - Get a single password
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { id } = await params;

    const password = await prisma.password.findFirst({
      where: {
        id,
        userId: session.userId,
      },
      include: {
        folder: true,
      },
    });

    if (!password) {
      return NextResponse.json(
        { error: "Contraseña no encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ...password,
      password: decryptPassword(password.password),
    });
  } catch (error) {
    console.error("Get password error:", error);
    return NextResponse.json(
      { error: "Error al obtener contraseña" },
      { status: 500 }
    );
  }
}

// PUT - Update a password
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const validatedData = updatePasswordSchema.parse(body);

    // Check if password belongs to user
    const existingPassword = await prisma.password.findFirst({
      where: {
        id,
        userId: session.userId,
      },
    });

    if (!existingPassword) {
      return NextResponse.json(
        { error: "Contraseña no encontrada" },
        { status: 404 }
      );
    }

    // Encrypt password if it's being updated
    const updateData = { ...validatedData };
    if (validatedData.password) {
      updateData.password = encryptPassword(validatedData.password);
    }

    const password = await prisma.password.update({
      where: { id },
      data: updateData,
      include: {
        folder: true,
      },
    });

    return NextResponse.json({
      ...password,
      password: validatedData.password || decryptPassword(password.password),
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      );
    }
    console.error("Update password error:", error);
    return NextResponse.json(
      { error: "Error al actualizar contraseña" },
      { status: 500 }
    );
  }
}

// DELETE - Delete a password
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { id } = await params;

    // Check if password belongs to user
    const existingPassword = await prisma.password.findFirst({
      where: {
        id,
        userId: session.userId,
      },
    });

    if (!existingPassword) {
      return NextResponse.json(
        { error: "Contraseña no encontrada" },
        { status: 404 }
      );
    }

    await prisma.password.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Contraseña eliminada exitosamente" });
  } catch (error) {
    console.error("Delete password error:", error);
    return NextResponse.json(
      { error: "Error al eliminar contraseña" },
      { status: 500 }
    );
  }
}

