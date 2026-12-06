import { describe, it } from "vitest";
import { defaultSettings } from "@/utils/config";
import { mockData, VideoAssertor } from "@/utils/test";
import { OwnerNameFilter } from "./owner-name-filter";

const baseData = mockData([
  {
    id: "sm1",
    owner: {
      name: "owner-name",
    },
  },
]);

describe(OwnerNameFilter.name, () => {
  const assertor = new VideoAssertor(baseData);

  const runFilter = (filter: string) => {
    const ownerNameFilter = new OwnerNameFilter({
      ...defaultSettings,
      manualFilter: `@video-owner-name\n${filter}`,
    });
    ownerNameFilter.apply({
      data: assertor.getData(),
      pickVideo: (item) => item,
    });

    return ownerNameFilter;
  };

  // -------------------------------------------------------------------------------------------

  it("ルールが投稿者の名前に対して適用されている", () => {
    assertor.assert(["sm1"], runFilter("owner-name"));
  });
});
