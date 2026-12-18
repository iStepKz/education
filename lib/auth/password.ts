import { hash, verify } from "@node-rs/argon2";

const options = {
  algorithm: 2 as const,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
};

let dummyHash: Promise<string> | undefined;

export function hashPassword(password: string) {
  return hash(password, options);
}

export async function verifyPassword(passwordHash: string, password: string) {
  try {
    return await verify(passwordHash, password);
  } catch {
    return false;
  }
}

export async function verifyAgainstDummy(password: string) {
  dummyHash ??= hashPassword("istep-dummy-password-not-used");
  await verifyPassword(await dummyHash, password);
}
