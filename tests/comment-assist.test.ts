import { commentApiSchema } from "@/types/api/comment-api.types";
import { safeParseJson } from "@/utils/util";
import { test, expect } from "@playwright/test";

const WATCH_URL = "https://www.nicovideo.jp/watch/sm9";

// コメントアシストによって投稿されたコメントを検出するためには184が機能している必要がある
// https://github.com/nines75/mico/issues/85
test("184が機能している", async ({ page }) => {
  await page.goto(WATCH_URL);

  const response = await page.waitForResponse(
    (data) =>
      data
        .url()
        .startsWith("https://public.nvcomment.nicovideo.jp/v1/threads") &&
      data.request().method() === "POST",
  );
  const text = await response.text();

  const comments =
    safeParseJson(text, commentApiSchema)?.data.threads.flatMap(
      (thread) => thread.comments,
    ) ?? [];

  let isFound = false;
  for (const comment of comments) {
    if (comment.commands.length > 0) continue;

    // コマンドが空の(184が設定されていない)とき、ユーザーIDが数値であれば機能している
    expect(/^\d+$/.test(comment.userId)).toBe(true);
    isFound = true;
  }

  if (!isFound) throw new Error("コマンドが空のコメントが見つかりませんでした");
});
