import { describe, it } from "vitest";
import { defaultSettings } from "@/utils/config";
import { createSettingsName, mockData, VideoAssertor } from "@/utils/test";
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
  const assertor = new VideoAssertor(baseData);

  const runFilter = (enablePaidFilter: boolean) => {
    const paidFilter = new PaidFilter({
      ...defaultSettings,
      enablePaidFilter,
    });
    paidFilter.apply({ data: assertor.getData(), pickVideo: (item) => item });

    return paidFilter;
  };

  // -------------------------------------------------------------------------------------------

  describe(createSettingsName("enablePaidFilter"), () => {
    it("falseの場合、有料動画をフィルタリングしない", () => {
      assertor.assert([], runFilter(false));
    });

    it("trueの場合、有料動画をフィルタリングする", () => {
      assertor.assert(["sm2"], runFilter(true));
    });
  });
});
