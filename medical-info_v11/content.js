window.addEventListener("load", () => {
  chrome.storage.local.get(["pendingText"], (result) => {
    if (!result.pendingText) return;

    const textToInsert = result.pendingText;
    chrome.storage.local.remove("pendingText");

    // 1. 「Start New chat」ボタンをクリックする関数
    const startNewChat = () => {
      const buttons = Array.from(document.querySelectorAll("button"));
      const newChatBtn = buttons.find((btn) =>
        btn.textContent.includes("Start New chat")
      );

      if (newChatBtn) {
        newChatBtn.click();
        return true;
      }
      return false;
    };

    // 2. テキストエリアに文字列を入力する関数
    const insertText = () => {
      // 汎用的に表示されている textarea を取得
      const textarea = document.querySelector("textarea");

      if (textarea) {
        textarea.focus();

        const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
          window.HTMLTextAreaElement.prototype,
          "value"
        ).set;
        nativeInputValueSetter.call(textarea, textToInsert);

        textarea.dispatchEvent(new Event("input", { bubbles: true }));
        textarea.dispatchEvent(new Event("change", { bubbles: true }));

        return true;
      }
      return false;
    };

    // 順次実行制御
    let isChatStarted = false;
    let attempts = 0;

    const interval = setInterval(() => {
      attempts++;

      // 1. まず「Start New chat」ボタンを押す
      if (!isChatStarted) {
        isChatStarted = startNewChat();
        // ボタンを押したこのサイクルではテキスト入力をせず、次サイクルに任せる
        return;
      }

      // 2. ボタン押下完了後、テキストエリアが見つかったら入力して終了
      if (insertText() || attempts > 20) {
        clearInterval(interval);
      }
    }, 500);
  });
});