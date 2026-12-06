import type { Thread } from "@/types/api/comment-api.types";
import { CommentAssertor, createSettingsName, mockThread } from "@/utils/test";
import { describe, it } from "vitest";
import { ScoreFilter } from "./score-filter";
import { defaultSettings } from "@/utils/config";

const baseThreads = [
  mockThread("main", [
    {
      id: "1",
      score: 0,
    },
    {
      id: "2",
      score: -1000,
    },
    {
      id: "3",
      score: -2400,
    },
  ]),
] satisfies Thread[];

describe(ScoreFilter.name, () => {
  const assertor = new CommentAssertor(baseThreads);

  const runFilter = (threshold: number, enableScoreFilter = true) => {
    const scoreFilter = new ScoreFilter({
      ...defaultSettings,
      enableScoreFilter,
      scoreFilterThreshold: threshold,
    });

    scoreFilter.apply(assertor.getThreads());

    return scoreFilter;
  };

  // -------------------------------------------------------------------------------------------

  describe(createSettingsName("enableScoreFilter"), () => {
    it("falseの場合、スコアによるフィルタリングを行わない", () => {
      assertor.assert([], runFilter(0, false));
    });

    it("trueの場合、スコアによるフィルタリングを行う", () => {
      assertor.assert(["1", "2", "3"], runFilter(0));
    });
  });

  describe(createSettingsName("scoreFilterThreshold"), () => {
    it.each([
      { threshold: 0, filteredIds: ["1", "2", "3"] },
      { threshold: -999, filteredIds: ["2", "3"] },
      { threshold: -1000, filteredIds: ["2", "3"] },
      { threshold: -1001, filteredIds: ["3"] },
      { threshold: -10_000, filteredIds: [] },
    ])(
      "閾値が $threshold の場合、スコアが $threshold 以下のコメントをフィルタリングする",
      ({ threshold, filteredIds }) => {
        assertor.assert(filteredIds, runFilter(threshold));
      },
    );
  });
});
