console.log("🤖🆙");
window.json_data = {};
window.profs_items = [];
//// content.js ////
function shorten_string(string, len) {
  if (string.length > len) {
    string = string.substring(0, len - 1) + "...";
  }
  return string;
}
function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}
function clamp(n, lo, hi) {
  return Math.max(lo, Math.min(hi, n));
}

// 分數 → 1~5 級，對應 .ne-l1（最差）到 .ne-l5（最好）的顏色
// NCKU Hub 是 0~10 分；UR School 是 1~5 分，課業壓力越低越好
function hub_level(score) {
  return clamp(Math.round(Math.round(score) / 2.5), 0, 4) + 1;
}
function ur_level(score, reverse) {
  var s = parseFloat(score);
  return clamp(Math.floor(reverse ? 6 - s : s), 1, 5);
}
function score_cell(text, level) {
  return `<span class="ne-score ne-l${level}">${esc(text)}</span>`;
}

// ---------- 浮動說明卡片（NCKU Hub 評分和老師評價共用） ----------
var tip_hide_timer = null;
function show_tip(anchor, html) {
  clearTimeout(tip_hide_timer);
  var tip = $("#ne-tip").html(html);
  var rect = anchor.getBoundingClientRect();
  var h = tip.outerHeight();
  var w = tip.outerWidth();
  var top = rect.top - h - 8;
  if (top < 8) top = rect.bottom + 8;
  var left = clamp(rect.left, 8, window.innerWidth - w - 8);
  tip.css({ top: top, left: left }).addClass("ne-show");
}
function hide_tip() {
  clearTimeout(tip_hide_timer);
  // 在相鄰的標籤之間移動時不要閃一下
  tip_hide_timer = setTimeout(() => $("#ne-tip").removeClass("ne-show"), 80);
}

// ---------- NCKU Hub：收穫／涼度／甜度 ----------
function rating_chips(row) {
  var items = ["收穫", "涼度", "甜度"];
  return items
    .map((item, i) => {
      var score = Math.round(parseFloat(row[i]));
      return `<span class="ne-chip ne-rating"><span class="ne-chip-label">${item}</span>${score_cell(score, hub_level(score))}</span>`;
    })
    .join("");
}
// 標準差（1~10 分制）→ 意見分散程度
function spread_text(sd) {
  if (sd == null) return "";
  if (sd < 1.5) return "一致";
  if (sd < 2.5) return "有分歧";
  return "兩極";
}
function hub_tip_html(row) {
  var stats = row[4];
  if (!stats) return "";
  var n = stats["人數"];
  var sd = stats["標準差"] || [];
  var items = ["收穫", "涼度", "甜度"];
  var html = `<div class="ne-tip-head"><b>${esc(n)} 人評分</b>${n < 5 ? `<span class="ne-tip-sub">人數少，僅供參考</span>` : ""}</div>`;
  html += `<div class="ne-tip-grid ne-tip-grid-hub">`;
  for (var i = 0; i < 3; i++) {
    var mean = parseFloat(row[i]);
    html += `<span class="ne-tip-label">${items[i]}</span>${score_cell(mean.toFixed(1), hub_level(mean))}`;
    if (sd[i] != null) {
      var spread = spread_text(sd[i]);
      html += `<span class="ne-tip-sd">± ${sd[i].toFixed(1)}</span><span class="ne-tag ne-tag-${spread}">${spread}</span>`;
    } else {
      html += `<span></span><span></span>`;
    }
  }
  html += `</div>`;
  if (sd.some((x) => x != null)) {
    html += `<div class="ne-tip-foot">± 為標準差，越大代表大家看法越不同</div>`;
  }
  return html;
}
function bind_hub_tip(group, row) {
  var html = hub_tip_html(row);
  if (!html) return;
  // 只有滑鼠在三個標籤上才顯示；卡片對齊整組標籤，移動時不會跳來跳去
  $(group)
    .find(".ne-rating")
    .addClass("ne-has-tip")
    .on("mouseenter", () => show_tip(group, html))
    .on("mouseleave", hide_tip);
}

