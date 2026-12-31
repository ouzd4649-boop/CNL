import { createHmac, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { prisma } from "./prisma";

const COOKIE_NAME = "cnl_admin_session";
const SESSION_DURATION = 8 * 60 * 60 * 1000;

function getSecret() {
  const secret = process.env.CNL_SESSION_SECRET;

  if (!secret || secret.length < 64) {
    throw new Error("CNL_SESSION_SECRET absent ou invalide dans .env");
  }

  return secret;
}

function hashToken(token: string) {
  return createHmac("sha256", getSecret())
    .update("cnl-admin-session:v1:")
    .update(token)
    .digest("hex");
}

export async function createAdminSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DURATION);

  await prisma.adminSession.deleteMany({
    where: { expiresAt: { lt: new Date() } },
  });

  await prisma.adminSession.create({
    data: {
      tokenHash: hashToken(token),
      userId,
      expiresAt,
    },
  });

  const store = await cookies();

  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION / 1000,
  });
}

export async function clearAdminSession() {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;

  store.delete(COOKIE_NAME);

  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) {
    return;
  }

  await prisma.adminSession.updateMany({
    where: {
      tokenHash: hashToken(token),
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
}

export async function revokeAllAdminSessions(userId: string) {
  await prisma.adminSession.updateMany({
    where: {
      userId,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
}

export async function getAdminUser() {
  try {
    await connection();

    const store = await cookies();
    const token = store.get(COOKIE_NAME)?.value;

    if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) {
      return null;
    }

    const tokenHash = hashToken(token);

    const session = await prisma.adminSession.findUnique({
      where: { tokenHash },
      select: {
        expiresAt: true,
        revokedAt: true,
        user: {
          select: {
            id: true,
            nom: true,
            email: true,
            role: true,
            actif: true,
          },
        },
      },
    });

    if (
      !session ||
      session.revokedAt !== null ||
      session.expiresAt <= new Date()
    ) {
      return null;
    }

    if (!session.user.actif || session.user.role !== "ADMIN") {
      await prisma.adminSession.updateMany({
        where: {
          tokenHash,
          revokedAt: null,
        },
        data: {
          revokedAt: new Date(),
        },
      });

      return null;
    }

    return session.user;
  } catch {
    return null;
  }
}
