import { assertEquals, assertThrows } from "@std/assert";
import {
  fromArch,
  fromPlatform,
  fromTarget,
  isRustArch,
  isRustPlatform,
  isRustTarget,
  toArch,
  toPlatform,
  toTarget,
} from "./rust.ts";

Deno.test("Rust module", async (t) => {
  await t.step("fromTarget", () => {
    assertEquals(fromTarget({ arch: "amd64", platform: "linux" }), "x86_64-unknown-linux-musl");
    assertEquals(fromTarget({ arch: "amd64", platform: "linux" }, { gnu: true }), "x86_64-unknown-linux-gnu");
    assertEquals(fromTarget({ arch: "arm64", platform: "darwin" }), "aarch64-apple-darwin");
    assertEquals(fromTarget({ arch: "amd64", platform: "windows" }), "x86_64-pc-windows-msvc");
    assertEquals(fromTarget({ arch: "amd64", platform: "windows" }, { gnu: true }), "x86_64-pc-windows-gnu");
  });

  await t.step("fromArch", () => {
    assertEquals(fromArch("amd64"), "x86_64");
    assertEquals(fromArch("arm64"), "aarch64");
  });

  await t.step("fromPlatform", () => {
    assertEquals(fromPlatform("linux"), "unknown-linux-musl");
    assertEquals(fromPlatform("linux", { gnu: true }), "unknown-linux-gnu");
    assertEquals(fromPlatform("darwin"), "apple-darwin");
    assertEquals(fromPlatform("windows"), "pc-windows-msvc");
    assertEquals(fromPlatform("windows", { gnu: true }), "pc-windows-gnu");
  });

  await t.step("toTarget", () => {
    assertEquals(toTarget("x86_64-unknown-linux-musl"), { arch: "amd64", platform: "linux" });
    assertEquals(toTarget("x86_64-unknown-linux-gnu"), { arch: "amd64", platform: "linux" });
    assertEquals(toTarget("aarch64-apple-darwin"), { arch: "arm64", platform: "darwin" });
    assertEquals(toTarget("x86_64-pc-windows-msvc"), { arch: "amd64", platform: "windows" });
    assertEquals(toTarget("x86_64-pc-windows-gnu"), { arch: "amd64", platform: "windows" });

    assertThrows(() => toTarget("invalid" as any), Error, "Unsupported Rust target");
    assertThrows(() => toTarget("x86_64-invalid" as any), Error, "Unsupported Rust target");
    assertThrows(() => toTarget("invalid-unknown-linux-musl" as any), Error, "Unsupported Rust target");
  });

  await t.step("toArch", () => {
    assertEquals(toArch("x86_64"), "amd64");
    assertEquals(toArch("aarch64"), "arm64");
  });

  await t.step("toPlatform", () => {
    assertEquals(toPlatform("unknown-linux-gnu"), "linux");
    assertEquals(toPlatform("unknown-linux-musl"), "linux");
    assertEquals(toPlatform("apple-darwin"), "darwin");
    assertEquals(toPlatform("pc-windows-msvc"), "windows");
    assertEquals(toPlatform("pc-windows-gnu"), "windows");
  });

  await t.step("isRustTarget", () => {
    assertEquals(isRustTarget("x86_64-unknown-linux-musl"), true);
    assertEquals(isRustTarget("x86_64-unknown-linux-gnu"), true);
    assertEquals(isRustTarget("aarch64-apple-darwin"), true);
    assertEquals(isRustTarget("x86_64-pc-windows-msvc"), true);
    assertEquals(isRustTarget("x86_64-pc-windows-gnu"), true);

    assertEquals(isRustTarget("invalid"), false);
    assertEquals(isRustTarget("x86_64"), false);
    assertEquals(isRustTarget("x86_64-invalid"), false);
    assertEquals(isRustTarget("invalid-unknown-linux-musl"), false);
    assertEquals(isRustTarget(123), false);
    assertEquals(isRustTarget(null), false);
    assertEquals(isRustTarget(undefined), false);
  });

  await t.step("isRustArch", () => {
    assertEquals(isRustArch("x86_64"), true);
    assertEquals(isRustArch("aarch64"), true);

    assertEquals(isRustArch("amd64"), false);
    assertEquals(isRustArch("arm64"), false);
    assertEquals(isRustArch("invalid"), false);
    assertEquals(isRustArch(123), false);
    assertEquals(isRustArch(null), false);
  });

  await t.step("isRustPlatform", () => {
    assertEquals(isRustPlatform("unknown-linux-gnu"), true);
    assertEquals(isRustPlatform("unknown-linux-musl"), true);
    assertEquals(isRustPlatform("apple-darwin"), true);
    assertEquals(isRustPlatform("pc-windows-msvc"), true);
    assertEquals(isRustPlatform("pc-windows-gnu"), true);

    assertEquals(isRustPlatform("linux"), false);
    assertEquals(isRustPlatform("darwin"), false);
    assertEquals(isRustPlatform("invalid"), false);
    assertEquals(isRustPlatform(123), false);
    assertEquals(isRustPlatform(null), false);
  });
});