import type { FilteringResult } from "./filter-comment";
import { sum } from "@/utils/util";
import { setLog } from "@/utils/db";
import type { ConditionalKeys } from "type-fest";
import type { RuleFilter } from "./rule-filter";
import { getRuleFilters } from "./rule-filter";
import { setBadgeState } from "@/utils/browser";
import type { Log } from "@/types/storage/log.types";

export async function saveLog(
  result: FilteringResult,
  logId: string,
  tabId: number,
) {
  const log = createLog(result);

  await Promise.all([
    setLog({ comment: log }, logId, tabId),
    setBadgeState(log.count.blocked, tabId, "comment"),
  ]);
}

function createLog(result: FilteringResult): NonNullable<Log["comment"]> {
  const filters = result.filters;
  const ruleFilters = getRuleFilters(filters);

  const calc = (key: ConditionalKeys<RuleFilter, () => number>) => {
    return sum(Object.values(ruleFilters).map((filter) => filter[key]()));
  };

  const strictRuleIds: string[] = [];
  for (const { ruleId } of result.strictData) {
    if (ruleId !== undefined) strictRuleIds.push(ruleId);
  }

  const filteredComments = Object.values(filters).flatMap((filter) =>
    filter.getFilteredComments(),
  );

  return {
    strictRuleIds,
    filteredComments,
    allComments: result.allComments,
    count: {
      blocked: sum(
        Object.values(filters).map(
          (filter) => filter.getFilteredComments().length,
        ),
      ),
      loaded: result.allComments.length,
      enabled: calc("getEnabledCount"),
      disabled: calc("getDisabledCount"),
      removed: filters.commandsFilter.getRemovedCount(),
    },
  };
}
