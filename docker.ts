import type { Arch, Platform, Target } from "./types.ts";

const supportedDockerArches = ["amd64", "arm64", "aarch64"] as const;
const supportedDockerPlatforms = ["linux"] as const;

export type DockerArch = typeof supportedDockerArches[number];
export type DockerPlatform = typeof supportedDockerPlatforms[number];
export type DockerTarget = `${DockerPlatform}/${DockerArch}`;

export function fromTarget(
  target: Target,
): DockerTarget {
  const { arch, platform } = target;
  return `${fromPlatform(platform)}/${fromArch(arch)}`;
}

export function fromArch(arch: Arch): DockerArch {
  return arch;
}

export function fromPlatform(
  platform: Platform,
): DockerPlatform {
  switch (platform) {
    case "linux":
    case "windows":
    case "darwin":
      return "linux";
    default:
      throw new Error(
        `Unsupported platform for Docker target: ${platform satisfies never}`,
      );
  }
}

export function toTarget(
  target: DockerTarget,
): Target {
  const [platform, arch] = target.split("/");
  if (
    !arch || !platform || !isDockerArch(arch) || !isDockerPlatform(platform)
  ) {
    throw new Error(`Unsupported Docker target: ${target}`);
  }
  return {
    arch: toArch(arch),
    platform: toPlatform(platform),
  };
}

export function toArch(arch: DockerArch): Arch {
  switch (arch) {
    case "amd64":
      return "amd64";
    case "arm64":
    case "aarch64":
      return "arm64";
    default:
      throw new Error(
        `Unsupported Docker architecture: ${arch satisfies never}`,
      );
  }
}

export function toPlatform(platform: DockerPlatform): Platform {
  switch (platform) {
    case "linux":
      return "linux";
    default:
      throw new Error(
        `Unsupported Docker platform: ${platform satisfies never}`,
      );
  }
}

export function isDockerTarget(target: unknown): target is DockerTarget {
  if (typeof target !== "string") {
    return false;
  }
  const parts = target.split("/");
  if (parts.length !== 2) {
    return false;
  }
  const platform = parts[0];
  const arch = parts[1];
  return isDockerArch(arch) && isDockerPlatform(platform);
}

export function isDockerArch(arch: unknown): arch is DockerArch {
  if (typeof arch !== "string") {
    return false;
  }
  return supportedDockerArches.includes(arch as DockerArch);
}

export function isDockerPlatform(
  platform: unknown,
): platform is DockerPlatform {
  if (typeof platform !== "string") {
    return false;
  }
  return supportedDockerPlatforms.includes(platform as DockerPlatform);
}
