import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getLog,
  deleteDb,
  setLog,
  getTab,
  setTab,
  cleanUpDb,
  clearDb,
  mergeVideo,
  mergeCount,
} from "./db";
import type { Video } from "@/types/api/video.types";

beforeEach(async () => {
  await deleteDb();
});

describe(getLog.name, () => {
  it("ログが保存されていない場合、undefinedを返す", async () => {
    expect(await getLog("1")).toBeUndefined();
  });

  it("ログが保存されている場合、そのまま返す", async () => {
    await setLog({ count: { blockedComment: 0 } }, "1", 1);

    expect(await getLog("1")).toEqual({ count: { blockedComment: 0 } });
  });
});

describe(getTab.name, () => {
  it("タブ情報が保存されていない場合、undefinedを返す", async () => {
    expect(await getTab(1)).toBeUndefined();
  });

  it("タブ情報が保存されている場合、そのまま返す", async () => {
    await setTab({ duration: 0 }, 1);

    expect(await getTab(1)).toEqual({ duration: 0 });
  });
});

describe(setLog.name, () => {
  it("ログを渡した場合、保存される", async () => {
    await setLog({ count: { blockedComment: 0 } }, "1", 1);

    expect(await getLog("1")).toEqual({ count: { blockedComment: 0 } });
  });

  it("既にログが保存されている状態でログを渡した場合、マージして保存される", async () => {
    await setLog({ count: { blockedComment: 0 } }, "1", 1);
    await setLog({ count: { blockedVideo: 0 } }, "1", 1);

    expect(await getLog("1")).toEqual({
      count: { blockedComment: 0, blockedVideo: 0 },
    });
  });

  it("ログを返す関数を渡した場合、その関数の戻り値が保存される", async () => {
    // eslint-disable-next-line @typescript-eslint/require-await
    await setLog(async () => ({ count: { blockedComment: 0 } }), "1", 1);

    expect(await getLog("1")).toEqual({ count: { blockedComment: 0 } });
  });
});

describe(setTab.name, () => {
  it("タブ情報を渡した場合、保存される", async () => {
    await setTab({ duration: 0 }, 1);

    expect(await getTab(1)).toEqual({ duration: 0 });
  });

  it("既にタブ情報が保存されている状態でタブ情報を渡した場合、マージして保存される", async () => {
    await setTab({ duration: 0 }, 1);
    await setTab({ playbackTime: 0 }, 1);

    expect(await getTab(1)).toEqual({ duration: 0, playbackTime: 0 });
  });
});

describe(cleanUpDb.name, () => {
  beforeEach(() => {
    vi.stubGlobal("browser", {
      tabs: {
        query: vi.fn().mockResolvedValue([{ id: 2 }]), // 現在開かれているタブのIDを2とする
      },
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("現在開かれていないタブのデータが保存されている場合、削除される", async () => {
    await setLog({ count: { blockedComment: 0 } }, "1", 1);
    await setTab({ duration: 0 }, 1);

    await cleanUpDb();

    expect(await getLog("1")).toBeUndefined();
    expect(await getTab(1)).toBeUndefined();
  });

  it("現在開かれているタブのデータが保存されている場合、削除されない", async () => {
    await setLog({ count: { blockedComment: 0 } }, "1", 2);
    await setTab({ duration: 0 }, 2);

    await cleanUpDb();

    expect(await getLog("1")).toEqual({ count: { blockedComment: 0 } });
    expect(await getTab(2)).toEqual({ duration: 0 });
  });
});

describe(clearDb.name, () => {
  it("全てのデータが削除される", async () => {
    await setLog({ count: { blockedComment: 0 } }, "1", 1);
    await setLog({ count: { blockedComment: 0 } }, "2", 2);
    await setTab({ duration: 0 }, 1);
    await setTab({ duration: 0 }, 2);

    await clearDb();

    expect(await getLog("1")).toBeUndefined();
    expect(await getLog("2")).toBeUndefined();
    expect(await getTab(1)).toBeUndefined();
    expect(await getTab(2)).toBeUndefined();
  });
});

describe(mergeVideo.name, () => {
  it("動画フィルターのログがマージされる", async () => {
    await setLog(
      {
        video: {
          filteredVideos: [{ target: "id", video: { id: "sm1" } as Video }],
          allVideos: [{ id: "sm1" } as Video],
        },
      },
      "1",
      1,
    );

    const log = await mergeVideo(
      {
        filteredVideos: [{ target: "id", video: { id: "sm2" } as Video }],
        allVideos: [{ id: "sm2" } as Video],
      },
      "1",
    );

    expect(log).toEqual({
      filteredVideos: [
        { target: "id", video: { id: "sm1" } },
        { target: "id", video: { id: "sm2" } },
      ],
      allVideos: [{ id: "sm1" }, { id: "sm2" }],
    });
  });
});

describe(mergeCount.name, () => {
  it("カウント情報がマージされる", async () => {
    await setLog({ count: { blockedComment: 1, blockedVideo: 2 } }, "1", 1);

    const count = await mergeCount({ blockedComment: 3, blockedVideo: 4 }, "1");

    expect(count).toEqual({ blockedComment: 4, blockedVideo: 6 });
  });
});
