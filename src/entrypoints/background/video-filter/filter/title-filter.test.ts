import { describe, it } from "vitest";
import { defaultSettings } from "@/utils/config";
import { mockData, VideoAssertor } from "@/utils/test";
import { TitleFilter } from "./title-filter";

const baseData = mockData([
  {
    id: "sm1",
    title: "title",
  },
]);

describe(TitleFilter.name, () => {
  const assertor = new VideoAssertor(baseData);

  const runFilter = (filter: string) => {
    const titleFilter = new TitleFilter({
      ...defaultSettings,
      manualFilter: `@video-title\n${filter}`,
    });
    titleFilter.apply({ data: assertor.getData(), pickVideo: (item) => item });

    return titleFilter;
  };

  // -------------------------------------------------------------------------------------------

  it("ルールが動画タイトルに対して適用されている", () => {
    assertor.assert(["sm1"], runFilter("title"));
  });
});
