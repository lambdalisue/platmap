import { ensure } from "@core/unknownutil";
import * as docker from "./docker.ts";
import * as go from "./go.ts";
import * as rust from "./rust.ts";
import type { Arch, Platform, Target } from "./types.ts";

const decoder = new TextDecoder();

async function runCommand(cmd: string[]): Promise<string> {
  try {
    const command = new Deno.Command(cmd[0], {
      args: cmd.slice(1),
      stdout: "piped",
      stderr: "piped",
    });
    const { stdout, stderr, success } = await command.output();
    if (!success) {
      throw new Error(
        `Command failed: ${cmd.join(" ")}\n${decoder.decode(stderr).trim()}`,
      );
    }
    return decoder.decode(stdout).trim();
  } catch (err) {
    throw new Error(
      `Command failed: ${cmd.join(" ")}\n${err}`,
    );
  }
}

export function detectDenoTarget(): Target {
  const toArch = (arch: typeof Deno.build.arch): Arch => {
    switch (arch) {
      case "x86_64":
        return "amd64";
      case "aarch64":
        return "arm64";
      default:
        throw new Error(
          `Unsupported Deno architecture: ${arch satisfies never}`,
        );
    }
  };
  const toPlatform = (platform: typeof Deno.build.os): Platform => {
    switch (platform) {
      case "linux":
        return "linux";
      case "darwin":
        return "darwin";
      case "windows":
        return "windows";
      case "android":
      case "freebsd":
      case "netbsd":
      case "aix":
      case "solaris":
      case "illumos":
        throw new Error(
          `Unsupported Deno platform: ${platform}`,
        );
      default:
        throw new Error(
          `Unsupported Deno platform: ${platform satisfies never}`,
        );
    }
  };
  return {
    arch: toArch(Deno.build.arch),
    platform: toPlatform(Deno.build.os),
  };
}

export async function detectRustTarget(): Promise<Target> {
  const rustcOutput = await runCommand(["rustc", "-vV"]);
  const hostMatch = rustcOutput.match(/host:\s+(.+)/);
  if (hostMatch) {
    const target = hostMatch[1];
    return rust.toTarget(ensure(target, rust.isRustTarget));
  }
  throw new Error(
    `Unable to determine Rust target: No host record found\n${rustcOutput}`,
  );
}

export async function detectGoTarget(): Promise<Target> {
  const [goos, goarch] = await Promise.all([
    runCommand(["go", "env", "GOOS"]),
    runCommand(["go", "env", "GOARCH"]),
  ]);
  return {
    arch: go.toArch(ensure(goarch, go.isGoArch)),
    platform: go.toPlatform(ensure(goos, go.isGoPlatform)),
  };
}

export async function detectDockerTarget(): Promise<Target> {
  const dockerInfo = await runCommand([
    "docker",
    "info",
    "--format",
    "{{.OSType}}/{{.Architecture}}",
  ]);
  if (dockerInfo) {
    const [platform, arch] = dockerInfo.split("/");
    return {
      arch: docker.toArch(ensure(arch, docker.isDockerArch)),
      platform: docker.toPlatform(ensure(platform, docker.isDockerPlatform)),
    };
  }
  throw new Error(
    `Unable to determine Docker target: docker info returned empty string`,
  );
}