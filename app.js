"use strict";
const ALL = window.MESHI || [];
const IMG = window.IMAGES || {};
const ISHI = window.ISHIKEN || {};
const DISH = window.DISH || {};   // 料理の説明(番号 → 文章)
const BY = Object.fromEntries(ALL.map(c => [c.n, c]));
const BDAY = ALL.filter(c => c.m);
const MIROKU = ALL.filter(c => !c.m);
const PREF_ORDER = "北海道,青森県,岩手県,宮城県,秋田県,山形県,福島県,茨城県,栃木県,群馬県,埼玉県,千葉県,東京都,神奈川県,新潟県,富山県,石川県,福井県,山梨県,長野県,岐阜県,静岡県,愛知県,三重県,滋賀県,京都府,大阪府,兵庫県,奈良県,和歌山県,鳥取県,島根県,岡山県,広島県,山口県,徳島県,香川県,愛媛県,高知県,福岡県,佐賀県,長崎県,熊本県,大分県,宮崎県,鹿児島県,沖縄県".split(",");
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
  return `<a class="card" href="#/girl/${c.n}"><div class="pic">${pic(c)}${showDay ? `<span class="day">${esc(dayLabel(c))}</span>` : ""}</div><div class="meta"><span class="from">${esc(from(c))}</span><b>${esc(c.name)}<small>No.${pad3(c.n)}</small></b><span class="dish">${esc(c.dish)}</span></div></a>`;
}
let SHOW = 24;
const grid = list => list.length ? `<div class="grid">${list.slice(0, SHOW).map(c => card(c)).join("")}</div>${list.length > SHOW ? `<p class="more"><button class="btn" id="more">もっと見る(あと${list.length - SHOW}人)</button></p>` : ""}` : `<p class="empty">見つかりませんでした。ことばを短くして探してみてください。</p>`;

