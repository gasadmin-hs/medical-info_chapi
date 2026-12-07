// 拡張機能インストール時に右クリックメニューを登録
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "medical-info",
    title: "診療情報提供書・文案作成",
    contexts: ["selection"] // テキスト選択時のみ表示
  });
});

// メニューがクリックされた時の処理
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "medical-info") {
    const selectedText = info.selectionText;

    // 選択されたテキストをストレージに一時保存
    chrome.storage.local.set({ pendingText: selectedText }, () => {
      // 指定のURLを新しいタブで開く
      chrome.tabs.create({ url: "https://udify.app/chat/eocluQ8ybd9IQtnd" });
    });
  }
});