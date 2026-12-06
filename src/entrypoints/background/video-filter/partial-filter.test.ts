import { beforeEach, describe, it } from "vitest";
import { defaultSettings } from "@/utils/config";
import { mockData, VideoAssertor } from "@/utils/test";
import type { Video } from "@/types/api/video.types";
import type { ApplyParams } from "./filter";
import type { Settings } from "@/types/storage/settings.types";
import { PartialFilter } from "./partial-filter";

class TestFilter extends PartialFilter {
  constructor(settings: Settings) {
    super(settings, "videoTitle", "title");
  }

  protected override pickTarget(video: Video): string {
    return video.title;
  }
}

const baseData = mockData([
  {
    id: "sm1",
    title: "title",
  },
]);

describe(PartialFilter.name, () => {
  let data: ApplyParams<Video>["data"];
  let assertor: VideoAssertor;

  beforeEach(() => {
    data = structuredClone(baseData);
    assertor = new VideoAssertor(data, baseData);
  });

  const runFilter = (options: { filter: string }) => {
    const testFilter = new TestFilter({
      ...defaultSettings,
      manualFilter: `@video-title\n${options.filter}`,
    });
    testFilter.apply({ data, pickVideo: (item) => item });

    return testFilter;
  };

  // -------------------------------------------------------------------------------------------

  describe("文字列ルール", () => {
    it.each([
      {
        name: "ターゲットがパターンと完全に一致する場合、その動画をフィルタリングする",
        filter: "title", // 完全一致
        filteredIds: ["sm1"],
      },
      {
        name: "ターゲットにパターンが部分的に含まれる場合、その動画をフィルタリングする",
        filter: "titl", // 部分一致
        filteredIds: ["sm1"],
      },
      {
        name: "ターゲットにパターンが部分的に含まれない場合、その動画をフィルタリングしない",
        filter: "foo",
        filteredIds: [],
      },
      {
        name: "ターゲットに大小文字を変えたパターンが含まれる場合、その動画をフィルタリングしない",
        filter: "TITLE",
        filteredIds: [],
      },
    ])("$name", ({ filter, filteredIds }) => {
      assertor.assert(filteredIds, runFilter({ filter }));
    });
  });

  describe("正規表現ルール", () => {
    it.each([
      {
        name: "ターゲットが正規表現とマッチする場合、その動画をフィルタリングする",
        filter: "/title/",
        filteredIds: ["sm1"],
      },
      {
        name: "ターゲットが正規表現とマッチしない場合、その動画をフィルタリングしない",
        filter: "/foo/",
        filteredIds: [],
      },
    ])("$name", ({ filter, filteredIds }) => {
      assertor.assert(filteredIds, runFilter({ filter }));
    });
  });
});
