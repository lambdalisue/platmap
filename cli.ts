#!/usr/bin/env -S deno run --allow-run --allow-env

import { parseArgs } from "@std/cli/parse-args";
import outdent from "@cspotcode/outdent";
import {
  PlatformConverter,
  createRegistry,
  type PlatformType,
} from "./converter.ts";
import {
  detectDenoTarget,
  detectDockerTarget,
  detectGoTarget,
  detectRustTarget,
} from "./detector.ts";
import type { Target } from "./types.ts";

const registry = createRegistry();
const converter = new PlatformConverter(registry);

const help = outdent`
  Usage: platmap [OPTIONS]

  Display platform information and convert between different platform formats.

  OPTIONS:
    --from=[deno|rust|go|docker]  Source platform format (default: deno)
    --to=[rust|go|docker]         Target platform format (optional)
    --value[=VALUE]               Value to convert (default: auto-detect)
    --rust-gnu                    Use GNU variant for Rust targets
    --json                        Output in JSON format
    --help                        Show this help message

  EXAMPLES:
    # Display current platform in arch and platform format
    $ platmap
    amd64 linux

    # Display current platform in Rust target format
    $ platmap --to=rust
    x86_64-unknown-linux-gnu

    # Convert a Rust target to Docker target format
    $ platmap --from=rust --to=docker --value=aarch64-apple-darwin
    linux/arm64

    # Convert a Go target to Rust target format with GNU variant
    $ platmap --from=go --to=rust --value=amd64/windows --rust-gnu
    x86_64-pc-windows-gnu

    # Output in JSON format
    $ platmap --to=rust --json
    {"arch":"amd64","platform":"linux","output":"x86_64-unknown-linux-musl"}
  `;

type SourcePlatform = "deno" | PlatformType;

function isValidSource(value: unknown): value is SourcePlatform {
  if (typeof value !== "string") return false;
  return value === "deno" || converter.getSupportedPlatforms().includes(value as PlatformType);
}

function isValidTarget(value: unknown): value is PlatformType | undefined {
  if (value === undefined) return true;
  if (typeof value !== "string") return false;
  return converter.getSupportedPlatforms().includes(value as PlatformType);
}

async function getSourceValue(
  source: SourcePlatform,
  value?: string
): Promise<{ target: Target; sourceValue: string }> {
  if (value) {
    if (source !== "deno" && !converter.validate(value, source as PlatformType)) {
      throw new Error(`Invalid ${source} target: ${value}`);
    }
    
    // Parse the value based on the source platform
    let target: Target;
    if (source === "deno") {
      // Deno format is just for display, we return the target directly
      throw new Error("Cannot use --value with --from=deno");
    } else {
      const adapter = registry.get(source as PlatformType);
      if (!adapter) {
        throw new Error(`Unknown platform: ${source}`);
      }
      target = adapter.toTarget(value) as Target;
    }
    return { target, sourceValue: value };
  }

  // Auto-detect the target
  let target: Target;
  switch (source) {
    case "deno":
      target = detectDenoTarget();
      break;
    case "rust":
      target = await detectRustTarget();
      break;
    case "go":
      target = await detectGoTarget();
      break;
    case "docker":
      target = await detectDockerTarget();
      break;
    default:
      throw new Error(`Cannot auto-detect value for platform: ${source}`);
  }

  // Format the source value based on the platform
  let sourceValue: string;
  if (source === "deno") {
    sourceValue = `${target.arch} ${target.platform}`;
  } else {
    const adapter = registry.get(source as PlatformType);
    if (!adapter) {
      throw new Error(`Unknown platform: ${source}`);
    }
    sourceValue = String(adapter.fromTarget(target));
  }

  return { target, sourceValue };
}

interface CLIOptions {
  from: string;
  to?: string;
  value?: string;
  "rust-gnu": boolean;
  json: boolean;
  help: boolean;
}

interface CLIOutput {
  arch?: string;
  platform?: string;
  from?: string;
  to?: string;
  input?: string;
  output: string;
  options?: Record<string, unknown>;
}

function formatOutput(output: CLIOutput, json: boolean): string {
  if (json) {
    return JSON.stringify(output, null, 2);
  }
  return output.output;
}

async function main() {
  const args = parseArgs(Deno.args, {
    string: ["from", "to", "value"],
    boolean: ["help", "rust-gnu", "json"],
    default: {
      from: "deno",
      "rust-gnu": false,
      json: false,
    },
  }) as CLIOptions;

  if (args.help) {
    console.log(help);
    Deno.exit(0);
  }

  try {
    const from = args.from;
    if (!isValidSource(from)) {
      throw new Error(
        `Invalid --from value: ${from}. Valid values: deno, ${converter.getSupportedPlatforms().join(", ")}`
      );
    }

    const to = args.to;
    if (!isValidTarget(to)) {
      throw new Error(
        `Invalid --to value: ${to}. Valid values: ${converter.getSupportedPlatforms().join(", ")}`
      );
    }

    const { target, sourceValue } = await getSourceValue(from, args.value);

    let output: CLIOutput;
    if (!to) {
      if (from === "deno") {
        output = {
          arch: target.arch,
          platform: target.platform,
          output: `${target.arch} ${target.platform}`,
        };
      } else {
        output = { output: sourceValue };
      }
    } else {
      const options: Record<string, unknown> = {};
      if (args["rust-gnu"]) {
        options["rust-gnu"] = true;
      }

      // When source is "deno", we convert directly from the target
      let result: string;
      if (from === "deno") {
        const adapter = registry.get(to);
        if (!adapter) {
          throw new Error(`Unknown target platform: ${to}`);
        }
        result = String(adapter.fromTarget(target, options));
      } else {
        result = converter.convert(
          sourceValue,
          from as PlatformType,
          to,
          options
        );
      }

      output = {
        from: from === "deno" ? "deno" : from,
        to,
        input: sourceValue,
        output: result,
      };

      if (Object.keys(options).length > 0) {
        output.options = options;
      }
    }

    console.log(formatOutput(output, args.json));
  } catch (error) {
    console.error(`Error: ${error instanceof Error ? error.message : String(error)}`);
    Deno.exit(1);
  }
}

if (import.meta.main) {
  main();
}
