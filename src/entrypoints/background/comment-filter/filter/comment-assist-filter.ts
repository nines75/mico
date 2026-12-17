// -------------------------------------------------------------------------------------------
// 実装方針: https://github.com/nines75/mico/issues/41
// -------------------------------------------------------------------------------------------

import type { Thread } from "@/types/api/comment-api.types";
import { Filter } from "../filter";
import type { Settings } from "@/types/storage/settings.types";

// コメントアシスト機能のリリース日は2025/02/26
// https://blog.nicovideo.jp/niconews/243601.html
const RELEASE_DATE = new Date("2025-02-26T00:00:00+09:00");

export class CommentAssistFilter extends Filter {
  private isChannelVideo: boolean;

  constructor(settings: Settings, isChannelVideo: boolean) {
    super(settings);

    this.isChannelVideo = isChannelVideo;
  }

  override apply(threads: Thread[]): void {
    // チャンネル動画のコメントはフィルタリングの対象外にする
    // https://github.com/nines75/mico/issues/85
    if (!this.settings.enableCommentAssistFilter || this.isChannelVideo) return;

    this.traverseThreads(threads, (comment, thread) => {
      if (thread.fork !== "main") return true;

      const { commands, postedAt } = comment;

      const date = new Date(postedAt);
      if (Number.isNaN(date.getTime())) return true; // 有効なDateであるか確認

      if (commands.length === 0 && date >= RELEASE_DATE) {
        this.filteredComments.push({ comment, target: "comment-assist" });

        return false;
      }

      return true;
    });
  }
}
