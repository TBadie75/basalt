import { cpSync } from "node:fs";

// Next.js leaves public/ and .next/static out of the standalone output.
// https://nextjs.org/docs/app/api-reference/config/next-config-js/output
cpSync(new URL("../public/", import.meta.url), new URL("../.next/standalone/public/", import.meta.url), {
  recursive: true,
});
cpSync(new URL("../.next/static/", import.meta.url), new URL("../.next/standalone/.next/static/", import.meta.url), {
  recursive: true,
});
