import { assertEquals, assertThrows } from "@std/assert";
import { createRegistry, PlatformConverter } from "./converter.ts";

Deno.test("PlatformConverter", async (t) => {
  const registry = createRegistry();
  const converter = new PlatformConverter(registry);

  await t.step("convert between docker and rust", () => {
    const result = converter.convert("linux/amd64", "docker", "rust");
    assertEquals(result, "x86_64-unknown-linux-musl");

    const result2 = converter.convert("linux/arm64", "docker", "rust");
    assertEquals(result2, "aarch64-unknown-linux-musl");

    const resultGnu = converter.convert("linux/amd64", "docker", "rust", { "rust-gnu": true });
    assertEquals(resultGnu, "x86_64-unknown-linux-gnu");
  });

  await t.step("convert between rust and docker", () => {
    const result = converter.convert("x86_64-unknown-linux-musl", "rust", "docker");
    assertEquals(result, "linux/amd64");

    const result2 = converter.convert("aarch64-apple-darwin", "rust", "docker");
    assertEquals(result2, "linux/arm64");
  });

  await t.step("convert between go and rust", () => {
    const result = converter.convert("amd64/linux", "go", "rust");
    assertEquals(result, "x86_64-unknown-linux-musl");

    const result2 = converter.convert("arm64/darwin", "go", "rust");
    assertEquals(result2, "aarch64-apple-darwin");

    const result3 = converter.convert("amd64/windows", "go", "rust", { gnu: true });
    assertEquals(result3, "x86_64-pc-windows-gnu");
  });

  await t.step("convert between rust and go", () => {
    const result = converter.convert("x86_64-unknown-linux-gnu", "rust", "go");
    assertEquals(result, "amd64/linux");

    const result2 = converter.convert("aarch64-apple-darwin", "rust", "go");
    assertEquals(result2, "arm64/darwin");

    const result3 = converter.convert("x86_64-pc-windows-msvc", "rust", "go");
    assertEquals(result3, "amd64/windows");
  });

  await t.step("convert between docker and go", () => {
    const result = converter.convert("linux/amd64", "docker", "go");
    assertEquals(result, "amd64/linux");

    const result2 = converter.convert("linux/arm64", "docker", "go");
    assertEquals(result2, "arm64/linux");
  });

  await t.step("convert between go and docker", () => {
    const result = converter.convert("amd64/linux", "go", "docker");
    assertEquals(result, "linux/amd64");

    const result2 = converter.convert("arm64/windows", "go", "docker");
    assertEquals(result2, "linux/arm64");
  });

  await t.step("same platform returns same value", () => {
    const result = converter.convert("linux/amd64", "docker", "docker");
    assertEquals(result, "linux/amd64");

    const result2 = converter.convert("x86_64-unknown-linux-musl", "rust", "rust");
    assertEquals(result2, "x86_64-unknown-linux-musl");
  });

  await t.step("throws on invalid source platform", () => {
    assertThrows(
      () => converter.convert("linux/amd64", "invalid" as any, "rust"),
      Error,
      "Unknown source platform: invalid"
    );
  });

  await t.step("throws on invalid target platform", () => {
    assertThrows(
      () => converter.convert("linux/amd64", "docker", "invalid" as any),
      Error,
      "Unknown target platform: invalid"
    );
  });

  await t.step("throws on invalid value for platform", () => {
    assertThrows(
      () => converter.convert("invalid", "docker", "rust"),
      Error,
      "Invalid docker target: invalid"
    );

    assertThrows(
      () => converter.convert("invalid-target", "rust", "docker"),
      Error,
      "Invalid rust target: invalid-target"
    );
  });

  await t.step("validate returns correct results", () => {
    assertEquals(converter.validate("linux/amd64", "docker"), true);
    assertEquals(converter.validate("linux/arm64", "docker"), true);
    assertEquals(converter.validate("invalid", "docker"), false);
    
    assertEquals(converter.validate("x86_64-unknown-linux-musl", "rust"), true);
    assertEquals(converter.validate("aarch64-apple-darwin", "rust"), true);
    assertEquals(converter.validate("invalid", "rust"), false);

    assertEquals(converter.validate("amd64/linux", "go"), true);
    assertEquals(converter.validate("arm64/darwin", "go"), true);
    assertEquals(converter.validate("invalid", "go"), false);
  });

  await t.step("getSupportedPlatforms returns all platforms", () => {
    const platforms = converter.getSupportedPlatforms();
    assertEquals(platforms.length, 3);
    assertEquals(platforms.includes("docker"), true);
    assertEquals(platforms.includes("rust"), true);
    assertEquals(platforms.includes("go"), true);
  });
});