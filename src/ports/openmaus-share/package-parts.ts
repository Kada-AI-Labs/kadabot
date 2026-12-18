// Source: OpenMausBot@3aec210054cdbafec0701100796335f0de1a5b8e server/package-parts.ts (Apache-2.0); Kada keeps the appearance, connection and revision hashes it consumes.
// Release (r) and written (w) hashes per part. The value shapes are frozen: change nothing here without a new stamp version.
import { createHash } from "node:crypto";

import { canonicalJson, decodeBase64 } from "./package-format.js";
import type {
  PackageAgent,
  PackageConnection,
} from "./package-format.js";

export interface PartPair { r: string; w: string }

const sha256Hex = (bytes: Uint8Array | string): string => createHash("sha256").update(bytes).digest("hex");

export function partHash(value: unknown): string {
  return sha256Hex(canonicalJson(value ?? null));
}

export const pair = (release: unknown, written: unknown): PartPair => ({ r: partHash(release), w: partHash(written) });

interface LookValue {
  color: string;
  mascotExpression: string | null;
  mascotBody: string | null;
  avatar: string | null;
  crop: string | null;
}

export function releaseLook(appearance: PackageAgent["appearance"]): LookValue {
  const bytes = appearance.avatar ? decodeBase64(appearance.avatar.data) : null;
  return {
    color: appearance.color,
    mascotExpression: appearance.mascotExpression ?? null,
    mascotBody: appearance.mascotBody ?? null,
    avatar: bytes ? sha256Hex(bytes) : null,
    crop: appearance.avatar?.crop ?? null,
  };
}

export const connectionReleaseValue = (connection: PackageConnection) => ({
  transport: connection.mcp.transport,
  url: connection.mcp.url,
  valueNames: [...connection.mcp.valueNames],
});
