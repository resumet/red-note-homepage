"""페이지에 쓰인 글자만 담은 Pretendard 서브셋 폰트를 다시 만듭니다.

문구(index.html, stay.html, beauty.html, src/data.js)를 바꿔 새 한글 글자가 생기면 실행하세요.
    pip install fonttools brotli
    python scripts/subset-font.py
"""
import pathlib
import string
import subprocess
import sys
import tempfile
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC_URL = "https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/woff2/PretendardVariable.woff2"
OUT = ROOT / "public" / "fonts" / "pretendard-subset.woff2"

text = "".join((ROOT / f).read_text(encoding="utf-8") for f in ["index.html", "stay.html", "beauty.html", "src/data.js", "src/main.js"])
chars = set(text) | set(string.printable) | set("0123456789,.%+→←·—–‘’“”…♡★☆")
keep = "".join(sorted(c for c in chars if ord(c) >= 32))

with tempfile.TemporaryDirectory() as tmp:
    src = pathlib.Path(tmp) / "PretendardVariable.woff2"
    txt = pathlib.Path(tmp) / "chars.txt"
    urllib.request.urlretrieve(SRC_URL, src)
    txt.write_text(keep, encoding="utf-8")
    subprocess.run([sys.executable, "-m", "fontTools.subset", str(src), f"--text-file={txt}",
                    "--flavor=woff2", "--layout-features=*", f"--output-file={OUT}"], check=True)

print(f"{OUT.relative_to(ROOT)}: {OUT.stat().st_size // 1024}KB, {len(keep)} chars")
