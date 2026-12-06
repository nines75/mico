import { describe, it } from "vitest";
import { defaultSettings } from "@/utils/config";
import { createSettingsName, mockData, VideoAssertor } from "@/utils/test";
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
  const assertor = new VideoAssertor(baseData);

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
    viewCountFilter.apply({
      data: assertor.getData(),
      pickVideo: (item) => item,
    });

    return viewCountFilter;
  };

  // -------------------------------------------------------------------------------------------

  it.each([
    [false, false, []],
    [false, true, []],
    [true, false, []],
    [true, true, ["sm1", "sm2"]],
  ])(
    "isEnabled=%s, enableViewCountFilter=%s の場合、[%s]がフィルタリングされる",
    (isEnabled, enableViewCountFilter, filteredIds) => {
      assertor.assert(filteredIds, runFilter(isEnabled, enableViewCountFilter));
    },
  );

  describe(createSettingsName("viewCountFilterThreshold"), () => {
    it.each([
      { threshold: 0, filteredIds: ["sm1"] },
      { threshold: 999, filteredIds: ["sm1"] },
      { threshold: 1000, filteredIds: ["sm1", "sm2"] },
      { threshold: 1001, filteredIds: ["sm1", "sm2"] },
      { threshold: 10_000, filteredIds: ["sm1", "sm2", "sm3"] },
    ])(
      "閾値が $threshold の場合、再生回数が $threshold 以下の動画をフィルタリングする",
      ({ threshold, filteredIds }) => {
        assertor.assert(filteredIds, runFilter(true, true, threshold));
      },
    );
  });
});
