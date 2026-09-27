import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { z } from "zod";

const updateProfileSchema = z.object({
  email: z.string().email("Invalid email address").optional(),
  username: z.string().min(3, "Username must be at least 3 characters").optional(),
  password: z.string().min(6, "Password must be at least 6 characters").optional(),
  currentPassword: z.string().min(1, "Current password is required").optional(),
});

export const PATCH = withAuth(async (req: NextRequest) => {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const result = updateProfileSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json({ error: "Invalid input", details: result.error.format() }, { status: 400 });
  }

  const { email, username, password, currentPassword } = result.data;

  // If password is being updated, we need to verify the current password
  if (password !== undefined) {
    if (!currentPassword) {
      return NextResponse.json({ error: "Current password is required to change password" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { hashedPassword: true },
    });

    if (!user || !user.hashedPassword) {
      return NextResponse.json({ error: "User not found or no password set" }, { status: 404 });
    }

    const passwordsMatch = await bcrypt.compare(currentPassword, user.hashedPassword);
    if (!passwordsMatch) {
      return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
    }
  }

  // Check if email or username is already taken by another user
  if (email !== undefined || username !== undefined) {
    const existing = await prisma.user.findFirst({
      where: {
        AND: [
          { NOT: { id: userId } },
          {
            OR: [
              ...(email !== undefined ? [{ email }] : []),
              ...(username !== undefined ? [{ username }] : []),
            ],
          },
        ],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Email or username already in use" },
        { status: 409 }
      );
    }
  }

  // Prepare update data
  const data: any = {};
  if (email !== undefined) data.email = email;
  if (username !== undefined) data.username = username;
  if (password !== undefined) data.hashedPassword = await bcrypt.hash(password, 10);

  // If no fields to update, return early
  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "No fields to update" }, { status: 400 });
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data,
    select: {
      id: true,
      email: true,
      username: true,
      role: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ user: updatedUser });
});