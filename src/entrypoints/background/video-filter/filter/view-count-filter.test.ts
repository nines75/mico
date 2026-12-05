import { beforeEach, describe, it } from "vitest";
import { defaultSettings } from "@/utils/config";
import { createSettingsName, mockData, VideoAssertor } from "@/utils/test";
import type { ApplyParams } from "../filter";
import type { Video } from "@/types/api/video.types";
import { ViewCountFilter } from "./view-count-filter";

const baseData = mockData([
  {
    id: "sm1",
    count: {
      view: 0,
    },
  },
  {
    id: "sm2",
    count: {
      view: 1000,
    },
  },
  {
    id: "sm3",
    count: {
      view: 5000,
    },
  },
]);

describe(ViewCountFilter.name, () => {
  let data: ApplyParams<Video>["data"];
  let assertor: VideoAssertor;

  beforeEach(() => {
    data = structuredClone(baseData);
    assertor = new VideoAssertor(data, baseData);
  });

  const runFilter = (
    isEnabled: boolean,
    enableViewCountFilter: boolean,
    viewCountFilterThreshold = 1000,
  ) => {
    const viewCountFilter = new ViewCountFilter(
      {
        ...defaultSettings,
        enableViewCountFilter,
        viewCountFilterThreshold,
      },
      isEnabled,
    );
    viewCountFilter.apply({ data, pickVideo: (item) => item });

    return viewCountFilter;
  };

  it.each([
    [false, false, []],
    [false, true, []],
    [true, false, []],
    [true, true, ["sm1", "sm2"]],
  ])(
    "isEnabled=%s, enableViewCountFilter=%s の場合、[%s]がフィルタリングされる",
    (isEnabled, enableViewCountFilter, expected) => {
      assertor.assert(expected, runFilter(isEnabled, enableViewCountFilter));
    },
  );

  describe(createSettingsName("viewCountFilterThreshold"), () => {
    it.each([
      { threshold: 0, ids: ["sm1"] },
      { threshold: 999, ids: ["sm1"] },
      { threshold: 1000, ids: ["sm1", "sm2"] },
      { threshold: 1001, ids: ["sm1", "sm2"] },
      { threshold: 10_000, ids: ["sm1", "sm2", "sm3"] },
    ])(
      "閾値が $threshold の場合、再生回数が $threshold 以下の動画をフィルタリングする",
      ({ threshold, ids }) => {
        assertor.assert(ids, runFilter(true, true, threshold));
      },
    );
  });
});
