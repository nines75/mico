import { getSettings, loadSettings } from "@/utils/storage";
import { describe, expect, it } from "vitest";
import {
  addAutoRule,
  addContextToVideoRule,
  cleanUpStorage,
  clearStorage,
  removeAutoRule,
  setSettings,
} from "./storage-write";
import type { AutoRule } from "@/entrypoints/background/rule";
import { expectString } from "./test";
import type { Settings } from "@/types/storage/settings.types";
import type { Video } from "@/types/api/video.types";

describe(setSettings.name, () => {
  it("設定を渡した場合、保存される", async () => {
    await setSettings({ enableCommentFilter: true });

    expect(await getSettings()).toEqual({
      enableCommentFilter: true,
      storeId: "",
    });
  });

  it("既に設定が保存されている状態で設定を渡した場合、マージして保存される", async () => {
    await setSettings({ enableCommentFilter: true });
    await setSettings({ enableVideoFilter: true });

    expect(await getSettings()).toEqual({
      enableCommentFilter: true,
      enableVideoFilter: true,
      storeId: "",
    });
  });

  it("設定を返す関数を渡した場合、その関数の戻り値が保存される", async () => {
    // eslint-disable-next-line @typescript-eslint/require-await
    await setSettings(async () => ({ enableCommentFilter: true }));

    expect(await getSettings()).toEqual({
      enableCommentFilter: true,
      storeId: "",
    });
  });
});

describe(clearStorage.name, () => {
  it("設定に空のオブジェクトが保存される", async () => {
    await setSettings({ enableCommentFilter: true });
    await clearStorage();

    expect(await getSettings()).toEqual({});
  });
});

describe(cleanUpStorage.name, () => {
  it("設定に存在しないキーがある場合、削除される", async () => {
    await setSettings({ foo: true } as Partial<Settings>);
    await cleanUpStorage();

    expect(await getSettings()).toEqual({ storeId: "" });
  });

  it("設定に存在しないキーがない場合、設定は変化しない", async () => {
    await setSettings({ enableCommentFilter: true });
    await cleanUpStorage();

    expect(await getSettings()).toEqual({
      enableCommentFilter: true,
      storeId: "",
    });
  });
});

describe(addAutoRule.name, () => {
  it("Autoルールを渡した場合、保存される", async () => {
    await addAutoRule([{ pattern: "rule", source: "commentMenu" }]);

    const settings = await loadSettings();
    expect(settings.autoFilter).toEqual([
      { id: expectString, pattern: "rule", source: "commentMenu" },
    ]);
  });
});

describe(removeAutoRule.name, () => {
  it("保存されているルールID渡した場合、そのルールが削除される", async () => {
    await setSettings({
      autoFilter: [{ id: "id", pattern: "rule", source: "commentMenu" }],
    });
    await removeAutoRule(["id"]);

    const settings = await loadSettings();
    expect(settings.autoFilter).toEqual([]);
  });

  it("保存されていないルールID渡した場合、設定は変化しない", async () => {
    const rules = [
      { id: "id", pattern: "rule", source: "commentMenu" as const },
    ];

    await setSettings({ autoFilter: rules });
    await removeAutoRule(["id2"]);

    const settings = await loadSettings();
    expect(settings.autoFilter).toEqual(rules);
  });
});

describe(addContextToVideoRule.name, () => {
  it.each([
    {
      name: "ターゲットが@video-idのAutoルールにマッチする動画がある場合、コンテキスト情報が補完される",
      settings: {
        autoFilter: [{ pattern: "sm0", target: { videoId: true } }],
      },
      videos: [{ id: "sm0", title: "foo" }],
      expected: [
        {
          pattern: "sm0",
          target: { videoId: true },
          source: "complement",
          context: "video-title: foo",
        },
      ],
    },
    {
      name: "ターゲットが@video-owner-idのAutoルールにマッチする動画がある場合、コンテキスト情報が補完される",
      settings: {
        autoFilter: [{ pattern: "0", target: { videoOwnerId: true } }],
      },
      videos: [{ owner: { id: "0", name: "foo" } }],
      expected: [
        {
          pattern: "0",
          target: { videoOwnerId: true },
          source: "complement",
          context: "owner-name: foo",
        },
      ],
    },
    {
      name: "コンテキスト情報が登録済みの場合、コンテキスト情報が補完されない",
      settings: {
        autoFilter: [
          {
            pattern: "0",
            target: { videoOwnerId: true },
            context: "owner-name: bar",
          },
        ],
      },
      videos: [{ owner: { id: "0", name: "foo" } }],
      expected: [
        {
          pattern: "0",
          target: { videoOwnerId: true },
          context: "owner-name: bar", // fooに更新されていないことを確認
        },
      ],
    },
    {
      name: "設定が無効になっている場合、コンテキスト情報が補完されない",
      settings: {
        complementContext: false,
        autoFilter: [{ pattern: "0", target: { videoOwnerId: true } }],
      },
      videos: [{ owner: { id: "0", name: "foo" } }],
      expected: [{ pattern: "0", target: { videoOwnerId: true } }],
    },
  ] satisfies {
    name: string;
    settings: Partial<Settings>;
    videos: Partial<Video>[];
    expected: Partial<AutoRule>[];
  }[])("$name", async ({ settings, videos, expected }) => {
    await setSettings(settings);
    await addContextToVideoRule(
      videos as Video[],
      { complementContext: true, ...settings } as Settings,
    );

    const newSettings = await loadSettings();
    expect(newSettings.autoFilter).toEqual(expected);
  });
});
