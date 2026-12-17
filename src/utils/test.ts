import type { Filter as CommentFilter } from "@/entrypoints/background/comment-filter/filter";
import type { parseFilter } from "@/entrypoints/background/parse-filter";
import type { ManualRule } from "@/entrypoints/background/rule";
import { createDefaultRule } from "@/entrypoints/background/rule";
import type { Thread } from "@/types/api/comment-api.types";
import type { NvComment } from "@/types/api/comment.types";
import type { Tab } from "@/types/storage/tab.types";
import type { PartialDeep } from "type-fest";
import { beforeEach, expect } from "vitest";
import { merge } from "./util";
import type { Settings } from "@/types/storage/settings.types";
import type { Video } from "@/types/api/video.types";
import type {
  ApplyParams,
  Filter as VideoFilter,
} from "@/entrypoints/background/video-filter/filter";

export const expectString = expect.any(String) as string;

export function mockThread(
  ...threads: [Thread["fork"], Partial<NvComment>[]][]
): Thread[] {
  return threads.map(([fork, comments]) => ({
    fork,
    commentCount: comments.length,
    comments: comments.map((comment) => ({
      id: "1",
      no: 1,
      vposMs: 0,
      body: "foo",
      commands: [],
      isMyPost: false,
      isPremium: false,
      nicoruCount: 0,
      nicoruId: null,
      postedAt: "2025-05-07T15:00:00+09:00",
      score: 0,
      userId: "user-id",
      ...comment,
    })),
  }));
}

export function mockData(
  videos: PartialDeep<Video>[],
): ApplyParams<Video>["data"] {
  const defaultVideo: Video = {
    id: "sm1",
    title: "title",
    latestCommentSummary: "foo",
    isPaymentRequired: false,
    isMuted: false,
    count: {
      view: 0,
      comment: 0,
      mylist: 0,
      like: 0,
    },
    owner: {
      id: "owner-id",
      name: "owner-name",
    },
    contentType: "long",
  };

  return {
    items: videos.map((video) => merge(defaultVideo, video)),
  };
}

export const testTab = {
  watchLazyDone: false,
  isChannelVideo: false,
  duration: 1,
  videoId: "1",
  seriesId: "1",
  title: "foo",
  ownerId: "1",
  ownerName: "foo",
  tags: [],
} as const satisfies Tab;

export class CommentAssertor {
  private threads: Thread[] = [];
  private baseThreads: Thread[];

  constructor(baseThreads: Thread[]) {
    this.baseThreads = baseThreads;

    beforeEach(() => {
      this.threads = structuredClone(baseThreads);
    });
  }

  getThreads() {
    return this.threads;
  }

  assert(filteredIds: string[], filter?: CommentFilter) {
    // -------------------------------------------------------------------------------------------
    // フィルタリング結果の検証
    // -------------------------------------------------------------------------------------------

    // 実際のコメントIDを抽出
    const actualIds = this.threads.flatMap((thread) =>
      thread.comments.map(({ id }) => id),
    );

    // 全てのコメントIDからフィルタリングされた想定のIDを除外
    const expectedIds: string[] = [];
    for (const thread of this.baseThreads) {
      for (const { id } of thread.comments) {
        if (!filteredIds.includes(id)) {
          expectedIds.push(id);
        }
      }
    }

    expect(actualIds.toSorted()).toEqual(expectedIds.toSorted());

    // -------------------------------------------------------------------------------------------
    // ログの検証
    // -------------------------------------------------------------------------------------------

    if (filter !== undefined) {
      expect(
        filter.getFilteredComments().map(({ comment }) => comment.id),
      ).toEqual(filteredIds);
    }
  }
}

export class VideoAssertor {
  // ApplyParams.pickVideo()はstructuredClone()でクローンできないため個別で設定する
  // 参照を維持するためVideo[]ではなくApplyParams<Video>["data"]を使う
  private data: ApplyParams<Video>["data"] = { items: [] };
  private baseData: ApplyParams<Video>["data"];

  constructor(baseData: ApplyParams<Video>["data"]) {
    this.baseData = baseData;

    beforeEach(() => {
      this.data = structuredClone(baseData);
    });
  }

  getData() {
    return this.data;
  }

  createApplyParams() {
    return { data: this.data, pickVideo: (item: Video) => item };
  }

  assert(filteredIds: string[], filter?: VideoFilter) {
    // -------------------------------------------------------------------------------------------
    // フィルタリング結果の検証
    // -------------------------------------------------------------------------------------------

    // 実際の動画IDを抽出
    const actualIds = this.data.items.map((video) => video.id);

    // 全ての動画IDからフィルタリングされた想定のIDを除外
    const expectedIds: string[] = [];
    for (const { id } of this.baseData.items) {
      if (!filteredIds.includes(id)) {
        expectedIds.push(id);
      }
    }

    expect(actualIds.toSorted()).toEqual(expectedIds.toSorted());

    // -------------------------------------------------------------------------------------------
    // ログの検証
    // -------------------------------------------------------------------------------------------

    if (filter !== undefined) {
      expect(filter.getFilteredVideos().map(({ video }) => video.id)).toEqual(
        filteredIds,
      );
    }
  }
}

export function mockRules(
  ...rules: PartialDeep<ManualRule>[]
): ReturnType<typeof parseFilter> {
  return {
    rules: rules.map((rule): ManualRule => {
      return merge(
        {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          index: expect.any(Number),
          pattern: "rule",
          ...createDefaultRule(),
        },
        rule,
      );
    }),
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    warnings: expect.any(Array),
    errors: [],
  };
}

export function createSettingsName(key: keyof Settings) {
  return `Settings.${key}`;
}
