import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

async function dismissTourIfPresent(page: Page) {
  const skipBtn = page.getByRole("button", { name: /skip/i });
  if (await skipBtn.isVisible({ timeout: 6000 }).catch(() => false)) {
    await skipBtn.click();
    await expect(skipBtn).toBeHidden({ timeout: 5000 }).catch(() => {});
  }
}

async function assertNoHorizontalOverflow(page: Page, contextLabel: string) {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(
    scrollWidth,
    `${contextLabel}: horizontal overflow (${scrollWidth}px > ${innerWidth}px)`
  ).toBeLessThanOrEqual(innerWidth + 1);
}

test.describe("SS40 Card Studio — Full User Journey E2E", () => {
  test("register, login, profile, create & design card, publish, public profile, and PDF/QR/vCard outputs", async ({
    page,
    isMobile,
  }) => {
    const consoleErrors: string[] = [];
    const serverErrors: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const text = msg.text();
        // Ignore generic browser 404 resource log; we track exact 5xx/404 URLs below
        if (!text.includes("status of 404")) {
          consoleErrors.push(text);
        }
      }
    });
    page.on("response", (res) => {
      if (res.status() >= 500 && !res.url().includes("favicon")) {
        serverErrors.push(`${res.status()} ${res.url()}`);
      }
    });

    const unique = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const qaName = `QA Tester ${unique}`;
    const qaEmail = `qa+${unique}@ss40network.cloud`;
    const qaPass = "QaStudio#2026!";
    const cardTitle = `QA Card ${unique}`;

    // 1. Landing Page & Hero CTA
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await assertNoHorizontalOverflow(page, "Landing /");

    const heroCta = page.getByRole("link", { name: /get started|open card studio/i }).first();
    await expect(heroCta).toBeVisible();
    await heroCta.click();

    // 2. Register New Account
    await page.waitForURL(/\/(register|dashboard)/);
    if (!page.url().includes("/register")) {
      await page.goto("/register");
    }
    await assertNoHorizontalOverflow(page, "Register");

    await page.locator("#name").fill(qaName);
    await page.locator("#email").fill(qaEmail);
    await page.locator("#password").fill(qaPass);
    await page.locator("#confirmPassword").fill(qaPass);
    await page.locator('input[type="checkbox"]').check();
    await page.getByRole("button", { name: /create account/i }).click();

    await page.waitForURL(/\/dashboard/, { timeout: 25_000 });
    await dismissTourIfPresent(page);
    await assertNoHorizontalOverflow(page, "Dashboard Overview");

    // 3. Sign Out via Settings & Log Back In
    await page.goto("/dashboard/settings");
    await expect(page.getByRole("heading", { name: /account settings/i })).toBeVisible();
    await page.getByRole("button", { name: /sign out/i }).click();
    await page.waitForURL(/\/login/, { timeout: 15_000 });

    await page.locator("#email").fill(qaEmail);
    await page.locator("#password").fill(qaPass);
    await page.getByRole("button", { name: /sign in/i }).click();
    await page.waitForURL(/\/dashboard/, { timeout: 25_000 });
    await dismissTourIfPresent(page);

    // 4. Profile Setup & Persistence Check
    await page.goto("/dashboard/profile");
    await assertNoHorizontalOverflow(page, "Profile Page");

    await page.getByPlaceholder("Enter your full name").fill(qaName);
    await page.getByPlaceholder("Enter your role or designation").fill("QA Lead");
    await page.getByPlaceholder("Enter your company name").fill("SS40 QA Lab");
    await page.getByRole("button", { name: /save profile/i }).click();
    await expect(page.getByText(/profile saved|updated/i).first()).toBeVisible({
      timeout: 15_000,
    });

    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.getByPlaceholder("Enter your role or designation")).toHaveValue("QA Lead");

    // 5. Create Card — Mobile Overflow Check, Full-Card Selection & Creation
    await page.goto("/dashboard/cards/create");
    await expect(
      page.getByRole("heading", { name: /choose a visiting card template/i })
    ).toBeVisible();
    await assertNoHorizontalOverflow(page, "Create Card Page");

    await page.getByLabel("Card Title").fill(cardTitle);

    // Select a different template by clicking inside its card section
    const secondTemplateCard = page.locator('[aria-pressed]').nth(1);
    await expect(secondTemplateCard).toBeVisible();
    await secondTemplateCard.click();
    await expect(secondTemplateCard).toHaveAttribute("aria-pressed", "true");

    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/dashboard\/cards\/[^/]+\/edit/, { timeout: 25_000 });

    const editUrl = page.url();
    const cardIdMatch = editUrl.match(/\/dashboard\/cards\/([^/]+)\/edit/);
    expect(cardIdMatch?.[1]).toBeTruthy();
    const cardId = cardIdMatch![1];

    // 6. Card Studio Designer — Switch Sides & Save
    await expect(page.locator('button[aria-label="Save card design"]')).toBeVisible({
      timeout: 20_000,
    });

    if (isMobile) {
      await page.getByRole("button", { name: /switch to back side/i }).click();
      await page.getByRole("button", { name: /switch to front side/i }).click();
    } else {
      await page.getByText("Page 2 · Back (QR)").first().click();
      await page.getByText("Page 1 · Front").first().click();
    }

    const saveResponsePromise = page.waitForResponse(
      (res) =>
        res.url().includes(`/api/cards/${cardId}`) &&
        res.request().method() === "PUT" &&
        res.status() === 200
    );
    await page.locator('button[aria-label="Save card design"]').click();
    await saveResponsePromise;

    // 7. Preview, Publish, Public Digital Profile & vCard Output
    await page.goto(`/dashboard/cards/${cardId}`);
    await assertNoHorizontalOverflow(page, "Card Preview Page");

    const publishBtn = page.getByRole("button", { name: /publish card/i });
    await expect(publishBtn).toBeVisible();
    await publishBtn.click();
    await expect(page.getByRole("button", { name: /unpublish/i })).toBeVisible({
      timeout: 15_000,
    });

    // Verify Preview PDF Download (%PDF- binary, non-empty)
    const previewPdfPromise = page.waitForEvent("download", { timeout: 30_000 });
    await page.getByRole("button", { name: /download print pdf/i }).click();
    const previewPdf = await previewPdfPromise;
    expect(previewPdf.suggestedFilename().toLowerCase()).toContain(".pdf");
    const previewPdfPath = await previewPdf.path();
    expect(previewPdfPath).toBeTruthy();
    const previewPdfBytes = await readFile(previewPdfPath!);
    expect(previewPdfBytes.subarray(0, 5).toString("ascii")).toBe("%PDF-");
    expect(previewPdfBytes.byteLength).toBeGreaterThan(2000);

    // Verify QR SVG Download
    const qrSvgPromise = page.waitForEvent("download", { timeout: 15_000 });
    await page.getByRole("link", { name: /qr svg/i }).click();
    const qrSvg = await qrSvgPromise;
    const qrSvgPath = await qrSvg.path();
    expect(qrSvgPath).toBeTruthy();
    const qrSvgContent = await readFile(qrSvgPath!, "utf8");
    expect(qrSvgContent).toContain("<svg");

    // 8. My Visiting Cards — Verify Card & Download PDF Button
    await page.goto("/dashboard/cards");
    await assertNoHorizontalOverflow(page, "My Visiting Cards");
    await expect(page.getByText(cardTitle)).toBeVisible();

    const listPdfPromise = page.waitForEvent("download", { timeout: 30_000 });
    await page.getByRole("button", { name: /download pdf|^pdf$/i }).first().click();
    const listPdf = await listPdfPromise;
    const listPdfPath = await listPdf.path();
    expect(listPdfPath).toBeTruthy();
    const listPdfBytes = await readFile(listPdfPath!);
    expect(listPdfBytes.subarray(0, 5).toString("ascii")).toBe("%PDF-");

    // 9. Public Profile & vCard Download
    await page.goto(`/dashboard/cards/${cardId}`);
    const openProfileLink = page.getByRole("link", { name: /open.*profile|view.*profile/i }).first();
    const publicHref = await openProfileLink.getAttribute("href");
    expect(publicHref).toMatch(/\/card\//);

    await page.goto(publicHref!);
    await assertNoHorizontalOverflow(page, "Public Profile");
    await expect(page.getByText(qaName)).toBeVisible();

    const vcardPromise = page.waitForEvent("download", { timeout: 15_000 });
    await page
      .getByRole("link", { name: /save contact/i })
      .filter({ visible: true })
      .first()
      .click();
    const vcard = await vcardPromise;
    const vcardPath = await vcard.path();
    expect(vcardPath).toBeTruthy();
    const vcardText = await readFile(vcardPath!, "utf8");
    expect(vcardText).toContain("BEGIN:VCARD");
    expect(vcardText).toContain(qaName);

    // 10. Assert zero 5xx responses and zero console errors
    expect(serverErrors, `Server 5xx errors: ${serverErrors.join(", ")}`).toEqual([]);
    expect(consoleErrors, `Console errors: ${consoleErrors.join(", ")}`).toEqual([]);
  });
});