function get_info(value, category) {
  var data = {};
  var params = { professors: "urschool", courses: "nckuhub" };
  var source = (window.json_data[params[category]] || {})[category] || {};
  if (Object.prototype.hasOwnProperty.call(source, value)) {
    data[value] = source[value];
  } else {
    data[value] = [{ res: "找不到資料🥺" }];
  }
  return data;
}
// NCKU Hub 有這門課、課名相符、而且至少有一筆評分
function has_course_rating(course_data, course_id, course_name) {
  var row = course_data[course_id];
  return (
    Array.isArray(row) &&
    row.length > 3 &&
    row[3]["課程名稱"] == course_name &&
    parseFloat(row[0]) > 0
  );
}

// ---------- UR School：老師 ----------
// 從 urschool 找老師；同名的老師有好幾位時，優先用有評分的那筆
function find_professor(name) {
  var entries = ((window.json_data["urschool"] || {})["professors"] || {})[name];
  if (!Array.isArray(entries) || !entries.length) return null;
  return entries.find((e) => e[3] != null) || entries[0];
}
// 老師欄位 → [{ name, main }]，格式像「王小明*<br>李大華<br>…」，* 為主負責老師
function parse_professors(td) {
  return td.innerHTML
    .split(/<br\s*\/?>|\n|、/)
    .map((html) => $("<div>").html(html).text().trim())
    .filter((text) => text)
    .map((text) => ({ name: text.replace(/\*/g, "").trim(), main: text.includes("*") }));
}
function prof_tip_html(name, entry, course_name) {
  var meta = entry ? [entry[1], entry[2]].filter((x) => x).join(" · ") : "";
  var html = `<div class="ne-tip-head ne-tip-head-prof"><b>${esc(name)}</b><span class="ne-tip-sub">${esc(meta || shorten_string(course_name, 14))}</span></div>`;
  if (!entry) return html + `<p class="ne-tip-empty">UR School 沒有這位老師的資料</p>`;
  var scored = ["私心推薦", "學到東西", "口條好", "給分甜度"];
  var rows = "";
  // data = urschool 的一筆老師資料；跳過 姓名／授課系所／職稱（已在卡片標題）
  for (var i = 3; i < 9; i++) {
    var item = window.profs_items[i];
    if (entry[i] == null) continue;
    var value = String(entry[i]).replace(" ★", "");
    var cell;
    if (scored.includes(item)) cell = score_cell(+value, ur_level(value, false));
    else if (item == "課業壓力") cell = score_cell(+value, ur_level(value, true));
    else cell = `<span class="ne-tip-value">${esc(shorten_string(value, 9))}</span>`;
    rows += `<span class="ne-tip-label">${esc(item)}</span>${cell}`;
  }
  if (!rows) return html + `<p class="ne-tip-empty">UR School 上還沒有評分</p>`;
  return html + `<div class="ne-tip-grid ne-tip-grid-prof">${rows}</div>`;
}
var PROF_COLLAPSE_OVER = 4; // 超過這麼多位老師就收合
var PROF_SHOW_WHEN_COLLAPSED = 3;
function professor_chip(prof, course_name) {
  var entry = find_professor(prof.name);
  var rated = entry && entry[3] != null;
  var score = rated ? String(entry[3]).replace(" ★", "") : null;
  var cls = "ne-chip ne-prof" + (prof.main ? " ne-prof-main" : "") + (entry ? "" : " ne-prof-none");
  var chip = $(
    `<span class="${cls}"><span class="ne-chip-label">${esc(prof.name)}</span>${rated ? score_cell(+score, ur_level(score, false)) : ""}</span>`,
  );
  var html = prof_tip_html(prof.name, entry, course_name);
  chip.on("mouseenter", () => show_tip(chip[0], html)).on("mouseleave", hide_tip);
  return { chip, rated };
}
function render_professors(td, course_name) {
  var profs = parse_professors(td);
  if (!profs.length) return;
  var chips = profs.map((p) => ({ main: p.main, ...professor_chip(p, course_name) }));
  // 主負責老師 → 有評分 → 沒評分，同一組內維持原本順序
  var rank = (c) => (c.main ? 0 : c.rated ? 1 : 2);
  chips = chips.map((c, i) => ({ ...c, i })).sort((a, b) => rank(a) - rank(b) || a.i - b.i);

  var list = $(`<div class="ne-chips ne-prof-list"></div>`);
  chips.forEach((c) => list.append(c.chip));
  if (chips.length > PROF_COLLAPSE_OVER) {
    var hidden = chips.slice(PROF_SHOW_WHEN_COLLAPSED).map((c) => c.chip);
    hidden.forEach((chip) => chip.addClass("ne-prof-extra"));
    var more = $(`<button type="button" class="ne-more">+${hidden.length} 位</button>`);
    more.click(() => {
      var open = list.toggleClass("ne-open").hasClass("ne-open");
      more.text(open ? "收合" : `+${hidden.length} 位`);
    });
    list.append(more);
  }
  $(td).removeClass("sm").empty().append(list);
}

