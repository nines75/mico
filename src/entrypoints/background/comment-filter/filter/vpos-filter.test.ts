import type { Thread } from "@/types/api/comment-api.types";
import { CommentAssertor, createSettingsName, mockThread } from "@/utils/test";
import { describe, it } from "vitest";
import { defaultSettings } from "@/utils/config";
import { VposFilter } from "./vpos-filter";

const baseThreads = [
  mockThread("main", [
    {
      id: "1",
      vposMs: 9000, // 9秒
    },
    {
      id: "2",
      vposMs: 9999, // 9.999秒
    },
    {
      id: "3",
      vposMs: 10_000, // 10秒
    },
    {
      id: "4",
      vposMs: 11_000, // 11秒
    },
  ]),
] satisfies Thread[];

describe(VposFilter.name, () => {
  const assertor = new CommentAssertor(baseThreads);

  const runFilter = (enableVposFilter: boolean) => {
    const vposFilter = new VposFilter(
      { ...defaultSettings, enableVposFilter },
      9,
    );

    vposFilter.apply(assertor.getThreads());

    return vposFilter;
  };

  // -------------------------------------------------------------------------------------------

  describe(createSettingsName("enableVposFilter"), () => {
    it("falseの場合、動画の長さを超える位置に投稿されたコメントをフィルタリングしない", () => {
      assertor.assert([], runFilter(false));
    });

    it("trueの場合、動画の長さを超える位置に投稿されたコメントをフィルタリングする", () => {
      assertor.assert(["3", "4"], runFilter(true));
    });
  });
});
