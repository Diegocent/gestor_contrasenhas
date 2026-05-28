import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { encryptPassword, decryptPassword } from "@/lib/encryption";
import { z } from "zod";

const passwordSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  username: z.string().min(1, "El usuario es requerido"),
  password: z.string().min(1, "La contraseña es requerida"),
  urlWebsite: z.string().optional(),
  notes: z.string().optional(),
  typeElement: z.string().default("login"),
  isFavourite: z.boolean().default(false),
  folderId: z.string().optional().nullable(),
});

// GET - Get all passwords for the current user
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const folderId = searchParams.get("folderId");
    const favourites = searchParams.get("favourites");
    const search = searchParams.get("search");

    const whereClause: {
      userId: string;
      folderId?: string;
      isFavourite?: boolean;
      OR?: { name: { contains: string } }[] | { username: { contains: string } }[];
    } = {
      userId: session.userId,
    };

    if (folderId) {
      whereClause.folderId = folderId;
    }

    if (favourites === "true") {
      whereClause.isFavourite = true;
    }

    if (search) {
      whereClause.OR = [
        { name: { contains: search } },
        { username: { contains: search } },
      ];
    }

    const passwords = await prisma.password.findMany({
      where: whereClause,
      include: {
        folder: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Decrypt passwords before sending
    const decryptedPasswords = passwords.map((pwd) => ({
      ...pwd,
      password: decryptPassword(pwd.password),
    }));

    return NextResponse.json(decryptedPasswords);
  } catch (error) {
    console.error("Get passwords error:", error);
    return NextResponse.json(
      { error: "Error al obtener contraseñas" },
      { status: 500 }
    );
  }
}

// POST - Create a new password
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = passwordSchema.parse(body);

    // Encrypt the password before storing
    const encryptedPassword = encryptPassword(validatedData.password);

    const password = await prisma.password.create({
      data: {
        ...validatedData,
        password: encryptedPassword,
        userId: session.userId,
        folderId: validatedData.folderId || null,
      },
      include: {
        folder: true,
      },
    });

    return NextResponse.json(
      { ...password, password: validatedData.password },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      );
    }
    console.error("Create password error:", error);
    return NextResponse.json(
      { error: "Error al crear contraseña" },
      { status: 500 }
    );
  }
}

