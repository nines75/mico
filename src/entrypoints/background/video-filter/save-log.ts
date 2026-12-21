import type { FilteringResult } from "./filter-video";
import { sum } from "@/utils/util";
import { mergeVideo, setLog } from "@/utils/db";
import { setBadgeState } from "@/utils/browser";
import type { Log } from "@/types/storage/log.types";

export async function saveLog(
  result: FilteringResult,
  logId: string,
  tabId: number,
  shouldSetBadge = true,
) {
  const video = createLog(result);

  await Promise.all([
    setLog(
      // レコメンドは複数回ログを保存するためマージが必要
      async () => ({ video: await mergeVideo(video, logId) }),
      logId,
      tabId,
    ),
    ...(shouldSetBadge
      ? [setBadgeState(video.count.blocked, tabId, "video")]
      : []),
  ]);
}

function createLog(result: FilteringResult): NonNullable<Log["video"]> {
  const filters = result.filters;
  const filteredVideos = Object.values(filters).flatMap((filter) =>
    filter.getFilteredVideos(),
  );

  return {
    filteredVideos,
    allVideos: result.allVideos,
    count: {
      blocked: sum(
        Object.values(filters).map(
          (filter) => filter.getFilteredVideos().length,
        ),
      ),
      loaded: result.allVideos.length,
    },
  };
}
