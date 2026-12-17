import type { Thread } from "@/types/api/comment-api.types";
import { CommentAssertor, createSettingsName, mockThread } from "@/utils/test";
import { describe, it } from "vitest";
import { defaultSettings } from "@/utils/config";
import { CommentAssistFilter } from "./comment-assist-filter";

const baseThreads = [
  mockThread("owner", [
    {
      id: "1",
      commands: [],
      postedAt: "2025-02-27T00:00:00+09:00", // リリースから1日後
    },
  ]),
  mockThread("main", [
    {
      id: "2",
      commands: [],
      postedAt: "2025-02-25T23:59:59+09:00", // リリース直前
    },
    {
      id: "3",
      commands: [],
      postedAt: "2025-02-26T00:00:00+09:00", // リリース
    },
    {
      id: "4",
      commands: [],
      postedAt: "2025-02-27T00:00:00+09:00", // リリースから1日後
    },
    {
      id: "5",
      commands: ["184"],
      postedAt: "2025-02-27T00:00:00+09:00", // リリースから1日後
    },
  ]),
] satisfies Thread[];

describe(CommentAssistFilter.name, () => {
  const assertor = new CommentAssertor(baseThreads);

  const runFilter = (
    enableCommentAssistFilter: boolean,
    isChannelVideo: boolean,
  ) => {
    const commentAssistFilter = new CommentAssistFilter(
      {
        ...defaultSettings,
        enableCommentAssistFilter,
      },
      isChannelVideo,
    );

    commentAssistFilter.apply(assertor.getThreads());

    return commentAssistFilter;
  };

  // -------------------------------------------------------------------------------------------

  it.each([
    [false, false, []],
    [false, true, []],
    [true, false, ["3", "4"]],
    [true, true, []],
  ])(
    `${createSettingsName("enableCommentAssistFilter")}=%s, isChannelVideo=%s の場合、[%s]がフィルタリングされる`,
    (enableCommentAssistFilter, isChannelVideo, filteredIds) => {
      assertor.assert(
        filteredIds,
        runFilter(enableCommentAssistFilter, isChannelVideo),
      );
    },
  );
});
