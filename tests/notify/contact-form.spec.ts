import { test, expect } from "@playwright/test";

test.describe("Contact Form Tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("http://localhost:3000");
  });

  test("should display the form with all required fields", async ({ page }) => {
    await expect(page.getByLabel(/first name/i)).toBeVisible();
    await expect(page.getByLabel(/last name/i)).toBeVisible();
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/phone number/i)).toBeVisible();
    await expect(page.getByLabel(/street address/i)).toBeVisible();
    await expect(page.getByLabel(/state/i)).toBeVisible();
    await expect(page.getByLabel(/city/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /submit/i })).toBeVisible();
  });

  test("should show validation errors for empty required fields", async ({
    page,
  }) => {
    await page.getByRole("button", { name: /submit/i }).click();

    await expect(
      page.getByText(/first name must be at least 2 characters/i)
    ).toBeVisible();
    await expect(
      page.getByText(/last name must be at least 2 characters/i)
    ).toBeVisible();
    await expect(
      page.getByText(/please enter a valid email address/i)
    ).toBeVisible();
    await expect(
      page.getByText(/street address must be at least 5 characters/i)
    ).toBeVisible();
    await expect(page.getByText(/please select a state/i)).toBeVisible();
    await expect(page.getByText(/please select a city/i)).toBeVisible();
  });

  test("should validate email format", async ({ page }) => {
    await page.getByLabel(/email/i).fill("invalid-email");
    await page.getByRole("button", { name: /submit/i }).click();

    await expect(
      page.getByText(/please enter a valid email address/i)
    ).toBeVisible();
  });

  test("should validate phone number format", async ({ page }) => {
    await page.getByLabel(/phone number/i).fill("123");
    await page.getByRole("button", { name: /submit/i }).click();

    await expect(
      page.getByText(/please enter a valid us phone number/i)
    ).toBeVisible();
  });

  test("should accept valid phone number formats", async ({ page }) => {
    const validPhoneNumbers = [
      "(123) 456-7890",
      "123-456-7890",
      "123.456.7890",
      "1234567890",
    ];

    for (const phoneNumber of validPhoneNumbers) {
      await page.getByLabel(/phone number/i).fill(phoneNumber);
      await page.getByLabel(/first name/i).fill("John");
      await page.getByLabel(/last name/i).fill("Doe");
      await page.getByLabel(/email/i).fill("john.doe@example.com");
      await page.getByLabel(/street address/i).fill("123 Main Street");

      await page.getByPlaceholder(/select a state/i).click();
      await page.getByText("California", { exact: true }).click();

      await page.getByPlaceholder(/select a city/i).click();
      await page.getByText("Los Angeles", { exact: true }).click();

      await page.getByRole("button", { name: /submit/i }).click();

      await page.waitForTimeout(500);
      await expect(
        page.getByText(/please enter a valid us phone number/i)
      ).not.toBeVisible();

      await page.reload();
    }
  });

  test("should enable city selection after state is selected", async ({
    page,
  }) => {
    const cityInput = page.getByPlaceholder(/select a state first/i);
    await expect(cityInput).toBeVisible();

    await page.getByPlaceholder(/select a state/i).click();
    await page.getByText("California", { exact: true }).click();

    await expect(page.getByPlaceholder(/select a city/i)).toBeVisible();
  });

  test("should show cities for selected state", async ({ page }) => {
    await page.getByPlaceholder(/select a state/i).click();
    await page.getByText("California", { exact: true }).click();

    await page.getByPlaceholder(/select a city/i).click();

    await expect(page.getByText("Los Angeles", { exact: true })).toBeVisible();
    await expect(
      page.getByText("San Francisco", { exact: true })
    ).toBeVisible();
    await expect(page.getByText("San Diego", { exact: true })).toBeVisible();
  });

  test("should reset city when state changes", async ({ page }) => {
    await page.getByPlaceholder(/select a state/i).click();
    await page.getByText("California", { exact: true }).click();

    await page.getByPlaceholder(/select a city/i).click();
    await page.getByText("Los Angeles", { exact: true }).click();

    await page.getByPlaceholder(/select a state/i).click();
    await page.getByText("New York", { exact: true }).click();

    await expect(page.getByPlaceholder(/select a city/i)).toBeVisible();
  });

  test("should successfully submit valid form and show success message", async ({
    page,
  }) => {
    await page.getByLabel(/first name/i).fill("John");
    await page.getByLabel(/last name/i).fill("Doe");
    await page.getByLabel(/email/i).fill("john.doe@example.com");
    await page.getByLabel(/phone number/i).fill("(123) 456-7890");
    await page.getByLabel(/street address/i).fill("123 Main Street");

    await page.getByPlaceholder(/select a state/i).click();
    await page.getByText("California", { exact: true }).click();

    await page.getByPlaceholder(/select a city/i).click();
    await page.getByText("Los Angeles", { exact: true }).click();

    await page.getByRole("button", { name: /submit/i }).click();

    await expect(
      page.getByText(/thanks for filling out the form/i)
    ).toBeVisible();
  });

  test("should reset form after successful submission", async ({ page }) => {
    await page.getByLabel(/first name/i).fill("John");
    await page.getByLabel(/last name/i).fill("Doe");
    await page.getByLabel(/email/i).fill("john.doe@example.com");
    await page.getByLabel(/street address/i).fill("123 Main Street");

    await page.getByPlaceholder(/select a state/i).click();
    await page.getByText("California", { exact: true }).click();

    await page.getByPlaceholder(/select a city/i).click();
    await page.getByText("Los Angeles", { exact: true }).click();

    await page.getByRole("button", { name: /submit/i }).click();

    await expect(
      page.getByText(/thanks for filling out the form/i)
    ).toBeVisible();

    await expect(page.getByLabel(/first name/i)).toHaveValue("");
    await expect(page.getByLabel(/last name/i)).toHaveValue("");
    await expect(page.getByLabel(/email/i)).toHaveValue("");
    await expect(page.getByLabel(/street address/i)).toHaveValue("");
  });

  test("should allow closing success banner", async ({ page }) => {
    await page.getByLabel(/first name/i).fill("John");
    await page.getByLabel(/last name/i).fill("Doe");
    await page.getByLabel(/email/i).fill("john.doe@example.com");
    await page.getByLabel(/street address/i).fill("123 Main Street");

    await page.getByPlaceholder(/select a state/i).click();
    await page.getByText("California", { exact: true }).click();

    await page.getByPlaceholder(/select a city/i).click();
    await page.getByText("Los Angeles", { exact: true }).click();

    await page.getByRole("button", { name: /submit/i }).click();

    await expect(
      page.getByText(/thanks for filling out the form/i)
    ).toBeVisible();

    await page.getByRole("button", { name: /close success message/i }).click();

    await expect(
      page.getByText(/thanks for filling out the form/i)
    ).not.toBeVisible();
  });

  test("should handle form submission with optional phone field empty", async ({
    page,
  }) => {
    await page.getByLabel(/first name/i).fill("Jane");
    await page.getByLabel(/last name/i).fill("Smith");
    await page.getByLabel(/email/i).fill("jane.smith@example.com");
    await page.getByLabel(/street address/i).fill("456 Oak Avenue");

    await page.getByPlaceholder(/select a state/i).click();
    await page.getByText("New York", { exact: true }).click();

    await page.getByPlaceholder(/select a city/i).click();
    await page.getByText("New York City", { exact: true }).click();

    await page.getByRole("button", { name: /submit/i }).click();

    await expect(
      page.getByText(/thanks for filling out the form/i)
    ).toBeVisible();
  });
});
