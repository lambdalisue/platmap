import type { Arch, Platform, Target } from "./types.ts";

const supportedRustArches = ["x86_64", "aarch64"] as const;
const supportedRustPlatforms = [
  "unknown-linux-gnu",
  "unknown-linux-musl",
  "pc-windows-msvc",
  "pc-windows-gnu",
  "apple-darwin",
] as const;

export type RustArch = typeof supportedRustArches[number];
export type RustPlatform = typeof supportedRustPlatforms[number];
export type RustTarget = `${RustArch}-${RustPlatform}`;

export type FromOptions = {
  gnu?: boolean;
};

export function fromTarget(
  target: Target,
  options: FromOptions = {},
): RustTarget {
  const { arch, platform } = target;
  return `${fromArch(arch)}-${fromPlatform(platform, options)}`;
}

export function fromArch(arch: Arch): RustArch {
  switch (arch) {
    case "amd64":
      return "x86_64";
    case "arm64":
      return "aarch64";
    default:
      throw new Error(`Unsupported arch: ${arch satisfies never}`);
  }
}

export function fromPlatform(
  platform: Platform,
  { gnu }: FromOptions = {},
): RustPlatform {
  switch (platform) {
    case "linux":
      return gnu ? "unknown-linux-gnu" : "unknown-linux-musl";
    case "windows":
      return gnu ? "pc-windows-gnu" : "pc-windows-msvc";
    case "darwin":
      return "apple-darwin";
    default:
      throw new Error(`Unsupported platform: ${platform satisfies never}`);
  }
}

export function toTarget(
  target: RustTarget,
): Target {
  const parts = target.split("-");
  if (parts.length < 2) {
    throw new Error(`Unsupported Rust target: ${target}`);
  }
  const arch = parts[0];
  const platform = parts.slice(1).join("-");
  if (!arch || !platform || !isRustArch(arch) || !isRustPlatform(platform)) {
    throw new Error(`Unsupported Rust target: ${target}`);
  }
  return {
    arch: toArch(arch),
    platform: toPlatform(platform),
  };
}

export function toArch(arch: RustArch): Arch {
  switch (arch) {
    case "x86_64":
      return "amd64";
    case "aarch64":
      return "arm64";
    default:
      throw new Error(`Unsupported Rust arch: ${arch satisfies never}`);
  }
}

export function toPlatform(platform: RustPlatform): Platform {
  switch (platform) {
    case "unknown-linux-gnu":
    case "unknown-linux-musl":
      return "linux";
    case "pc-windows-msvc":
    case "pc-windows-gnu":
      return "windows";
    case "apple-darwin":
      return "darwin";
    default:
      throw new Error(`Unsupported Rust platform: ${platform satisfies never}`);
  }
}

export function isRustTarget(target: unknown): target is RustTarget {
  if (typeof target !== "string") {
    return false;
  }
  const parts = target.split("-");
  if (parts.length < 2) {
    return false;
  }
  const arch = parts[0];
  const platform = parts.slice(1).join("-");
  return isRustArch(arch) && isRustPlatform(platform);
}

export function isRustArch(arch: unknown): arch is RustArch {
  if (typeof arch !== "string") {
    return false;
  }
  return supportedRustArches.includes(arch as RustArch);
}

export function isRustPlatform(platform: unknown): platform is RustPlatform {
  if (typeof platform !== "string") {
    return false;
  }
  return supportedRustPlatforms.includes(platform as RustPlatform);
}
