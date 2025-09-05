import { assertEquals, assertThrows } from "@std/assert";
import {
  fromArch,
  fromPlatform,
  fromTarget,
  isDockerArch,
  isDockerPlatform,
  isDockerTarget,
  toArch,
  toPlatform,
  toTarget,
} from "./docker.ts";

Deno.test("Docker module", async (t) => {
  await t.step("fromTarget", () => {
    assertEquals(fromTarget({ arch: "amd64", platform: "linux" }), "linux/amd64");
    assertEquals(fromTarget({ arch: "arm64", platform: "linux" }), "linux/arm64");
    assertEquals(fromTarget({ arch: "amd64", platform: "darwin" }), "linux/amd64");
    assertEquals(fromTarget({ arch: "arm64", platform: "windows" }), "linux/arm64");
  });

  await t.step("fromArch", () => {
    assertEquals(fromArch("amd64"), "amd64");
    assertEquals(fromArch("arm64"), "arm64");
  });

  await t.step("fromPlatform", () => {
    assertEquals(fromPlatform("linux"), "linux");
    assertEquals(fromPlatform("darwin"), "linux");
    assertEquals(fromPlatform("windows"), "linux");
  });

  await t.step("toTarget", () => {
    assertEquals(toTarget("linux/amd64"), { arch: "amd64", platform: "linux" });
    assertEquals(toTarget("linux/arm64"), { arch: "arm64", platform: "linux" });
    assertEquals(toTarget("linux/aarch64"), { arch: "arm64", platform: "linux" });

    assertThrows(() => toTarget("invalid" as any), Error, "Unsupported Docker target");
    assertThrows(() => toTarget("linux/invalid" as any), Error, "Unsupported Docker target");
    assertThrows(() => toTarget("invalid/amd64" as any), Error, "Unsupported Docker target");
  });

  await t.step("toArch", () => {
    assertEquals(toArch("amd64"), "amd64");
    assertEquals(toArch("arm64"), "arm64");
    assertEquals(toArch("aarch64"), "arm64");
  });

  await t.step("toPlatform", () => {
    assertEquals(toPlatform("linux"), "linux");
  });

  await t.step("isDockerTarget", () => {
    assertEquals(isDockerTarget("linux/amd64"), true);
    assertEquals(isDockerTarget("linux/arm64"), true);
    assertEquals(isDockerTarget("linux/aarch64"), true);
    
    assertEquals(isDockerTarget("invalid"), false);
    assertEquals(isDockerTarget("linux"), false);
    assertEquals(isDockerTarget("linux/invalid"), false);
    assertEquals(isDockerTarget("invalid/amd64"), false);
    assertEquals(isDockerTarget("linux/amd64/extra"), false);
    assertEquals(isDockerTarget(123), false);
    assertEquals(isDockerTarget(null), false);
    assertEquals(isDockerTarget(undefined), false);
  });

  await t.step("isDockerArch", () => {
    assertEquals(isDockerArch("amd64"), true);
    assertEquals(isDockerArch("arm64"), true);
    assertEquals(isDockerArch("aarch64"), true);
    
    assertEquals(isDockerArch("x86_64"), false);
    assertEquals(isDockerArch("invalid"), false);
    assertEquals(isDockerArch(123), false);
    assertEquals(isDockerArch(null), false);
  });

  await t.step("isDockerPlatform", () => {
    assertEquals(isDockerPlatform("linux"), true);
    
    assertEquals(isDockerPlatform("windows"), false);
    assertEquals(isDockerPlatform("darwin"), false);
    assertEquals(isDockerPlatform("invalid"), false);
    assertEquals(isDockerPlatform(123), false);
    assertEquals(isDockerPlatform(null), false);
  });
});