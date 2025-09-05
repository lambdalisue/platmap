import {
  createRegistry,
  PlatformConverter,
  type PlatformType,
} from "./converter.ts";
import {
  addCorsHeaders,
  createErrorResponse,
  createHealthResponse,
  createSuccessResponse,
  ValidationError,
} from "./api.ts";

const registry = createRegistry();
const converter = new PlatformConverter(registry);

function handleConvert(
  url: URL,
): Response {
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");
  const value = url.searchParams.get("value");

  if (!from || !to || !value) {
    throw new ValidationError(
      "Missing required parameters: from, to, value",
      "MISSING_PARAMS",
      {
        usage: "/?from=docker&to=rust&value=linux/amd64&rust-gnu=true",
        required: ["from", "to", "value"],
      },
    );
  }

  const validPlatforms = converter.getSupportedPlatforms();
  if (!validPlatforms.includes(from as PlatformType)) {
    throw new ValidationError(
      `Invalid source platform: ${from}`,
      "INVALID_SOURCE_PLATFORM",
      { validPlatforms },
    );
  }

  if (!validPlatforms.includes(to as PlatformType)) {
    throw new ValidationError(
      `Invalid target platform: ${to}`,
      "INVALID_TARGET_PLATFORM",
      { validPlatforms },
    );
  }

  const options: Record<string, string> = {};
  for (const [key, val] of url.searchParams) {
    if (key !== "from" && key !== "to" && key !== "value") {
      options[key] = val;
    }
  }

  const result = converter.convert(
    value,
    from as PlatformType,
    to as PlatformType,
    options,
  );

  // Return raw string unless json parameter is specified
  if (url.searchParams.get("json") === "true") {
    return createSuccessResponse({
      from,
      to,
      input: value,
      output: result,
      options,
    });
  }

  return new Response(result, {
    status: 200,
    headers: { "Content-Type": "text/plain" },
  });
}

function handleRequest(request: Request): Response {
  const url = new URL(request.url);

  if (request.method === "OPTIONS") {
    return addCorsHeaders(new Response(null, { status: 204 }));
  }

  if (request.method !== "GET") {
    return addCorsHeaders(
      createErrorResponse(
        new ValidationError(
          "Method not allowed",
          "METHOD_NOT_ALLOWED",
          { allowed: ["GET", "OPTIONS"] },
        ),
        405,
      ),
    );
  }

  try {
    let response: Response;

    switch (url.pathname) {
      case "/":
        response = handleConvert(url);
        break;
      case "/health":
        response = createHealthResponse(converter.getSupportedPlatforms());
        break;
      default:
        throw new ValidationError(
          "Not found",
          "NOT_FOUND",
          { path: url.pathname },
        );
    }

    return addCorsHeaders(response);
  } catch (error) {
    const status = error instanceof ValidationError ? 400 : 500;
    return addCorsHeaders(createErrorResponse(error, status));
  }
}

const port = parseInt(Deno.env.get("PORT") || "9000", 10);

export default {
  fetch: handleRequest,
  port,
};

