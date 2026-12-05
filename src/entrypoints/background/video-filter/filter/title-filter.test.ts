import { beforeEach, describe, it } from "vitest";
import { defaultSettings } from "@/utils/config";
import { mockData, VideoAssertor } from "@/utils/test";
import type { ApplyParams } from "../filter";
import type { Video } from "@/types/api/video.types";
import { TitleFilter } from "./title-filter";

const baseData = mockData([
  {
    id: "sm1",
    title: "title",
  },
]);

describe(TitleFilter.name, () => {
  let data: ApplyParams<Video>["data"];
  let assertor: VideoAssertor;

  beforeEach(() => {
    data = structuredClone(baseData);
    assertor = new VideoAssertor(data, baseData);
  });

  const runFilter = (options: { filter: string }) => {
    const titleFilter = new TitleFilter({
      ...defaultSettings,
      manualFilter: `@video-title\n${options.filter}`,
    });
    titleFilter.apply({ data, pickVideo: (item) => item });

    return titleFilter;
  };

  it("ルールが動画タイトルに対して適用されている", () => {
    assertor.assert(["sm1"], runFilter({ filter: "title" }));
  });
});
