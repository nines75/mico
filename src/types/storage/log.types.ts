import type { OmitIndexSignature } from "type-fest";
import type { NvComment } from "../api/comment.types";
import type { Video } from "../api/video.types";
import type { Tab } from "./tab.types";

export type LogId = `${string}-${string}-${string}-${string}-${string}`;
export type LogTab = "commentFilter" | "videoFilter";

export type PartialComment = Pick<
  OmitIndexSignature<NvComment>,
  "body" | "userId" | "score" | "nicoruCount"
>;

// 動画フィルターはレコメンドのためにカウント情報をマージ(合算)する必要があるが、
// コメントフィルターはコメントAPIがコメント投稿時に再度呼び出されるためマージではなく上書きが必要など、
// フィルターによって状況が異なるためカウント情報は分けて管理する
export interface Log {
  comment?: {
    strictRuleIds: string[];
    filteredComments: FilteredComment[];
    allComments: PartialComment[];
    count: {
      blocked: number;
      loaded: number;
      enabled: number;
      disabled: number;
      removed: number;
    };
  };
  video?: {
    filteredVideos: FilteredVideo[];
    allVideos: Video[];
    count: {
      blocked: number;
      loaded: number;
    };
  };
  tab?: Tab;
}

export interface FilteredComment {
  ruleId?: string;
  pattern?: string | RegExp;
  comment: NvComment;
  target:
    | "user-id"
    | "easy-comment"
    | "comment-assist"
    | "score"
    | "vpos"
    | "commands"
    | "body";
}

export interface FilteredVideo {
  ruleId?: string;
  pattern?: string | RegExp;
  video: Video;
  target:
    | "id"
    | "owner-id"
    | "paid"
    | "shorts"
    | "view-count"
    | "owner-name"
    | "title";
}
