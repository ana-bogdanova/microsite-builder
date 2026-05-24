import { describe, expect, it } from "vitest";
import { constantTimeEqual, signSession, verifySession } from "./auth";

const SECRET = "test-only-secret-9b1c4f2a";

describe("signSession / verifySession", () => {
  it("round-trips a session token", async () => {
    const iat = 1_700_000_000_000;
    const token = await signSession(SECRET, iat);
    const session = await verifySession(token, SECRET);
    expect(session).toEqual({ iat });
  });

  it("rejects a tampered body", async () => {
    const token = await signSession(SECRET);
    const [body, sig] = token.split(".") as [string, string];
    const tampered = `${body}A.${sig}`;
    expect(await verifySession(tampered, SECRET)).toBeNull();
  });

  it("rejects a tampered signature", async () => {
    const token = await signSession(SECRET);
    const [body, sig] = token.split(".") as [string, string];
    const flipped = sig.slice(0, -1) + (sig.endsWith("A") ? "B" : "A");
    expect(await verifySession(`${body}.${flipped}`, SECRET)).toBeNull();
  });

  it("rejects a token signed with a different secret", async () => {
    const token = await signSession(SECRET);
    expect(await verifySession(token, "other-secret")).toBeNull();
  });

  it("rejects garbage", async () => {
    expect(await verifySession("not-a-token", SECRET)).toBeNull();
    expect(await verifySession("", SECRET)).toBeNull();
    expect(await verifySession("only.one.dot.too.many", SECRET)).toBeNull();
  });
});

describe("constantTimeEqual", () => {
  it("returns true for equal strings", () => {
    expect(constantTimeEqual("hello", "hello")).toBe(true);
  });

  it("returns false for different strings of equal length", () => {
    expect(constantTimeEqual("hello", "world")).toBe(false);
  });

  it("returns false for strings of different lengths", () => {
    expect(constantTimeEqual("hello", "hello!")).toBe(false);
  });
});
