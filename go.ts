import type { Arch, Platform, Target } from "./types.ts";

const supportedGoArches = ["amd64", "arm64"] as const;
const supportedGoPlatforms = ["linux", "windows", "darwin"] as const;

export type GoArch = typeof supportedGoArches[number];
export type GoPlatform = typeof supportedGoPlatforms[number];
export type GoTarget = `${GoArch}/${GoPlatform}`;

export function fromTarget(
  target: Target,
): GoTarget {
  const { arch, platform } = target;
  return `${fromArch(arch)}/${fromPlatform(platform)}`;
}

export function fromArch(arch: Arch): GoArch {
  return arch;
}

export function fromPlatform(
  platform: Platform,
): GoPlatform {
  return platform;
}

export function toTarget(
  target: GoTarget,
): Target {
  const [arch, platform] = target.split("/");
  if (!arch || !platform || !isGoArch(arch) || !isGoPlatform(platform)) {
    throw new Error(`Unsupported Go target: ${target}`);
  }
  return {
    arch: toArch(arch),
    platform: toPlatform(platform),
  };
}

export function toArch(arch: GoArch): Arch {
  switch (arch) {
    case "amd64":
      return "amd64";
    case "arm64":
      return "arm64";
    default:
      throw new Error(`Unsupported Go architecture: ${arch satisfies never}`);
  }
}

export function toPlatform(platform: GoPlatform): Platform {
  switch (platform) {
    case "linux":
      return "linux";
    case "windows":
      return "windows";
    case "darwin":
      return "darwin";
    default:
      throw new Error(`Unsupported Go platform: ${platform satisfies never}`);
  }
}

export function isGoTarget(target: unknown): target is GoTarget {
  if (typeof target !== "string") {
    return false;
  }
  const parts = target.split("/");
  if (parts.length < 2) {
    return false;
  }
  const arch = parts[0];
  const platform = parts.slice(1).join("/");
  return isGoArch(arch) && isGoPlatform(platform);
}

export function isGoArch(arch: unknown): arch is GoArch {
  if (typeof arch !== "string") {
    return false;
  }
  return supportedGoArches.includes(arch as GoArch);
}

export function isGoPlatform(name: unknown): name is GoPlatform {
  if (typeof name !== "string") {
    return false;
  }
  return supportedGoPlatforms.includes(name as GoPlatform);
}
