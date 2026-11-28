"use strict";
const ALL = window.MESHI || [];
const IMG = window.IMAGES || {};
const ISHI = window.ISHIKEN || {};
const BY = Object.fromEntries(ALL.map(c => [c.n, c]));
const BDAY = ALL.filter(c => c.m);
const MIROKU = ALL.filter(c => !c.m);
const AREAS = ["北海道","東北","関東","中部","近畿","中国","四国","九州","沖縄"];
const GENRES = ["麺","丼・ごはん","鍋・汁もの","粉もの","肉","魚介","スイーツ・果物","郷土・野菜"];
const GENRE_NOTE = {"麺":"ラーメン、うどん、そば","丼・ごはん":"丼、寿司、おにぎり","鍋・汁もの":"鍋、おでん、汁もの","粉もの":"お好み焼き、餃子、おやき","肉":"和牛、地鶏、からあげ","魚介":"海と川の幸","スイーツ・果物":"甘いもの、旬の果物","郷土・野菜":"野菜、漬物、家庭の味"};
const MIROKU_ROLE = {367:"天", 368:"地", 369:"人"};
const app = document.getElementById("app");

const esc = s => String(s ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const pad3 = n => String(n).padStart(3, "0");
const has = (c, k) => (IMG[c.n] || []).includes(k);
const dayLabel = c => c.m ? `${c.m}月${c.d}日` : `みろく枠「${MIROKU_ROLE[c.n]}」`;
const from = c => c.m ? `${c.pref}${c.city}` : "全国";

function pic(c, kind = "thumb") {
  const k = kind === "thumb" ? "ig" : kind;
  if (has(c, k)) return `<img src="img/${kind}/${c.n}.webp" alt="${esc(c.name)}(${esc(c.dish)})" loading="lazy" decoding="async">`;
  return `<div class="ph">${esc(c.dish)}</div>`;
}
function card(c, showDay = true) {
  return `<a class="card" href="#/girl/${c.n}"><div class="pic">${pic(c)}${showDay ? `<span class="day">${esc(dayLabel(c))}</span>` : ""}</div><b>${esc(c.name)}</b><span>${esc(c.dish)}・${esc(c.m ? c.pref : "全国")}</span></a>`;
}
const grid = list => list.length ? `<div class="grid">${list.map(c => card(c)).join("")}</div>` : `<p class="empty">見つかりませんでした。ことばを短くして探してみてください。</p>`;

function today() {
  const t = new Date(); let m = t.getMonth() + 1, d = t.getDate();
  return { m, d };
}
function bornOn(m, d) { return BDAY.filter(c => c.m === m && c.d === d); }
function nextDays(from, count) {
  const out = []; const t = new Date(2024, from.m - 1, from.d); // 2024年はうるう年なので2月29日も回る
  for (let i = 1; out.length < count && i < 400; i++) {
    const x = new Date(t); x.setDate(t.getDate() + i);
    out.push(...bornOn(x.getMonth() + 1, x.getDate()));
  }
  return out.slice(0, count);
}

/* ---------- ページ ---------- */
function home() {
  const t = today();
  let list = bornOn(t.m, t.d);
  const isToday = list.length > 0;
  if (!isToday) list = nextDays(t, 1);
  const c = list[0];
  const week = nextDays(t, 7);
  document.title = "めし娘｜全国のご当地女子369人が、地元のごはんを紹介";
  return `
  <div class="today-wrap">
    <section class="today" aria-label="今日のめし娘">
      <div class="tag"><span class="tag-date">${isToday ? "今日が誕生日" : "次の誕生日"}・${c.m}月${c.d}日</span><span class="tag-name">${esc(c.name)}</span><span class="tag-pref">${esc(c.pref)}</span></div>
      <a class="today-pic" href="#/girl/${c.n}">${pic(c, "ig")}<div class="today-cap"><b>${esc(c.dish)}</b><span>${esc(c.about)}</span></div></a>
    </section>
    <div>
      <p class="today-lead">${esc(from(c))}生まれの<b>${esc(c.name)}</b>ちゃんが、地元の${esc(c.dish)}を紹介します。めし娘は、全国のご当地女子369人が、地元のごはんを1日1人ずつ紹介するサイトです。</p>
      <a class="today-more" href="#/girl/${c.n}">${esc(c.name)}ちゃんのページを見る</a>
    </div>
  </div>
  <h2>この1週間に誕生日の子</h2>
  <div class="strip">${week.map(x => card(x)).join("")}</div>
  <h2>探す</h2>
  <div class="doors">
    <a class="door" href="#/pref"><b>都道府県から</b><span>地元の子や、旅行先の子に会いに</span></a>
    <a class="door" href="#/genre"><b>料理のジャンルから</b><span>麺、丼、鍋、スイーツなど8つ</span></a>
    <a class="door" href="#/cal"><b>誕生日から</b><span>自分や家族と同じ誕生日の子</span></a>
  </div>
  <h2>みろく枠の3人</h2>
  <p class="muted">誕生日の366人とは別に、日本のごはん全体を案内する3人がいます。</p>
  <div class="mirok">${MIROKU.map(x => card(x)).join("")}</div>`;
}

function prefIndex() {
  document.title = "都道府県から探す｜めし娘";
  const count = {};
  BDAY.forEach(c => { (count[c.area] ||= {})[c.pref] = (count[c.area][c.pref] || 0) + 1; });
  return `<h2>都道府県から探す</h2>
  ${AREAS.map(a => `<div class="area"><h3>${a}</h3><div class="chips">${Object.entries(count[a] || {}).map(([p, n]) => `<a class="chip" href="#/pref/${encodeURIComponent(p)}">${esc(p)}<small>${n}人</small></a>`).join("")}</div></div>`).join("")}`;
}
function prefPage(p) {
  document.title = `${p}のめし娘｜めし娘`;
  const list = BDAY.filter(c => c.pref === p);
  return `<a class="back" href="#/pref">‹ 都道府県の一覧</a><h2>${esc(p)}のめし娘</h2><p class="muted">${list.length}人。誕生日の順に並んでいます。</p>${grid(list)}`;
}

function genreIndex() {
  document.title = "料理のジャンルから探す｜めし娘";
  return `<h2>料理のジャンルから探す</h2><div class="doors">${GENRES.map(g => `<a class="door" href="#/genre/${encodeURIComponent(g)}"><b>${esc(g)}</b><span>${esc(GENRE_NOTE[g])}・${ALL.filter(c => c.g === g).length}人</span></a>`).join("")}</div>`;
}
function genrePage(g) {
  document.title = `${g}のめし娘｜めし娘`;
  const list = ALL.filter(c => c.g === g);
  return `<a class="back" href="#/genre">‹ ジャンルの一覧</a><h2>${esc(g)}</h2><div class="chips" style="margin-bottom:16px">${GENRES.map(x => `<a class="chip" href="#/genre/${encodeURIComponent(x)}" aria-current="${x === g}">${esc(x)}</a>`).join("")}</div>${grid(list)}`;
}

function calPage(m) {
  m = m || today().m;
  document.title = `${m}月生まれのめし娘｜めし娘`;
  const list = BDAY.filter(c => c.m === m);
  return `<h2>誕生日から探す</h2>
  <div class="months">${Array.from({length: 12}, (_, i) => `<a href="#/cal/${i + 1}" aria-current="${i + 1 === m}">${i + 1}月</a>`).join("")}</div>
  <div class="cal">${list.map(c => card(c)).join("")}</div>`;
}

function allPage(q) {
  document.title = "369人の一覧｜めし娘";
  const words = (q || "").trim().split(/\s+/).filter(Boolean);
  const list = words.length ? ALL.filter(c => words.every(w => [c.name, c.dish, c.pref, c.city, c.about, c.g].join(" ").includes(w))) : ALL;
  return `<h2>${words.length ? `「${esc(q)}」で探した結果` : "369人の一覧"}</h2><p class="muted">${list.length}人</p>${grid(list)}`;
}

function girlPage(n) {
  const c = BY[n];
  if (!c) return `<p class="empty">この番号の子はいません。<a href="#/all">369人の一覧</a>から探してください。</p>`;
  document.title = `${c.name}(${c.m ? c.pref : "全国"}・${c.dish})｜めし娘`;
  const i = BDAY.indexOf(c);
  const prev = c.m ? BDAY[(i - 1 + BDAY.length) % BDAY.length] : null;
  const next = c.m ? BDAY[(i + 1) % BDAY.length] : null;
  const same = BDAY.filter(x => x.pref === c.pref && x !== c);
  const ishi = c.m && ISHI[`${c.m}-${c.d}`];
  const rows = [
    ["誕生日", c.m ? `${c.m}月${c.d}日` : "なし(みろく枠)"],
    ["年齢", c.m ? `${c.age}歳` : "20代"],
    ["出身", from(c)],
    ["性格", c.pers], ["趣味", c.hobby], ["ことば", c.dial],
    ["髪と目", `${c.hair}、${c.eye}`], ["服のモチーフ", c.motif],
  ].filter(r => r[1] && r[1] !== "-");
  return `
  ${c.m ? `<a class="back" href="#/cal/${c.m}">‹ ${c.m}月生まれの子</a>` : `<a class="back" href="#/">‹ ホーム</a>`}
  <article class="girl">
    <div class="girl-pic">${pic(c, "ig")}</div>
    <div>
      <div class="girl-head">
        <span class="girl-name" aria-hidden="true">${esc(c.name)}</span>
        <div class="girl-title"><span class="no">No.${pad3(c.n)}・${esc(dayLabel(c))}</span><h1>${esc(c.name)}</h1><p>${esc(from(c))}生まれ</p></div>
      </div>
      <div class="dish"><b>${esc(c.dish)}</b><p>${esc(c.about)}</p><a class="g" href="#/genre/${encodeURIComponent(c.g)}">${esc(c.g)}のほかの子</a></div>
      <dl class="prof">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
      <button class="share" id="share">この子をシェア</button>
    </div>
  </article>
  ${has(c, "hp") ? `<section class="omake"><h2>おまけの一枚</h2><div class="omake-pic"><img src="img/hp/${c.n}.webp" alt="${esc(c.name)}のおまけの一枚" loading="lazy"></div></section>` : ""}
  ${ishi ? `<p class="series">同じ${c.m}月${c.d}日生まれの子が、シリーズの「いしけん！〜天然石研究部〜」にもいます。<a href="https://motonory-a.github.io/ishiken369/#/girl/${ishi[0]}" target="_blank" rel="noopener">${esc(ishi[1])}(${esc(ishi[2])})に会いにいく</a></p>` : ""}
  ${same.length ? `<h2>${esc(c.pref)}のほかの子</h2><div class="strip">${same.map(x => card(x)).join("")}</div>` : ""}
  ${prev ? `<nav class="pager" aria-label="前後の誕生日"><a href="#/girl/${prev.n}">‹ 前の日<b>${esc(prev.name)}</b></a><a href="#/girl/${next.n}">次の日 ›<b>${esc(next.name)}</b></a></nav>` : ""}`;
}

function about() {
  document.title = "めし娘について｜めし娘";
  return `<div class="prose"><h2>めし娘について</h2>
  <p>めし娘は、全国47都道府県のご当地女子が、それぞれの地元のご当地めしを紹介するサイトです。1年366日に1人ずつ、誕生日の季節に合う旬の味を担当しています。さらに、日本のごはん全体を案内する「みろく枠」の3人を合わせて、369人がいます。</p>
  <p>毎日、その日が誕生日の子が、トップページに出てきます。地元の味を見つけたり、旅行先の名物を知ったりするきっかけにしてください。</p>
  <p>登場人物はすべて架空の人物で、全員20歳以上です。絵はAIで作成しています。料理の紹介は一般的な情報で、地域やお店によって違うことがあります。</p>
  <p>めし娘は「みろくシリーズ(369)」のひとつです。天然石を女の子にした<a href="https://motonory-a.github.io/ishiken369/" target="_blank" rel="noopener">いしけん！〜天然石研究部〜</a>も、同じシリーズです。</p>
  <p>運営:<a href="https://ryuride.co.jp/" target="_blank" rel="noopener">リュウライド株式会社</a></p></div>`;
}

/* ---------- 道案内 ---------- */
function route() {
  const h = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
  const [a, b] = h.split("/");
  let html, tab = a || "home";
  if (!a) html = home();
  else if (a === "pref") html = b ? prefPage(b) : prefIndex();
  else if (a === "genre") html = b ? genrePage(b) : genreIndex();
  else if (a === "cal") html = calPage(+b);
  else if (a === "all") html = allPage(b);
  else if (a === "girl") { html = girlPage(+b); tab = ""; }
  else if (a === "about") html = about();
  else html = home();
  app.innerHTML = html;
  document.querySelectorAll(".tabs a").forEach(x => x.dataset.tab === tab ? x.setAttribute("aria-current", "page") : x.removeAttribute("aria-current"));
  window.scrollTo(0, 0);
  const s = document.getElementById("share");
  if (s) s.onclick = async () => {
    const data = { title: document.title, url: location.href };
    try { if (navigator.share) await navigator.share(data); else { await navigator.clipboard.writeText(location.href); s.textContent = "リンクをコピーしました"; } } catch (e) {}
  };
}
document.getElementById("hdSearch").addEventListener("submit", e => {
  e.preventDefault();
  const q = document.getElementById("q").value.trim();
  location.hash = q ? `#/all/${encodeURIComponent(q)}` : "#/all";
});
window.addEventListener("hashchange", route);
route();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
