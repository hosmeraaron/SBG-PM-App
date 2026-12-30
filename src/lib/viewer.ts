import { headers } from "next/headers";
import { io } from "next/cache";
import { getIdentity, type VerifiedIdentity } from "../../cursor/identity";

// The published app owner. A public visit carries no person identity, so only
// this signed-in owner may change records. Local development has no app id.
const OWNER_USER_ID = 610991567;

export async function currentViewer(): Promise<VerifiedIdentity | null> {
  // Identity checks read the clock. Keep that work on the request, not in the static shell.
  await io();
  const identity = await getIdentity(await headers());
  return identity.verified ? identity : null;
}

export function canEdit(viewer: VerifiedIdentity | null): boolean {
  if (!viewer || viewer.kind !== "person") return false;
  if (process.env.CURSOR_APP_ID) return viewer.userId === OWNER_USER_ID;
  return true;
}

export async function requireEditor(): Promise<VerifiedIdentity> {
  const viewer = await currentViewer();
  if (!canEdit(viewer) || !viewer) {
    throw new Error("Only the signed-in owner can change this app.");
  }
  return viewer;
}

export async function editorState(): Promise<{ viewer: VerifiedIdentity | null; canEdit: boolean }> {
  const viewer = await currentViewer();
  return { viewer, canEdit: canEdit(viewer) };
}

export function viewerLabel(viewer: VerifiedIdentity): string {
  if (viewer.kind === "key") return viewer.name || "Service";
  return viewer.name || viewer.email || "Signed in";
}
