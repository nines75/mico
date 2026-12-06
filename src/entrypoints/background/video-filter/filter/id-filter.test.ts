import { describe, it } from "vitest";
import { defaultSettings } from "@/utils/config";
import { mockData, VideoAssertor } from "@/utils/test";
import { IdFilter } from "./id-filter";

const baseData = mockData([
  {
    id: "sm1",
  },
]);

describe(IdFilter.name, () => {
  const assertor = new VideoAssertor(baseData);

  const runFilter = (filter: string) => {
    const idFilter = new IdFilter({
      ...defaultSettings,
      manualFilter: `@video-id\n${filter}`,
    });
    idFilter.apply({ data: assertor.getData(), pickVideo: (item) => item });

    return idFilter;
  };

  // -------------------------------------------------------------------------------------------

  it("ルールが動画IDに対して適用されている", () => {
    assertor.assert(["sm1"], runFilter("sm1"));
  });
});
