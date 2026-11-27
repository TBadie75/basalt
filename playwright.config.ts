import { defineConfig } from "@playwright/test";

const host = "127.0.0.1";
const port = 3100;
const baseURL = `http://${host}:${port}`;

export default defineConfig({
  testDir: "./tests/e2e",
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL,
  },
  webServer: {
    command: "npm start",
    env: { HOSTNAME: host, PORT: String(port) },
    url: `${baseURL}/healthz.txt`,
  },
});
