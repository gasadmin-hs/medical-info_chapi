// メニュー構成の定義（URLは後から設定可能）
// children を持つ項目は「表示設定」内で2層（サブメニュー）になり、
// チェックがONの子項目はメインの右クリックメニュー直下にフラットに表示されます。
const MENU_CONFIG = [
  {
    id: "group-karte-summary",
    title: "カルテ要約",
    children: [
      { id: "app-karte-integrated", title: "カルテ要約(統合)", defaultChecked: true, url: "https://udify.app/chat/ckKMb4DphQFdCNYF" },
      { id: "app-karte-standard", title: "カルテ要約(標準)", defaultChecked: false, url: "https://udify.app/chat/w4dB9KbIrdCfsNEG" },
      { id: "app-karte-few", title: "カルテ要約(項目少)", defaultChecked: false, url: "https://udify.app/chat/3JGm9T2yJGx7X4nY" },
      { id: "app-karte-many", title: "カルテ要約(項目多)", defaultChecked: false, url: "https://udify.app/chat/DNjJEypOBhYjqeci" }
    ]
  },
  {
    id: "group-first-visit-summary",
    title: "初診時サマリ",
    children: [
      { id: "app-first-comprehensive", title: "初診時サマリ(統合)", defaultChecked: true, url: "https://udify.app/chat/FXo1ln7tpiDREfe7" },
      { id: "app-first-standard", title: "初診時サマリ(標準)", defaultChecked: false, url: "https://udify.app/chat/ZDgvo4uKPjvirv9Y" },
      { id: "app-first-few", title: "初診時サマリ(項目少)", defaultChecked: false, url: "https://udify.app/chat/m9EwZydFvs92zcld" },
      { id: "app-first-many", title: "初診時サマリ(項目多)", defaultChecked: false, url: "https://udify.app/chat/TAMMHVZQqIbUNdfs" },
      { id: "app-first-integrated", title: "初診時サマリ検査値拾い上げ(統合)", defaultChecked: true, url: "https://udify.app/chat/ikvdfNPpj6mDSAt1" },
      { id: "app-first-lab-simple", title: "初診時サマリ検査値拾い上げ(簡易)", defaultChecked: false, url: "https://udify.app/chat/ONTnkAqI55C3P6TU" },
      { id: "app-first-lab-detail", title: "初診時サマリ検査値拾い上げ(詳細)", defaultChecked: false, url: "https://udify.app/chat/IXovMC8csR2oNOEG" }
    ]
  },
  {
    id: "app-shinryo",
    title: "診療情報提供書",
    defaultChecked: true,
    url: "https://udify.app/chat/UYGq6Apx6jHMrxXB"
  },
  {
    id: "group-kango",
    title: "訪問看護指示書",
    children: [
      { id: "app-kango", title: "訪問看護指示書", defaultChecked: true, url: "https://udify.app/chat/DRDZQ7F1n2v6wA6F" },
      { id: "app-kango-diff", title: "訪問看護指示書差分更新", defaultChecked: false, url: "https://udify.app/chat/7ImtN3xZp6qPJFSf" }
    ]
  },
  {
    id: "app-tel-revisit",
    title: "電話再診カルテ",
    defaultChecked: true,
    url: "https://udify.app/chat/so3fyoet8KHVWKLM"
  },
  {
    id: "app-kaigo",
    title: "介護主治医意見書",
    defaultChecked: true,
    url: "https://udify.app/chat/TvCirCKCNooo8bhq"
  },
  {
    id: "app-shika",
    title: "歯科処置時医科的注意点返書",
    defaultChecked: true,
    url: "https://udify.app/chat/HRR55on8jNmUIiCm"
  },
  {
    id: "app-summary-lab-update",
    title: "サマリ更新(検査値推移追記)",
    defaultChecked: true,
    url: "https://udify.app/chat/r1wD4yI8Af6UzAjE"
  }
];

const TOGGLE_PREFIX = "toggle-";

// 全チェック対象アイテムをフラットな配列として取得するヘルパー
function getAllLeafItems() {
  const items = [];
  for (const entry of MENU_CONFIG) {
    if (entry.children) {
      items.push(...entry.children);
    } else {
      items.push(entry);
    }
  }
  return items;
}

