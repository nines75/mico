import { beforeEach, describe, it } from "vitest";
import { defaultSettings } from "@/utils/config";
import { mockData, VideoAssertor } from "@/utils/test";
import type { ApplyParams } from "../filter";
import type { Video } from "@/types/api/video.types";
import { ShortsFilter } from "./shorts-filter";

const baseData = mockData([
  {
    id: "sm1",
    contentType: "long",
  },
  {
    id: "sm2",
    contentType: "short",
  },
]);

describe(ShortsFilter.name, () => {
  let data: ApplyParams<Video>["data"];
  let assertor: VideoAssertor;

  beforeEach(() => {
    data = structuredClone(baseData);
    assertor = new VideoAssertor(data, baseData);
  });

  const runFilter = (isEnabled: boolean, enableShortsFilter: boolean) => {
    const shortsFilter = new ShortsFilter(
      {
        ...defaultSettings,
        enableShortsFilter,
      },
      isEnabled,
    );
    shortsFilter.apply({ data, pickVideo: (item) => item });

    return shortsFilter;
  };

  it.each([
    [false, false, []],
    [false, true, []],
    [true, false, []],
    [true, true, ["sm2"]],
  ])(
    "isEnabled=%s, enableShortsFilter=%s の場合、[%s]がフィルタリングされる",
    (isEnabled, enableShortsFilter, expected) => {
      assertor.assert(expected, runFilter(isEnabled, enableShortsFilter));
    },
  );
});
