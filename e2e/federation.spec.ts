import { expect, test } from "@playwright/test";

test("shell composes both remotes and they talk through events", async ({ page }) => {
  await page.goto("/");
  // KPI widget comes from the analytics remote
  await expect(page.getByTestId("kpi-campaigns")).toHaveText("3");

  await page.getByRole("link", { name: "Campanhas" }).click();
  await page.getByLabel("Nome").fill("Promoção de Natal");
  await page.getByLabel("Público").fill("21700");
  await page.getByRole("button", { name: "Criar" }).click();
  await expect(page.getByRole("status")).toContainText('Campanha "Promoção de Natal" criada'); // shell toast

  // analytics was not mounted when the event fired: it replays it from the shared singleton bus
  await page.getByRole("link", { name: "Visão geral" }).click();
  await expect(page.getByTestId("kpi-campaigns")).toHaveText("4");
  await expect(page.getByTestId("kpi-audience")).toHaveText("200.000");
  await expect(page.getByText("Campanha criada: Promoção de Natal (SMS)")).toBeVisible();

  // route to route between two remotes
  await page.getByRole("link", { name: "Campanhas" }).click();
  await page.getByRole("link", { name: "Analytics" }).click();
  await expect(page.getByRole("heading", { name: "Analytics", exact: true })).toBeVisible();
  await expect(page.getByText("Mensagens por canal")).toBeVisible();
});

test("a remote going down only affects its own area, and retry recovers", async ({ page }) => {
  await page.route("http://localhost:4302/**", (route) => route.abort());
  await page.goto("/");

  await expect(page.getByTestId("fallback-analytics")).toBeVisible();
  // the rest of the shell and the other remote keep working
  await page.getByRole("link", { name: "Campanhas" }).click();
  await expect(page.getByRole("heading", { name: "Campanhas", exact: true })).toBeVisible();

  await page.getByRole("link", { name: "Visão geral" }).click();
  await expect(page.getByTestId("fallback-analytics")).toBeVisible();

  // the remote comes back: "Tentar de novo" loads it without reloading the page
  await page.unroute("http://localhost:4302/**");
  await page.getByRole("button", { name: "Tentar de novo" }).click();
  await expect(page.getByTestId("kpi-campaigns")).toHaveText("3");
});

test("each remote also runs standalone", async ({ page }) => {
  await page.goto("http://localhost:4301/");
  await expect(page.getByRole("heading", { name: "Campanhas", exact: true })).toBeVisible();
  await page.goto("http://localhost:4302/");
  await expect(page.getByRole("heading", { name: "Analytics", exact: true })).toBeVisible();
});
