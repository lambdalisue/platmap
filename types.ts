export type Arch = "amd64" | "arm64";
export type Platform = "linux" | "darwin" | "windows";
export type Target = {
  arch: Arch;
  platform: Platform;
};
