import { headers } from "next/headers";
import { io } from "next/cache";
import { getIdentity, type VerifiedIdentity } from "../../cursor/identity";

export async function currentViewer(): Promise<VerifiedIdentity | null> {
  // Identity checks read the clock. Keep that work on the request, not in the static shell.
  await io();
  const identity = await getIdentity(await headers());
  return identity.verified ? identity : null;
}

export async function requireViewer(): Promise<VerifiedIdentity> {
  const viewer = await currentViewer();
  if (!viewer) {
    throw new Error("Sign in to use this app.");
  }
  return viewer;
}

export function viewerLabel(viewer: VerifiedIdentity): string {
  if (viewer.kind === "key") return viewer.name || "Service";
  return viewer.name || viewer.email || "Signed in";
}
