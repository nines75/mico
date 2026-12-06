import { beforeEach, describe, it } from "vitest";
import { defaultSettings } from "@/utils/config";
import { mockData, VideoAssertor } from "@/utils/test";
import type { ApplyParams } from "../filter";
import type { Video } from "@/types/api/video.types";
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
  let data: ApplyParams<Video>["data"];
  let assertor: VideoAssertor;

  beforeEach(() => {
    data = structuredClone(baseData);
    assertor = new VideoAssertor(data, baseData);
  });

  const runFilter = (options: { filter: string }) => {
    const ownerNameFilter = new OwnerNameFilter({
      ...defaultSettings,
      manualFilter: `@video-owner-name\n${options.filter}`,
    });
    ownerNameFilter.apply({ data, pickVideo: (item) => item });

    return ownerNameFilter;
  };

  it("ルールが投稿者の名前に対して適用されている", () => {
    assertor.assert(["sm1"], runFilter({ filter: "owner-name" }));
  });
});
