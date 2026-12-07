import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { handleContentRequest } from "./server/content";
import { handleSession } from "./server/session";

function localSessionApi(): Plugin {
  return {
    name: "local-session-api",
    configureServer(server) {
      server.middlewares.use("/api/session", async (req, res) => {
        if (req.method !== "GET" && req.method !== "POST" && req.method !== "DELETE") {
          res.statusCode = 405;
          res.setHeader("Allow", "GET, POST, DELETE");
          res.end();
          return;
        }

        let body: unknown;
        if (req.method === "POST") {
          const rawBody = await new Promise<string>((resolve, reject) => {
            const chunks: Buffer[] = [];
            req.on("data", (chunk: Buffer | string) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
            req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
            req.on("error", reject);
          });
          try {
            body = JSON.parse(rawBody);
          } catch {
            res.statusCode = 400;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: "Please enter your password and try again." }));
            return;
          }
        }

        try {
          const result = handleSession(req.method, body, req.headers.cookie);
          res.statusCode = result.status;
          res.setHeader("Content-Type", "application/json");
          if (result.setCookie) res.setHeader("Set-Cookie", result.setCookie);
          res.end(JSON.stringify(result.body));
        } catch (error) {
          console.error("Session configuration error:", error);
          res.statusCode = 503;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({
            error: "Password access is not configured. Please set the required server environment variables."
          }));
        }
      });
      server.middlewares.use("/api/content", (req, res) => {
        if (req.method !== "GET") {
          res.statusCode = 405;
          res.setHeader("Allow", "GET");
          res.end();
          return;
        }
        try {
          const result = handleContentRequest(req.headers.cookie);
          res.statusCode = result.status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(result.body));
        } catch (error) {
          console.error("Protected content configuration error:", error);
          res.statusCode = 503;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({
            error: "Password access is not configured. Please set the required server environment variables."
          }));
        }
      });
    }
  };
}

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ""));
  return {
    plugins: [react(), tailwindcss(), localSessionApi()],
    server: {
      host: "0.0.0.0",
      fs: {
        deny: ["**/server/**", "**/api/**"]
      }
    }
  };
});
