import { describe, it } from "vitest";
import { defaultSettings } from "@/utils/config";
import { mockData, VideoAssertor } from "@/utils/test";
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
  const assertor = new VideoAssertor(baseData);

  const runFilter = (isEnabled: boolean, enableShortsFilter: boolean) => {
    const shortsFilter = new ShortsFilter(
      {
        ...defaultSettings,
        enableShortsFilter,
      },
      isEnabled,
    );
    shortsFilter.apply({ data: assertor.getData(), pickVideo: (item) => item });

    return shortsFilter;
  };

  // -------------------------------------------------------------------------------------------

  it.each([
    [false, false, []],
    [false, true, []],
    [true, false, []],
    [true, true, ["sm2"]],
  ])(
    "isEnabled=%s, enableShortsFilter=%s の場合、[%s]がフィルタリングされる",
    (isEnabled, enableShortsFilter, filteredIds) => {
      assertor.assert(filteredIds, runFilter(isEnabled, enableShortsFilter));
    },
  );
});
