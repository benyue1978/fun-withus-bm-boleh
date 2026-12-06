from __future__ import annotations

import json
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parent
BASE_URL = "http://127.0.0.1:4173/"
INTERNAL_LABELS = ("draft", "agent-review-pending", "agent-reviewed", "release-eligible", "released")


def main() -> None:
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 390, "height": 844})
        page = context.new_page()
        page_errors: list[str] = []
        page.on("pageerror", lambda error: page_errors.append(str(error)))

        response = page.goto(BASE_URL, wait_until="networkidle")
        assert response is not None and response.status == 200
        assert page.get_by_role("heading", name="BM Boleh PWA scaffold").is_visible()
        values = page.locator("dd")
        build_id = values.nth(0).inner_text().strip()
        pack_version = values.nth(1).inner_text().strip()
        assert build_id and pack_version == "smoke-pack-1"
        assert not any(label in page.locator("body").inner_text().lower() for label in INTERNAL_LABELS)

        page.wait_for_function("navigator.serviceWorker.controller !== null")
        cache_name = f"bm-boleh-shell-{build_id}-{pack_version}"
        cache_names = page.evaluate("async () => caches.keys()")
        assert cache_name in cache_names, cache_names
        cached_paths = page.evaluate(
            "async (name) => { const cache = await caches.open(name); "
            "return (await cache.keys()).map((request) => new URL(request.url).pathname); }",
            cache_name,
        )
        assert "/" in cached_paths and "/content/smoke-pack.v1.json" in cached_paths
        assert any(path.startswith("/assets/") and path.endswith(".js") for path in cached_paths)
        assert any(path.startswith("/assets/") and path.endswith(".css") for path in cached_paths)
        page.screenshot(path=str(ROOT / "neutral-shell-online-390.png"), full_page=True)

        context.set_offline(True)
        page.reload(wait_until="networkidle")
        assert page.get_by_role("heading", name="BM Boleh PWA scaffold").is_visible()
        assert values.nth(0).inner_text().strip() == build_id
        assert values.nth(1).inner_text().strip() == pack_version
        assert not any(label in page.locator("body").inner_text().lower() for label in INTERNAL_LABELS)
        cached_pack = page.evaluate("async () => (await fetch('/content/smoke-pack.v1.json')).json()")
        assert cached_pack == {
            "id": "smoke-pack",
            "version": "smoke-pack-1",
            "displayName": "Versioned smoke fixture",
        }
        page.screenshot(path=str(ROOT / "neutral-shell-offline-390.png"), full_page=True)
        assert not page_errors, page_errors

        print(
            json.dumps(
                {
                    "http_status": response.status,
                    "build_id": build_id,
                    "content_pack_version": pack_version,
                    "cache_name": cache_name,
                    "cached_paths": cached_paths,
                    "offline_reload": "PASS",
                    "workflow_labels_visible": False,
                    "page_errors": page_errors,
                },
                indent=2,
            )
        )
        browser.close()


if __name__ == "__main__":
    main()
