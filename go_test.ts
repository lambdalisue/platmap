import { assertEquals, assertThrows } from "@std/assert";
import {
  fromArch,
  fromPlatform,
  fromTarget,
  isGoArch,
  isGoPlatform,
  isGoTarget,
  toArch,
  toPlatform,
  toTarget,
} from "./go.ts";

Deno.test("Go module", async (t) => {
  await t.step("fromTarget", () => {
    assertEquals(fromTarget({ arch: "amd64", platform: "linux" }), "amd64/linux");
    assertEquals(fromTarget({ arch: "arm64", platform: "darwin" }), "arm64/darwin");
    assertEquals(fromTarget({ arch: "amd64", platform: "windows" }), "amd64/windows");
  });

  await t.step("fromArch", () => {
    assertEquals(fromArch("amd64"), "amd64");
    assertEquals(fromArch("arm64"), "arm64");
  });

  await t.step("fromPlatform", () => {
    assertEquals(fromPlatform("linux"), "linux");
    assertEquals(fromPlatform("darwin"), "darwin");
    assertEquals(fromPlatform("windows"), "windows");
  });

  await t.step("toTarget", () => {
    assertEquals(toTarget("amd64/linux"), { arch: "amd64", platform: "linux" });
    assertEquals(toTarget("arm64/darwin"), { arch: "arm64", platform: "darwin" });
    assertEquals(toTarget("amd64/windows"), { arch: "amd64", platform: "windows" });

    assertThrows(() => toTarget("invalid" as any), Error, "Unsupported Go target");
    assertThrows(() => toTarget("amd64/invalid" as any), Error, "Unsupported Go target");
    assertThrows(() => toTarget("invalid/linux" as any), Error, "Unsupported Go target");
  });

  await t.step("toArch", () => {
    assertEquals(toArch("amd64"), "amd64");
    assertEquals(toArch("arm64"), "arm64");
  });

  await t.step("toPlatform", () => {
    assertEquals(toPlatform("linux"), "linux");
    assertEquals(toPlatform("darwin"), "darwin");
    assertEquals(toPlatform("windows"), "windows");
  });

  await t.step("isGoTarget", () => {
    assertEquals(isGoTarget("amd64/linux"), true);
    assertEquals(isGoTarget("arm64/darwin"), true);
    assertEquals(isGoTarget("amd64/windows"), true);
    assertEquals(isGoTarget("arm64/linux"), true);

    assertEquals(isGoTarget("invalid"), false);
    assertEquals(isGoTarget("amd64"), false);
    assertEquals(isGoTarget("amd64/invalid"), false);
    assertEquals(isGoTarget("invalid/linux"), false);
    assertEquals(isGoTarget(123), false);
    assertEquals(isGoTarget(null), false);
    assertEquals(isGoTarget(undefined), false);
  });

  await t.step("isGoArch", () => {
    assertEquals(isGoArch("amd64"), true);
    assertEquals(isGoArch("arm64"), true);

    assertEquals(isGoArch("x86_64"), false);
    assertEquals(isGoArch("aarch64"), false);
    assertEquals(isGoArch("invalid"), false);
    assertEquals(isGoArch(123), false);
    assertEquals(isGoArch(null), false);
  });

  await t.step("isGoPlatform", () => {
    assertEquals(isGoPlatform("linux"), true);
    assertEquals(isGoPlatform("darwin"), true);
    assertEquals(isGoPlatform("windows"), true);

    assertEquals(isGoPlatform("freebsd"), false);
    assertEquals(isGoPlatform("invalid"), false);
    assertEquals(isGoPlatform(123), false);
    assertEquals(isGoPlatform(null), false);
  });
});