import { expect, test } from "@playwright/test";

test("la page de cadrage s’affiche depuis le build autonome", async ({ page }) => {
  const response = await page.goto("/");

  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "BASALT" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
});

test("la sonde statique renvoie le marqueur attendu", async ({ request }) => {
  const response = await request.get("/healthz.txt");

  expect(response.status()).toBe(200);
  expect(await response.text()).toBe("ok\n");
});
