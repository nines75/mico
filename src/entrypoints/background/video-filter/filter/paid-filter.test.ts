import { beforeEach, describe, it } from "vitest";
import { defaultSettings } from "@/utils/config";
import { createSettingsName, mockData, VideoAssertor } from "@/utils/test";
import type { ApplyParams } from "../filter";
import type { Video } from "@/types/api/video.types";
import { PaidFilter } from "./paid-filter";

const baseData = mockData([
  {
    id: "sm1",
    isPaymentRequired: false,
  },
  {
    id: "sm2",
    isPaymentRequired: true,
  },
]);

describe(PaidFilter.name, () => {
  let data: ApplyParams<Video>["data"];
  let assertor: VideoAssertor;

  beforeEach(() => {
    data = structuredClone(baseData);
    assertor = new VideoAssertor(data, baseData);
  });

  const runFilter = (enablePaidFilter: boolean) => {
    const paidFilter = new PaidFilter({
      ...defaultSettings,
      enablePaidFilter,
    });
    paidFilter.apply({ data, pickVideo: (item) => item });

    return paidFilter;
  };

  describe(createSettingsName("enablePaidFilter"), () => {
    it("falseの場合、有料動画をフィルタリングしない", () => {
      assertor.assert([], runFilter(false));
    });

    it("trueの場合、有料動画をフィルタリングする", () => {
      assertor.assert(["sm2"], runFilter(true));
    });
  });
});
