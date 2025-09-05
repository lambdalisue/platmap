import { assertEquals } from "@std/assert";
import { detectDenoTarget } from "./detector.ts";

Deno.test("Detector module", async (t) => {
  await t.step("detectDenoTarget returns current platform", () => {
    const target = detectDenoTarget();
    
    // Basic sanity checks
    assertEquals(typeof target.arch, "string");
    assertEquals(typeof target.platform, "string");
    
    // Check that arch is one of the expected values
    assertEquals(["amd64", "arm64"].includes(target.arch), true);
    
    // Check that platform is one of the expected values
    assertEquals(["linux", "darwin", "windows"].includes(target.platform), true);
    
    // Verify it matches the current Deno build
    const expectedArch = Deno.build.arch === "x86_64" ? "amd64" : "arm64";
    assertEquals(target.arch, expectedArch);
    
    const expectedPlatform = Deno.build.os;
    assertEquals(target.platform, expectedPlatform);
  });

  // Note: detectRustTarget, detectGoTarget, and detectDockerTarget require
  // the respective tools to be installed and would fail in CI without them.
  // These should be tested in integration tests or with proper mocking.
});