import type { Settings } from "@/types/storage/settings.types";
import { createSettingsName, mockData, VideoAssertor } from "@/utils/test";
import { beforeEach, describe, expect, it } from "vitest";
import { defaultSettings } from "@/utils/config";
import { filterVideo } from "./filter-video";
import type { ApplyParams } from "./filter";
import type { Video } from "@/types/api/video.types";

const baseData = mockData([
  {
    id: "sm1",
  },
  {
    id: "sm2",
  },
]);

describe(filterVideo.name, () => {
  let data: ApplyParams<Video>["data"];
  let assertor: VideoAssertor;

  beforeEach(() => {
    data = structuredClone(baseData);
    assertor = new VideoAssertor(data, baseData);
  });

  const runFilter = (
    settings?: Partial<Settings>,
    type?: Parameters<typeof filterVideo>[3],
  ) => {
    return filterVideo(
      data,
      (item) => item,
      {
        ...defaultSettings,
        manualFilter: `
@video-id
sm1
`,
        ...settings,
      },
      type,
    );
  };

  it("フィルタリングが行われる", () => {
    runFilter();

    assertor.assert(["sm1"]);
  });

  describe(createSettingsName("enableVideoFilter"), () => {
    it("falseの場合、フィルタリングが行われない", () => {
      runFilter({ enableVideoFilter: false });

      assertor.assert([]);
    });

    it("trueの場合、フィルタリングが行われる", () => {
      runFilter({ enableVideoFilter: true });

      assertor.assert(["sm1"]);
    });
  });

  describe(createSettingsName("hideCommentPreview"), () => {
    beforeEach(() => {
      for (const item of data.items) item.latestCommentSummary = "foo";
    });

    it("falseの場合、コメントプレビューが表示される", () => {
      runFilter({ hideCommentPreview: false, manualFilter: "" });

      assertor.assert([]);
      expect(
        data.items.every((item) => item.latestCommentSummary === "foo"),
      ).toBe(true);
    });

    it("trueの場合、コメントプレビューが表示されない", () => {
      runFilter({ hideCommentPreview: true, manualFilter: "" });

      assertor.assert([]);
      expect(data.items.every((item) => item.latestCommentSummary === "")).toBe(
        true,
      );
    });
  });

  describe("type=recommend", () => {
    it("一部のショート動画がフィルターにマッチした場合、isMuted=trueになる", () => {
      for (const item of data.items) item.contentType = "short";

      runFilter({}, "recommend");

      assertor.assert([]); // フィルタリングされていないことを確認
      expect(data.items.find((item) => item.id === "sm1")?.isMuted).toBe(true);
      expect(data.items.find((item) => item.id === "sm2")?.isMuted).toBe(false);
    });

    it("全てのショート動画がフィルターにマッチした場合、フィルタリングされる", () => {
      for (const item of data.items) item.contentType = "short";

      runFilter(
        {
          manualFilter: `
@video-id
sm1
sm2
`,
        },
        "recommend",
      );

      assertor.assert(["sm1", "sm2"]);
    });

    it("レコメンドAPI用のフィルタリングが行われる", () => {
      if (data.items[0] !== undefined) {
        data.items[0].contentType = "short";
      }

      runFilter(
        {
          manualFilter: "",
          enableShortsFilter: true, // sm1
          enableViewCountFilter: true, // sm2
        },
        "recommend",
      );

      assertor.assert(["sm1", "sm2"]);
    });
  });

  describe("type=seriesNext", () => {
    it("レコメンドAPI用のフィルタリングが行われる", () => {
      if (data.items[0] !== undefined) {
        data.items[0].contentType = "short";
      }

      runFilter(
        {
          manualFilter: "",
          enableShortsFilter: true, // sm1
          enableViewCountFilter: true, // sm2
        },
        "seriesNext",
      );

      assertor.assert(["sm1", "sm2"]);
    });
  });
});
