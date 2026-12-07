import type { BirthdayContent } from "../src/types";
import { handleContentRequest } from "../server/content";

type ContentRequest = {
  method?: string;
  headers: { cookie?: string };
};

type ContentResponse = {
  status(code: number): ContentResponse;
  json(body: BirthdayContent | { error: string }): void;
};

export default function content(request: ContentRequest, response: ContentResponse): void {
  if (request.method !== "GET") {
    response.status(405).json({ error: "Method not allowed." });
    return;
  }

  try {
    const result = handleContentRequest(request.headers.cookie);
    response.status(result.status).json(result.body);
  } catch (error) {
    console.error("Protected content configuration error:", error);
    response.status(503).json({
      error: "Password access is not configured. Please set the required server environment variables."
    });
  }
}
