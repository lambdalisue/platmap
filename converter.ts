import * as docker from "./docker.ts";
import * as go from "./go.ts";
import * as rust from "./rust.ts";
import type { Target } from "./types.ts";

export type PlatformType = "docker" | "go" | "rust";

export interface PlatformAdapter<T> {
  name: PlatformType;
  isValid: (value: unknown) => boolean;
  toTarget: (value: T) => Target;
  fromTarget: (target: Target, options?: Record<string, unknown>) => T;
}

export class PlatformRegistry {
  private adapters = new Map<PlatformType, PlatformAdapter<unknown>>();

  register<T>(adapter: PlatformAdapter<T>): void {
    this.adapters.set(adapter.name, adapter as PlatformAdapter<unknown>);
  }

  get(name: PlatformType): PlatformAdapter<unknown> | undefined {
    return this.adapters.get(name);
  }

  has(name: PlatformType): boolean {
    return this.adapters.has(name);
  }

  list(): PlatformType[] {
    return Array.from(this.adapters.keys());
  }
}

const dockerAdapter: PlatformAdapter<docker.DockerTarget> = {
  name: "docker",
  isValid: docker.isDockerTarget,
  toTarget: docker.toTarget,
  fromTarget: docker.fromTarget,
};

const goAdapter: PlatformAdapter<go.GoTarget> = {
  name: "go",
  isValid: go.isGoTarget,
  toTarget: go.toTarget,
  fromTarget: go.fromTarget,
};

const rustAdapter: PlatformAdapter<rust.RustTarget> = {
  name: "rust",
  isValid: rust.isRustTarget,
  toTarget: rust.toTarget,
  fromTarget: (target: Target, options?: Record<string, unknown>) => {
    const rustOptions: rust.FromOptions = {};
    if (options?.["rust-gnu"] || options?.["gnu"]) {
      rustOptions.gnu = true;
    }
    return rust.fromTarget(target, rustOptions);
  },
};

export function createRegistry(): PlatformRegistry {
  const registry = new PlatformRegistry();
  registry.register(dockerAdapter);
  registry.register(goAdapter);
  registry.register(rustAdapter);
  return registry;
}

export class PlatformConverter {
  constructor(private registry: PlatformRegistry) {}

  convert(
    value: string,
    from: PlatformType,
    to: PlatformType,
    options: Record<string, unknown> = {}
  ): string {
    if (from === to) {
      return value;
    }

    const fromAdapter = this.registry.get(from);
    const toAdapter = this.registry.get(to);

    if (!fromAdapter) {
      throw new Error(`Unknown source platform: ${from}`);
    }

    if (!toAdapter) {
      throw new Error(`Unknown target platform: ${to}`);
    }

    if (!fromAdapter.isValid(value)) {
      throw new Error(`Invalid ${from} target: ${value}`);
    }

    const target = fromAdapter.toTarget(value);
    return String(toAdapter.fromTarget(target, options));
  }

  validate(value: string, platform: PlatformType): boolean {
    const adapter = this.registry.get(platform);
    return adapter ? adapter.isValid(value) : false;
  }

  getSupportedPlatforms(): PlatformType[] {
    return this.registry.list();
  }
}