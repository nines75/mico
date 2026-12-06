import { describe, it } from "vitest";
import { defaultSettings } from "@/utils/config";
import { mockData, VideoAssertor } from "@/utils/test";
import { OwnerIdFilter } from "./owner-id-filter";

const baseData = mockData([
  {
    id: "sm1",
    owner: {
      id: "owner-id",
    },
  },
]);

describe(OwnerIdFilter.name, () => {
  const assertor = new VideoAssertor(baseData);

  const runFilter = (filter: string) => {
    const ownerIdFilter = new OwnerIdFilter({
      ...defaultSettings,
      manualFilter: `@video-owner-id\n${filter}`,
    });
    ownerIdFilter.apply({
      data: assertor.getData(),
      pickVideo: (item) => item,
    });

    return ownerIdFilter;
  };

  // -------------------------------------------------------------------------------------------

  it("ルールが投稿者のIDに対して適用されている", () => {
    assertor.assert(["sm1"], runFilter("owner-id"));
  });
});
