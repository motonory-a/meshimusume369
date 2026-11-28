"""ドライブの「04_キャラ画像」フォルダ(リンクを知っている全員が閲覧可)から絵を取り出し、サイト用に小さくして保存する。
GitHub Actions の中で動かす。ファイル名は「001_はた_Instagram.png」「001_はた_HP.png」。
「_旧」の付いた絵は使わない。「_作り直し」の付いた絵があれば、そちらを使う。"""
import re, json, os, io, time, html, urllib.request
from PIL import Image

FOLDER = "1q3fOgmHnuB8fRDRm4-VVCtGfJSNs0ppF"
SITE_FOLDER = "1wqCDlAV1d1j2S-YWgjpd9fuQiTaGK-kP"
DISH_FOLDER = "1eSZ9uIfbR8qIfXedklP05oyn1uzKG2ON"  # 06_料理画像:dish_001.png(1品)か dish_001-004.png(2×2で4品)  # 05_サイト素材(トップの大きな絵など)
UA = {"User-Agent": "Mozilla/5.0"}

def get(url, tries=4):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90) as r:
                return r.read()
        except Exception as e:
            err = e; time.sleep(2 + i * 4)
    raise err

def listing(folder=FOLDER):
    page = get(f"https://drive.google.com/embeddedfolderview?id={folder}").decode("utf-8", "ignore")
    out = []
    for m in re.finditer(r'<div class="flip-entry" id="entry-([\w-]+)".*?<div class="flip-entry-title">(.*?)</div>', page, re.S):
        out.append((html.unescape(m.group(2)).strip(), m.group(1)))
    return out

def main():
    files = listing()
    print("ドライブのファイル", len(files), "件")
    pick = {}   # (番号, "ig"|"hp") -> (優先度, id, 名前)
    for name, fid in files:
        m = re.match(r"(\d{3})_.+?_(Instagram|HP)(_作り直し|_v\d+)?\.(png|jpe?g|webp)$", name)
        if not m or "_旧" in name: continue
        key = (int(m.group(1)), "ig" if m.group(2) == "Instagram" else "hp")
        pr = 2 if m.group(3) == "_作り直し" else (1 if m.group(3) else 0)
        if key not in pick or pr > pick[key][0]: pick[key] = (pr, fid, name)
    print("使う絵", len(pick), "枚")
    man_path = "data/drive_manifest.json"
    man = json.load(open(man_path)) if os.path.exists(man_path) else {}
    for d in ("img/ig", "img/hp", "img/thumb", "img/dish"): os.makedirs(d, exist_ok=True)

    def save(im, out, width, height=None):
        if height:  # 正方形のサムネ:上寄せで切り抜き
            s = min(im.width, im.height); im = im.crop(((im.width - s) // 2, 0, (im.width - s) // 2 + s, s))
            im = im.resize((width, width), Image.LANCZOS)
        elif im.width > width:
            im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
        im.save(out, "WEBP", quality=80, method=6)

    ok = 0
    for (n, kind), (_, fid, name) in sorted(pick.items()):
        out = f"img/{kind}/{n}.webp"
        if man.get(out) == fid and os.path.exists(out): ok += 1; continue
        try:
            raw = get(f"https://lh3.googleusercontent.com/d/{fid}=w1080")
            im = Image.open(io.BytesIO(raw)).convert("RGB")
            save(im, out, 720)
            if kind == "ig": save(im, f"img/thumb/{n}.webp", 320, 320)
            man[out] = fid; ok += 1
            print("取り込み", name)
        except Exception as e:
            print("取り出せない", name, e)
    # サイト素材:top_keyvisual_pc.png → img/top_pc.webp、top_keyvisual_sp.png → img/top_sp.webp
    try:
        for name, fid in listing(SITE_FOLDER):
            m = re.match(r"top_keyvisual_(pc|sp)\.(png|jpe?g|webp)$", name)
            if not m: continue
            out = f"img/top_{m.group(1)}.webp"
            if man.get(out) == fid and os.path.exists(out): continue
            im = Image.open(io.BytesIO(get(f"https://lh3.googleusercontent.com/d/{fid}=w2000"))).convert("RGB")
            save(im, out, 1920 if m.group(1) == "pc" else 1080); man[out] = fid; print("取り込み", name)
            if m.group(1) == "pc":  # スマホも同じ絵を使う(余白のある横長の絵を真ん中で切る)
                save(im, "img/top_sp.webp", 1080); man["img/top_sp.webp"] = fid
    except Exception as e:
        print("サイト素材を取り出せない", e)
    # 料理の絵 → img/dish/番号.webp(横4:縦3)
    def dish_save(im, n):
        w, h = im.size; tw = min(w, h * 4 // 3); th = tw * 3 // 4
        im = im.crop(((w - tw) // 2, (h - th) // 2, (w - tw) // 2 + tw, (h - th) // 2 + th)).resize((720, 540), Image.LANCZOS)
        im.save(f"img/dish/{n}.webp", "WEBP", quality=80, method=6)
    try:
        for name, fid in listing(DISH_FOLDER):
            m = re.match(r"dish_(\d{3})(?:-(\d{3}))?\.(png|jpe?g|webp)$", name)
            if not m: continue
            key = f"dish/{name}"
            if man.get(key) == fid: continue
            im = Image.open(io.BytesIO(get(f"https://lh3.googleusercontent.com/d/{fid}=w2048"))).convert("RGB")
            a = int(m.group(1)); b = int(m.group(2) or a)
            if b == a:
                dish_save(im, a)
            else:  # 2×2の格子:左上→右上→左下→右下
                W, H = im.size; pad = 0.03
                for k, n in enumerate(range(a, b + 1)):
                    x, y = k % 2, k // 2
                    box = (int(W * (x / 2 + pad / 2)), int(H * (y / 2 + pad / 2)), int(W * ((x + 1) / 2 - pad / 2)), int(H * ((y + 1) / 2 - pad / 2)))
                    dish_save(im.crop(box), n)
            man[key] = fid; print("料理の絵", name)
    except Exception as e:
        print("料理の絵を取り出せない", e)
    for f in os.listdir("img/dish"):
        man.setdefault(f"img/dish/{f}", "local")
    json.dump(man, open(man_path, "w"), ensure_ascii=False, indent=0, sort_keys=True)
    have = {}
    for p in man:
        if p.count("/") != 2: continue
        k, n = p.split("/")[1], int(p.split("/")[2].split(".")[0])
        if os.path.exists(p): have.setdefault(n, []).append(k)
    open("data/images.js", "w").write("window.IMAGES=" + json.dumps({str(k): sorted(v) for k, v in sorted(have.items())}, separators=(",", ":")) + ";\n")
    print("そろった絵", ok, "枚")

main()