// デフォルトの表示設定を取得（defaultChecked に従う）
function getDefaultVisibility() {
  const defaults = {};
  for (const item of getAllLeafItems()) {
    defaults[item.id] = Boolean(item.defaultChecked);
  }
  return defaults;
}

// 右クリックメニューを構築・再構築する関数
function rebuildContextMenus() {
  chrome.storage.local.get(["menuVisibility"], (result) => {
    const visibility = { ...getDefaultVisibility(), ...(result.menuVisibility || {}) };

    // ストレージに未保存の初期状態であれば保存しておく
    if (!result.menuVisibility) {
      chrome.storage.local.set({ menuVisibility: visibility });
    }

    chrome.contextMenus.removeAll(() => {
      // 親メニュー
      chrome.contextMenus.create({
        id: "medical-app-parent",
        title: "医療文書作成アプリ",
        contexts: ["selection"]
      });

      // 1. メインメニュー（チェックONのアプリ項目を表示）
      for (const item of getAllLeafItems()) {
        chrome.contextMenus.create({
          parentId: "medical-app-parent",
          id: item.id,
          title: item.title,
          visible: Boolean(visibility[item.id]),
          contexts: ["selection"]
        });
      }

      // 区切り線
      chrome.contextMenus.create({
        parentId: "medical-app-parent",
        id: "medical-app-separator",
        type: "separator",
        contexts: ["selection"]
      });

      // 2. 一番下に「表示設定」サブメニュー（2層構造対応）を追加
      chrome.contextMenus.create({
        parentId: "medical-app-parent",
        id: "medical-app-settings",
        title: "表示設定",
        contexts: ["selection"]
      });

      for (const entry of MENU_CONFIG) {
        if (entry.children) {
          // 第1層：カテゴリ親フォルダ（例：カルテ要約、初診時サマリ、訪問看護指示書）
          const settingsGroupId = `settings-${entry.id}`;
          chrome.contextMenus.create({
            parentId: "medical-app-settings",
            id: settingsGroupId,
            title: entry.title,
            contexts: ["selection"]
          });

          // 第2層：カテゴリ内の各チェックボックス項目
          for (const child of entry.children) {
            chrome.contextMenus.create({
              parentId: settingsGroupId,
              id: `${TOGGLE_PREFIX}${child.id}`,
              title: child.title,
              type: "checkbox",
              checked: Boolean(visibility[child.id]),
              contexts: ["selection"]
            });
          }
        } else {
          // 第1層に直接配置されるチェックボックス項目（例：診療情報提供書、電話再診カルテ等）
          chrome.contextMenus.create({
            parentId: "medical-app-settings",
            id: `${TOGGLE_PREFIX}${entry.id}`,
            title: entry.title,
            type: "checkbox",
            checked: Boolean(visibility[entry.id]),
            contexts: ["selection"]
          });
        }
      }
    });
  });
}

// 拡張機能インストール・更新時およびブラウザ起動時にメニューを登録
chrome.runtime.onInstalled.addListener(() => {
  rebuildContextMenus();
});

chrome.runtime.onStartup.addListener(() => {
  rebuildContextMenus();
});

// メニューがクリックされた時の処理
chrome.contextMenus.onClicked.addListener((info, tab) => {
  // 表示設定のチェックボックスがクリックされた場合
  if (info.menuItemId.startsWith(TOGGLE_PREFIX)) {
    const targetAppId = info.menuItemId.slice(TOGGLE_PREFIX.length);
    chrome.storage.local.get(["menuVisibility"], (result) => {
      const visibility = { ...getDefaultVisibility(), ...(result.menuVisibility || {}) };
      visibility[targetAppId] = Boolean(info.checked);

      chrome.storage.local.set({ menuVisibility: visibility }, () => {
        // 表示・非表示状態を即座にメインメニューへ反映
        chrome.contextMenus.update(targetAppId, { visible: Boolean(info.checked) }, () => {
          if (chrome.runtime.lastError) {
            rebuildContextMenus();
          }
        });
      });
    });
    return;
  }

  // 各アプリメニューがクリックされた場合
  const targetApp = getAllLeafItems().find((item) => item.id === info.menuItemId);
  if (targetApp && targetApp.url) {
    const selectedText = info.selectionText;

    // 選択されたテキストをストレージに一時保存
    chrome.storage.local.set({ pendingText: selectedText }, () => {
      // 指定のURLを新しいタブで開く
      chrome.tabs.create({ url: targetApp.url });
    });
  }
});
