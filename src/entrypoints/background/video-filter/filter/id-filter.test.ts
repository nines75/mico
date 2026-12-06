import { beforeEach, describe, it } from "vitest";
import { defaultSettings } from "@/utils/config";
import { mockData, VideoAssertor } from "@/utils/test";
import { IdFilter } from "./id-filter";
import type { ApplyParams } from "../filter";
import type { Video } from "@/types/api/video.types";

const baseData = mockData([
  {
    id: "sm1",
  },
]);

describe(IdFilter.name, () => {
  let data: ApplyParams<Video>["data"];
  let assertor: VideoAssertor;

  beforeEach(() => {
    data = structuredClone(baseData);
    assertor = new VideoAssertor(data, baseData);
  });

  const runFilter = (options: { filter: string }) => {
    const idFilter = new IdFilter({
      ...defaultSettings,
      manualFilter: `@video-id\n${options.filter}`,
    });
    idFilter.apply({ data, pickVideo: (item) => item });

    return idFilter;
  };

  it("ルールが動画IDに対して適用されている", () => {
    assertor.assert(["sm1"], runFilter({ filter: "sm1" }));
  });
});
