import { handleSession } from "../server/session";

type SessionRequest = {
  method?: string;
  body: unknown;
  headers: { cookie?: string };
};

type SessionResponse = {
  setHeader(name: string, value: string): void;
  status(code: number): SessionResponse;
  json(body: unknown): void;
};

export default function session(request: SessionRequest, response: SessionResponse): void {
  try {
    const result = handleSession(request.method, request.body, request.headers.cookie);
    if (result.setCookie) response.setHeader("Set-Cookie", result.setCookie);
    response.status(result.status).json(result.body);
  } catch (error) {
    console.error("Session configuration error:", error);
    response.status(503).json({
      error: "Password access is not configured. Please set the required server environment variables."
    });
  }
}