function today(t = new Date()) {
  return { m: t.getMonth() + 1, d: t.getDate() };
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
function dayCards(t) {
  let list = bornOn(t.m, t.d);
  const isToday = list.length > 0;
  if (!isToday) list = nextDays(t, 1);
  const c = list[0];
  const i = BDAY.indexOf(c), prev = BDAY[(i - 1 + BDAY.length) % BDAY.length], next = BDAY[(i + 1) % BDAY.length];
  return {
    current: `
    <div class="today-label">${t.m}月${t.d}日<span>${isToday ? "今日が誕生日のめし娘" : `次の誕生日は${c.m}月${c.d}日`}</span></div>
    <div class="today-body">
      <a class="today-pic" href="#/girl/${c.n}">${pic(c, "ig")}</a>
      <div class="today-text">
        <span class="from">${esc(from(c))}</span>
        <h1>${esc(c.name)}</h1>
        <p class="dish">${esc(c.dish)}</p>
        <p>${esc(c.about)}</p>
        <a class="btn pri full" href="#/girl/${c.n}">料理とプロフィールを見る</a>
      </div>
    </div>
    `,
    around: card(prev) + card(next)
  };
}

function home() {
  const t = today();
  const cards = dayCards(t);
  document.title = "めし娘｜全国のご当地女子369人が、地元のごはんを紹介";
  const prefs = PREF_ORDER;
  return `
  <div class="kv" id="kv"><img src="img/top_pc.webp" alt="小さな食堂で、ご当地めしを囲むめし娘たち" onerror="document.getElementById('kv').remove()"></div>
  <div class="kv-copy"><b>今日は、どこの名物を食べたい？</b><span>47都道府県のめし娘が、地元の一皿を紹介します。</span></div>
  <section class="today" aria-label="今日のめし娘" data-day="${t.m}-${t.d}">${cards.current}</section>
  <a class="quiz-door" href="#/quiz"><b>ごはん診断</b><span>3つの質問で、今の気分に合う一皿とめし娘を紹介します。</span></a>
  ${Object.keys(REPORT).map(reportCard).join("")}
  <h2>同じ誕生日のめし娘を探す</h2>
  <form class="bpick" id="bpick"><p>誕生日を選んでください</p><div class="bpick-row">
    <select id="bm" aria-label="月">${Array.from({length: 12}, (_, k) => `<option value="${k + 1}">${k + 1}月</option>`).join("")}</select>
    <select id="bd" aria-label="日">${Array.from({length: 31}, (_, k) => `<option value="${k + 1}">${k + 1}日</option>`).join("")}</select>
    <button class="btn pri">この日のめし娘を見る</button></div></form>
  <h2>昨日と明日のめし娘</h2>
  <div id="nearbyBirthdays" class="grid" style="grid-template-columns:repeat(2,1fr);max-width:620px">${cards.around}</div>
  <h2>都道府県から探す</h2>
  <div class="chips">${prefs.map(p => `<a class="chip" href="#/pref/${encodeURIComponent(p)}">${esc(p)}</a>`).join("")}</div>
  <h2>ジャンルから探す</h2>
  <div class="genres">${GENRES.map(g => `<a href="#/genre/${encodeURIComponent(g)}"><i>${esc(g[0])}</i>${esc(g)}</a>`).join("")}</div>
  <h2>みろくのめし娘</h2>
  <p class="muted">誕生日の366人とは別に、日本のごはん全体を案内する「天・地・人」の3人です。</p>
  <div class="mirok">${MIROKU.map(x => card(x)).join("")}</div>
  <h2>めし娘369人</h2>
  <a class="btn full" href="#/all">369人の一覧を見る</a>`;
}

function prefIndex() {
  document.title = "都道府県から探す｜めし娘";
  const count = {};
  BDAY.forEach(c => { (count[c.area] ||= {})[c.pref] = (count[c.area][c.pref] || 0) + 1; });
  return `<h2>都道府県を選んで、地元の料理とめし娘を見る</h2>
  ${AREAS.map(a => `<div class="area"><h3>${a}</h3><div class="chips">${Object.entries(count[a] || {}).sort((x, y) => PREF_ORDER.indexOf(x[0]) - PREF_ORDER.indexOf(y[0])).map(([p, n]) => `<a class="chip" href="#/pref/${encodeURIComponent(p)}">${esc(p)}<small>${n}人</small></a>`).join("")}</div></div>`).join("")}`;
}
function prefPage(p) {
  document.title = `${p}のめし娘｜めし娘`;
  const list = BDAY.filter(c => c.pref === p);
  return `<a class="back" href="#/pref">‹ 都道府県の一覧</a><h2>${esc(p)}のめし娘</h2><p class="muted">${esc(p)}の${list.length}人を、1月から誕生日順に紹介します。</p>${grid(list)}`;
}

function genreIndex() {
  document.title = "料理のジャンルから探す｜めし娘";
  return `<h2>料理のジャンルから探す</h2><div class="doors">${GENRES.map(g => `<a class="door" href="#/genre/${encodeURIComponent(g)}"><b>${esc(g)}</b><span>${esc(GENRE_NOTE[g])}などを紹介する${ALL.filter(c => c.g === g).length}人</span></a>`).join("")}</div>`;
}
function genrePage(g) {
  document.title = `${g}のめし娘｜めし娘`;
  const list = ALL.filter(c => c.g === g);
  return `<a class="back" href="#/genre">‹ ほかの料理のジャンルを見る</a><h2>${esc(g)}</h2><div class="chips" style="margin-bottom:16px">${GENRES.map(x => `<a class="chip" href="#/genre/${encodeURIComponent(x)}" aria-current="${x === g}">${esc(x)}</a>`).join("")}</div>${grid(list)}`;
}

function calPage(m) {
  m = m || today().m;
  document.title = `${m}月生まれのめし娘｜めし娘`;
  const list = BDAY.filter(c => c.m === m);
  return `<h2>${m}月生まれのめし娘　ほかの月も選べます</h2>
  <div class="months">${Array.from({length: 12}, (_, i) => `<a href="#/cal/${i + 1}" aria-current="${i + 1 === m}">${i + 1}月</a>`).join("")}</div>
  <div class="grid">${list.map(c => card(c)).join("")}</div>`;
}

function allPage(q) {
  document.title = "めし娘の一覧｜めし娘";
  const words = (q || "").trim().split(/\s+/).filter(Boolean);
  const list = words.length ? ALL.filter(c => words.every(w => [c.name, c.dish, c.pref, c.city, c.about, c.g].join(" ").includes(w))) : ALL;
  return `<h2>${words.length ? `「${esc(q)}」で探した結果` : "めし娘の一覧"}</h2><p class="muted">${list.length}人</p>${grid(list)}`;
}


/* ---------- 地元で評判の名店10選 ---------- */
function meitenOn(m) {
  if (!m) return false;
  if (/[?&]preview=1/.test(location.search)) return true;
  const t = new Date(); const ymd = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
  return ymd >= m.open;
}
function meitenBlock(c) {
  const m = (window.MEITEN || {})[c.n];
  if (!meitenOn(m)) return "";
  const map = s => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.name + " " + s.addr)}`;
  return `<section class="meiten"><h2>${esc(c.dish)}　地元で評判の名店${m.shops.length}選</h2>
    <p class="meiten-lead">${esc(m.lead)}</p>
    <p class="meiten-note">順位はつけていません。${esc(m.asof)}時点の情報です。営業日や時間は変わることがあるので、お出かけ前にお店にお確かめください。</p>
    <ol class="meiten-list">${m.shops.map(s => `<li><h3>${esc(s.name)}</h3><p class="area">${esc(s.area)}</p><p>${esc(s.note)}</p>
      <p class="info">${esc(s.hours)}${s.tel ? `/電話 ${esc(s.tel)}` : ""}</p>
      <p class="links"><a href="${s.url}" target="_blank" rel="noopener">お店の紹介(観光協会)</a><a href="${map(s)}" target="_blank" rel="noopener">地図で見る</a></p></li>`).join("")}</ol>
    <p class="meiten-src">確かめた先:<a href="${m.src.url}" target="_blank" rel="noopener">${esc(m.src.name)}</a></p></section>`;
}

/* ---------- 食べてきました(実際の写真) ---------- */
const REPORT = {
  kani: {
    title: "かにづくしの会席で、三種類のかにを食べ比べ", shop: "かに道楽", date: "2026年12月21日",
    lead: "雪の箱根の帰り道、体が冷えた夜に、かにづくしの会席「蓬(よもぎ)」をいただきました。刺身、茹で、蒸し、焼き、お寿司。食べ方が変わると、同じかにでも味わいが変わります。",
    items: [
      [1, "お店の入り口の生けす", "かにが迎えてくれます。"],
      [2, "籠盛", "かにの刺身、かにみそ、ミニサラダ。まずは生の甘みから。"],
      [0, "茹かに味くらべ", "ズワイがに、タラバがに、毛がに。三種類を食べくらべできる一皿です。"],
      [3, "かに茶碗蒸し", "三つ葉をのせた、だしのきいた茶碗蒸し。"],
      [4, "かにグラタン", "表面に焼き目のついた、熱々のグラタン。"],
      [5, "かに寿司と吸物", "お寿司と、温かい吸物で締めくくり。"],
      [6, "フルーツ", "最後は、メロンとぶどうでさっぱりと。"],
    ],
    girls: [52, 347, 301, 323], word: "かに",
  },
};
function reportPage(k) {
  const r = REPORT[k];
  if (!r) return home();
  document.title = `${r.title}｜めし娘`;
  return `<a class="back" href="#/">‹ ホーム</a><article class="report"><p class="report-tag">食べてきました</p><h1>${esc(r.title)}</h1>
    <p class="muted">${esc(r.shop)}/${esc(r.date)}</p><p class="report-lead">${esc(r.lead)}</p>
    <div class="report-list">${r.items.map(([i, t, d]) => `<figure><img src="img/report/${k}_${i}.webp" alt="${esc(t)}" loading="lazy"><figcaption><b>${esc(t)}</b>${esc(d)}</figcaption></figure>`).join("")}</div>
    <p class="muted">写真は運営者が撮影したものです。お店からの依頼や広告ではありません。献立は時期やお店によって変わります。</p></article>
    <h2>${esc(r.word)}が地元の味の、めし娘</h2><div class="strip">${r.girls.map(n => card(BY[n], true)).join("")}</div>`;
}
const reportCard = k => { const r = REPORT[k]; return `<a class="report-card" href="#/report/${k}"><img src="img/report/${k}_0.webp" alt="" loading="lazy"><span><small>食べてきました</small><b>${esc(r.title)}</b></span></a>`; };
const reportFor = n => Object.keys(REPORT).filter(k => REPORT[k].girls.includes(n)).map(reportCard).join("");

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
  ${c.m ? `<a class="back" href="#/cal/${c.m}">‹ ${c.m}月生まれのめし娘</a>` : `<a class="back" href="#/">‹ ホーム</a>`}
  <article class="girl">
    <div class="girl-pic">${pic(c, "ig")}</div>
    <div>
      <div class="girl-title"><span class="no">No.${pad3(c.n)}・${esc(from(c))}</span><h1>${esc(c.name)}<small>${c.m ? `${esc(c.age)}歳・${c.m}月${c.d}日生まれ` : `みろく枠「${MIROKU_ROLE[c.n]}」`}</small></h1></div>
      <div class="mydish"><span>わたしのご当地めし</span><b>${esc(c.dish)}</b>${has(c, "dish") ? `<img class="dish-img" src="img/dish/${c.n}.webp" alt="${esc(c.dish)}" loading="lazy">` : ""}<p>${esc(DISH[c.n] || c.about)}</p><a class="g" href="#/genre/${encodeURIComponent(c.g)}">${esc(c.g)}のめし娘をもっと見る</a></div>
      <div class="prof"><h3>${esc(c.name)}のプロフィール</h3><dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl></div>
      <div class="row-btns"><button class="btn" id="share">この子をシェア</button></div>
    </div>
  </article>
  ${meitenBlock(c)}
  ${reportFor(c.n)}
  ${has(c, "hp") ? `<h2>もう一枚、${esc(c.name)}の日常。</h2><div class="omake-pic"><img src="img/hp/${c.n}.webp" alt="${esc(c.name)}のおまけの一枚" loading="lazy"></div>` : ""}
  ${ishi ? `<p class="series">同じ${c.m}月${c.d}日生まれの子が、シリーズの「いしけん！〜天然石研究部〜」にもいます。<a href="https://motonory-a.github.io/ishiken369/#/girl/${ishi[0]}" target="_blank" rel="noopener">${esc(ishi[1])}(${esc(ishi[2])})に会いに行く</a></p>` : ""}
  ${same.length ? `<h2>同じ${esc(c.pref)}のめし娘</h2><div class="strip">${same.map(x => card(x)).join("")}</div>` : ""}
  ${prev ? `<nav class="pager" aria-label="前後の誕生日"><a href="#/girl/${prev.n}">‹ 前の誕生日<b>${esc(prev.name)}</b></a><a href="#/girl/${next.n}">次の誕生日 ›<b>${esc(next.name)}</b></a></nav>` : ""}`;
}

