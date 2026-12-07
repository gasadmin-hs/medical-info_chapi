// URLマッピングの定義
const APP_URLS = {
  "app-shinryo": "https://udify.app/chat/eocluQ8ybd9IQtnd",
  "app-summary": "https://udify.app/chat/cwWsrcv3KgZP2Khf",
  "app-kango": "https://udify.app/chat/v2hZ2buPyxJpZ6gd",
  "app-kaigo": "https://udify.app/chat/o3Xr5stF324K8Abu",
  "app-shika": "https://udify.app/chat/ojDfX7oqrGQw0LsD"
};

// 拡張機能インストール時に親・子メニューを登録
chrome.runtime.onInstalled.addListener(() => {
  // 親メニュー
  chrome.contextMenus.create({
    id: "medical-app-parent",
    title: "医療文書作成アプリ",
    contexts: ["selection"]
  });

  // 子メニュー
  chrome.contextMenus.create({
    parentId: "medical-app-parent",
    id: "app-shinryo",
    title: "診療情報提供書・作成アプリ",
    contexts: ["selection"]
  });

  chrome.contextMenus.create({
    parentId: "medical-app-parent",
    id: "app-summary",
    title: "ショートサマリ・作成アプリ",
    contexts: ["selection"]
  });

  chrome.contextMenus.create({
    parentId: "medical-app-parent",
    id: "app-kango",
    title: "訪問看護指示書・作成アプリ",
    contexts: ["selection"]
  });

  chrome.contextMenus.create({
    parentId: "medical-app-parent",
    id: "app-kaigo",
    title: "介護主治医意見書・作成アプリ",
    contexts: ["selection"]
  });

  chrome.contextMenus.create({
    parentId: "medical-app-parent",
    id: "app-shika",
    title: "歯科処置時医科的注意点返書・作成アプリ",
    contexts: ["selection"]
  });
});

// メニューがクリックされた時の処理
chrome.contextMenus.onClicked.addListener((info, tab) => {
  const targetUrl = APP_URLS[info.menuItemId];

  if (targetUrl) {
    const selectedText = info.selectionText;

    // 選択されたテキストをストレージに一時保存
    chrome.storage.local.set({ pendingText: selectedText }, () => {
      // 指定のURLを新しいタブで開く
      chrome.tabs.create({ url: targetUrl });
    });
  }
});