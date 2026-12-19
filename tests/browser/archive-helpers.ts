import type { Page } from "@playwright/test";

/** Open the containing curriculum section before selecting a lesson. */
export async function openArchiveLesson(page: Page, name: string | RegExp) {
  const action = page.getByRole("button", { name, includeHidden: true });
  const group = page.locator("details.archive-group").filter({ has: action });
  if (await group.count() && !(await group.evaluate(element => (element as HTMLDetailsElement).open))) {
    await group.locator("summary").click();
  }
  await action.click();
}