function about() {
  document.title = "めし娘について｜めし娘";
  return `<div class="prose"><h2>めし娘について</h2>
  <p>めし娘は、全国47都道府県のご当地女子が、それぞれの地元のご当地めしを紹介するサイトです。1年366日に1人ずつ、誕生日の季節に合う旬の味を担当しています。さらに、日本のごはん全体を案内する「みろく枠」の3人を合わせて、369人がいます。</p>
  <p>トップページでは、誕生日を迎えるめし娘と地元の料理を紹介します。地元の味を見つけたり、旅行先の名物を知ったりするきっかけにしてください。</p>
  <p>登場人物はすべて架空の人物で、全員20歳以上です。絵はAIで作成しています。料理の紹介は一般的な情報で、地域やお店によって違うことがあります。</p>
  <p>めし娘は「みろくシリーズ(369)」のひとつです。天然石を女の子にした<a href="https://motonory-a.github.io/ishiken369/" target="_blank" rel="noopener">いしけん！〜天然石研究部〜</a>も、同じシリーズです。</p>
  <p>運営:<a href="https://ryuride.co.jp/" target="_blank" rel="noopener">リュウライド株式会社</a></p></div>`;
}


/* ---------- ごはん診断 ---------- */
const QUIZ = [
  { q: "今、どんなものが食べたい？", a: [["がっつり食べたい", ["肉", "丼・ごはん", "粉もの"]], ["つるっと麺がいい", ["麺"]], ["あったまりたい", ["鍋・汁もの"]], ["海の幸が食べたい", ["魚介"]], ["甘いものがいい", ["スイーツ・果物"]], ["やさしい味がいい", ["郷土・野菜"]]] },
  { q: "行ってみたいのは?", a: [["北の大地や東北", ["北海道", "東北"]], ["関東や中部", ["関東", "中部"]], ["関西・中国・四国", ["近畿", "中国", "四国"]], ["九州や沖縄", ["九州", "沖縄"]], ["どこでもいい", []]] },
  { q: "一緒に食べるなら、どんな子?", a: [["明るくにぎやかな子", ["明るく元気", "ムードメーカー", "おしゃべり好き", "人なつっこい"]], ["おっとり癒やし系", ["おっとりマイペース", "のんびり屋", "ちょっと天然", "甘えん坊"]], ["頼れるお姉さん", ["面倒見のいい姉御肌", "しっかり者のお姉さん", "世話焼き", "まじめで几帳面"]], ["ちょっとクールな子", ["クールだけど食べると笑顔", "照れ屋", "負けず嫌い", "好奇心旺盛"]]] },
];
function quizPage(ans) {
  document.title = "ごはん診断｜めし娘";
  const picked = (ans || "").split("").map(Number).filter(x => !isNaN(x));
  if (picked.length < QUIZ.length) {
    const i = picked.length, Q = QUIZ[i];
    return `<div class="quiz"><p class="quiz-step">ごはん診断 ${i + 1} / ${QUIZ.length}</p><h1>${esc(Q.q)}</h1>
      <div class="quiz-ans">${Q.a.map(([label], k) => `<a class="btn" href="#/quiz/${picked.join("")}${k}">${esc(label)}</a>`).join("")}</div>
      ${i ? `<a class="back" href="#/quiz/${picked.slice(0, -1).join("")}">‹ ひとつ前へ</a>` : `<p class="muted">3つの質問に答えると、いまのあなたにぴったりのめし娘が見つかります。</p>`}</div>`;
  }
  const [g, a, p] = picked.map((k, i) => QUIZ[i].a[k][1]);
  const seed = picked.join("") + new Date().toDateString();
  const rnd = n => { let h = 0; for (const ch of seed + n) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h % 1000; };
  const score = c => (g.includes(c.g) ? 4 : 0) + (a.length === 0 || a.includes(c.area) ? 3 : 0) + (p.includes(c.pers) ? 2 : 0) + rnd(c.n) / 1000;
  const top = [...BDAY].sort((x, y) => score(y) - score(x)).slice(0, 4);
  const c = top[0];
  return `<div class="quiz"><p class="quiz-step">ごはん診断の結果</p><h1>いまのあなたにぴったりなのは</h1></div>
  <section class="today"><div class="today-body"><a class="today-pic" href="#/girl/${c.n}">${pic(c, "ig")}</a>
  <div class="today-text"><span class="from">${esc(from(c))}</span><h1>${esc(c.name)}</h1><p class="dish">${esc(c.dish)}</p><p>${esc(c.about)}</p>
  <a class="btn pri full" href="#/girl/${c.n}">${esc(c.name)}に会いに行く</a></div></div></section>
  <h2>こんな子もおすすめ</h2><div class="grid" style="grid-template-columns:repeat(3,1fr)">${top.slice(1).map(x => card(x)).join("")}</div>
  <div class="row-btns"><a class="btn" href="#/quiz">もう一度診断する</a><button class="btn" id="share">結果をシェア</button></div>`;
}

