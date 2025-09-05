export type { Arch, Platform, Target } from "./types.ts";

export {
  createRegistry,
  PlatformConverter,
  PlatformRegistry,
  type PlatformAdapter,
  type PlatformType,
} from "./converter.ts";

export {
  detectDenoTarget,
  detectDockerTarget,
  detectGoTarget,
  detectRustTarget,
} from "./detector.ts";

export * as docker from "./docker.ts";
export * as go from "./go.ts";
export * as rust from "./rust.ts";

export {
  createErrorResponse,
  createHealthResponse,
  createSuccessResponse,
  ValidationError,
  addCorsHeaders,
  type ApiError,
  type ApiHealth,
  type ApiResponse,
  type ApiSuccess,
} from "./api.ts";