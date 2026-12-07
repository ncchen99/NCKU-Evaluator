const COURSE_URL = "https://course.ncku.edu.tw/index.php?c=qry_all";

document.getElementById("version").textContent = "v" + chrome.runtime.getManifest().version;

const go = document.getElementById("go");
let reloadTabId = null;

// 已經在成大選課系統時，按鈕改成重新整理目前頁面（評價沒出現時最常用的解法）
chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
  if (!tab || !tab.url || !tab.url.startsWith("https://course.ncku.edu.tw/")) return;
  reloadTabId = tab.id;
  document.getElementById("lead").textContent =
    "你正在成大選課系統。打開任一系所的課程列表就會看到評價，沒出現的話重新整理一次。";
  document.getElementById("go-label").textContent = "重新整理這一頁";
  go.classList.add("secondary");
  go.querySelector("svg").remove();
});

go.addEventListener("click", () => {
  if (reloadTabId !== null) chrome.tabs.reload(reloadTabId);
  else chrome.tabs.create({ url: COURSE_URL });
  window.close();
});
