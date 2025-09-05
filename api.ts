export interface ApiError {
  error: string;
  code: string;
  details?: Record<string, unknown>;
}

export interface ApiSuccess {
  success: true;
  data: {
    from: string;
    to: string;
    input: string;
    output: string;
    options: Record<string, unknown>;
  };
}

export interface ApiHealth {
  status: "healthy";
  version: string;
  platforms: string[];
}

export type ApiResponse = ApiSuccess | ApiError | ApiHealth;

export class ValidationError extends Error {
  constructor(
    message: string,
    public code: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = "ValidationError";
  }
}

export function createErrorResponse(
  error: unknown,
  status: number
): Response {
  let errorResponse: ApiError;

  if (error instanceof ValidationError) {
    errorResponse = {
      error: error.message,
      code: error.code,
      details: error.details,
    };
  } else if (error instanceof Error) {
    errorResponse = {
      error: error.message,
      code: "INTERNAL_ERROR",
    };
  } else {
    errorResponse = {
      error: "Unknown error occurred",
      code: "UNKNOWN_ERROR",
    };
  }

  return new Response(JSON.stringify(errorResponse), {
    status,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export function createSuccessResponse(data: ApiSuccess["data"]): Response {
  const response: ApiSuccess = {
    success: true,
    data,
  };

  return new Response(JSON.stringify(response), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export function createHealthResponse(platforms: string[]): Response {
  const response: ApiHealth = {
    status: "healthy",
    version: "1.0.0",
    platforms,
  };

  return new Response(JSON.stringify(response), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export function addCorsHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set("Access-Control-Allow-Origin", "*");
  headers.set("Access-Control-Allow-Methods", "GET, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type");
  
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}