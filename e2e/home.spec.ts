import { expect, test } from "@playwright/test";

test("home page renders the placeholder", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle(/PlayForge/);
  await expect(
    page.getByRole("heading", { level: 1, name: "PlayForge" }),
  ).toBeVisible();
  // Rendered via the shadcn/ui Button component.
  const cta = page.getByRole("button", { name: /coming soon/i });
  await expect(cta).toBeVisible();
  await expect(cta).toBeDisabled();
  await expect(cta).toHaveAttribute("data-slot", "button");
});

test("Tailwind styles are applied", async ({ page }) => {
  await page.goto("/");
  const heading = page.getByRole("heading", { level: 1 });
  // text-4xl => 2.25rem => 36px; proves the Tailwind pipeline is wired up.
  await expect(heading).toHaveCSS("font-size", "36px");
});
