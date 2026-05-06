import admin from "firebase-admin";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../../config/env.js";
import { prisma } from "../../lib/prisma.js";

const sessionSchema = z.object({
  firebaseIdToken: z.string().optional(),
  devUser: z
    .object({
      email: z.string().email(),
      name: z.string(),
      photoUrl: z.string().optional()
    })
    .optional()
});

let firebaseReady = false;

function ensureFirebase() {
  if (firebaseReady || !env.FIREBASE_PROJECT_ID || !env.FIREBASE_CLIENT_EMAIL || !env.FIREBASE_PRIVATE_KEY) {
    return firebaseReady;
  }

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: env.FIREBASE_PROJECT_ID,
      clientEmail: env.FIREBASE_CLIENT_EMAIL,
      privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n")
    })
  });
  firebaseReady = true;
  return true;
}

export async function createSession(input: unknown) {
  const body = sessionSchema.parse(input);
  let firebaseUid = "dev-google-user";
  let email = body.devUser?.email ?? "kavya@moneo.dev";
  let name = body.devUser?.name ?? "Kavya";
  let photoUrl = body.devUser?.photoUrl;

  if (body.firebaseIdToken && ensureFirebase()) {
    const decoded = await admin.auth().verifyIdToken(body.firebaseIdToken);
    firebaseUid = decoded.uid;
    email = decoded.email ?? email;
    name = decoded.name ?? email.split("@")[0];
    photoUrl = decoded.picture;
  }

  const user = await prisma.user.upsert({
    where: { firebaseUid },
    update: { email, name, photoUrl },
    create: { firebaseUid, email, name, photoUrl }
  });

  const token = jwt.sign({ sub: user.id }, env.JWT_SECRET, { expiresIn: "30d" });
  return { token, user };
}