function modify_html() {
  $("table.table > thead  > tr > th:nth-child(7)")[0].style.width = "11%";
  $("table.table > tbody  > tr:visible").each(function (trIdx, tr) {
    var course_name = $(tr).find(".course_name").text().trim();
    var course_id = $(tr).find(".dept_seq").text().trim();
    $(tr)
      .find("td")
      .each(function (tdIdx, td) {
        if (tdIdx == 4 && course_id) {
          var course_data = get_info(course_id, "courses");
          if (has_course_rating(course_data, course_id, course_name)) {
            var row = course_data[course_id];
            var group = $(`<div class="ne-chips ne-ratings">${rating_chips(row)}</div>`);
            $(td).append(group);
            bind_hub_tip(group[0], row);
          } else {
            $(td).append(`<div class="ne-chips ne-ratings"><span class="ne-empty">NCKU Hub 找不到資料</span></div>`);
          }
        }
        if (tdIdx == 6 && $(td).text().trim()) {
          render_professors(td, course_name);
        }
      });
  });
}

// ---------- 載入中提示（左下角） ----------
var loading_show_timer = null;
function start_loading() {
  var el = $(`<div class="ne-loading" role="status" aria-live="polite">
    <span class="ne-loading-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
    <span class="ne-loading-text">正在載入評價</span>
  </div>`);
  $("body").append(el);
  // 用 ne-show 而不是 show：選課網站的 Bootstrap 有 .show { display: block !important }
  // 有快取時資料幾乎馬上就到，等一下再出現，避免閃一下
  loading_show_timer = setTimeout(() => el.addClass("ne-show"), 300);
}
function finish_loading(failed) {
  clearTimeout(loading_show_timer);
  var el = $(".ne-loading");
  var close = () => {
    if (!el.hasClass("ne-show")) return el.remove();
    el.removeClass("ne-show");
    setTimeout(() => el.remove(), 250);
  };
  if (!failed) return close();
  el.addClass("ne-loading-error ne-show").find(".ne-loading-text").text("評價載入失敗，重新整理頁面再試一次");
  setTimeout(close, 6000);
}

function on_data(json_data) {
  window.json_data = json_data;
  window.profs_items = (json_data["urschool"] || {})["column names"] || [];
  modify_html();
  finish_loading(false);
}

if (
  $("table.table").length > 0 &&
  ($("table.table > thead  > tr > th:nth-child(7)").html() || "").includes("教師姓名")
) {
  start_loading();
  $("body").append(`<div id="ne-tip" role="tooltip"></div>`);
  chrome.runtime.sendMessage({ method: "get_data" }, function (response) {
    if (response && response.complete == "ok") {
      console.log("👌");
      on_data(response.json_data);
    } else {
      console.log("📛", chrome.runtime.lastError || response);
      finish_loading(true);
    }
  });
}