/* ---------- 道案内 ---------- */
let lastHash = "";
const scrollMemo = {};   // 一覧から1人のページへ行って戻ったとき、元の位置に戻す
function draw(keepY) {
  const h = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
  const [a, b] = h.split("/");
  let html, tab = a || "home";
  if (!a) html = home();
  else if (a === "pref") html = b ? prefPage(b) : prefIndex();
  else if (a === "genre") html = b ? genrePage(b) : genreIndex();
  else if (a === "cal") html = calPage(+b);
  else if (a === "all") html = allPage(b);
  else if (a === "girl") { html = girlPage(+b); tab = ""; }
  else if (a === "report") { html = reportPage(b); tab = ""; }
  else if (a === "about") html = about();
  else if (a === "quiz") html = quizPage(b);
  else html = home();
  app.innerHTML = html;
  document.querySelectorAll(".tabs a").forEach(x => x.dataset.tab === tab ? x.setAttribute("aria-current", "page") : x.removeAttribute("aria-current"));
  window.scrollTo(0, keepY || 0);
  wire();
}
function route() {
  scrollMemo[lastHash] = { y: window.scrollY, show: SHOW };
  const back = scrollMemo[location.hash];
  SHOW = back ? back.show : 24;
  lastHash = location.hash;
  draw(back ? back.y : 0);
}
function wire() {
  const mb = document.getElementById("more");
  if (mb) mb.onclick = () => { SHOW += 48; draw(window.scrollY); };
  const bp = document.getElementById("bpick");
  if (bp) {
    const t = today(); bp.querySelector("#bm").value = t.m; bp.querySelector("#bd").value = t.d;
    bp.onchange = () => { bp.dataset.edited = "1"; };
    bp.onsubmit = e => { e.preventDefault(); const m = +bp.querySelector("#bm").value, d = +bp.querySelector("#bd").value; const c = bornOn(m, d)[0]; location.hash = c ? `#/girl/${c.n}` : `#/cal/${m}`; };
  }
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
// 今日の欄だけを入れ替える。検索、選択中の誕生日、詳細画面には触れない。
let dayTimer;
function refreshDay() {
  clearTimeout(dayTimer);
  const now = new Date();
  const t = today(now), key = t.m + "-" + t.d;
  const current = app.querySelector(".today[data-day]");
  const around = document.getElementById("nearbyBirthdays");
  if (current && around && current.dataset.day !== key) {
    const cards = dayCards(t);
    current.innerHTML = cards.current;
    around.innerHTML = cards.around;
    current.dataset.day = key;
    const bp = document.getElementById("bpick");
    if (bp && !bp.dataset.edited) {
      bp.querySelector("#bm").value = t.m;
      bp.querySelector("#bd").value = t.d;
    }
  }
  // 夏時間の切り替わる日も、24時間後ではなく端末の次の午前0時に合わせる。
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  dayTimer = setTimeout(refreshDay, next - now);
}
window.addEventListener("pageshow", refreshDay);
window.addEventListener("focus", refreshDay);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refreshDay();
});
window.addEventListener("hashchange", route);
route();
refreshDay();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
