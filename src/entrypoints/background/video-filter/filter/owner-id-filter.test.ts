import { beforeEach, describe, it } from "vitest";
import { defaultSettings } from "@/utils/config";
import { mockData, VideoAssertor } from "@/utils/test";
import type { ApplyParams } from "../filter";
import type { Video } from "@/types/api/video.types";
import { OwnerIdFilter } from "./owner-id-filter";

const baseData = mockData([{}]);

describe(OwnerIdFilter.name, () => {
  let data: ApplyParams<Video>["data"];
  let assertor: VideoAssertor;

  beforeEach(() => {
    data = structuredClone(baseData);
    assertor = new VideoAssertor(data, baseData);
  });

  const runFilter = (options: { filter: string }) => {
    const ownerIdFilter = new OwnerIdFilter({
      ...defaultSettings,
      manualFilter: `@video-owner-id\n${options.filter}`,
    });
    ownerIdFilter.apply({ data, pickVideo: (item) => item });

    return ownerIdFilter;
  };

  it("オーナーIDに対してルールが適用されている", () => {
    assertor.assert(["sm1"], runFilter({ filter: "owner-id" }));
  });
});
