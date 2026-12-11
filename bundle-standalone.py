# -*- coding: utf-8 -*-
from pathlib import Path

PUBLIC = Path(r"D:\01.LTNC\8System-Study-Studio\public")
OUT = Path(r"d:\01.CN2-UET-K70\01.UET\Kỳ 3\Lập trình nâng cao\on-tap-bao-ve-nhom-8.html")

idx = (PUBLIC / "index.html").read_text(encoding="utf-8")
css = (PUBLIC / "styles.css").read_text(encoding="utf-8")
idx = idx.replace('<link rel="stylesheet" href="styles.css" />', f"<style>\n{css}\n</style>")

for rel in [
    "data/assets-data.js",
    "data/btl-data.js",
    "data/curriculum-data.js",
    "data/sprint-public.js",
    "data/sprint-oral.js",
    "js/state.js",
    "js/runner.js",
    "js/sprint-views.js",
    "js/views.js",
    "js/app.js",
]:
    code = (PUBLIC / rel).read_text(encoding="utf-8").replace("</script>", "<\\/script>")
    idx = idx.replace(f'<script src="{rel}"></script>', f"<script>\n{code}\n</script>")

OUT.write_text(idx, encoding="utf-8")
print(f"Synced standalone HTML: {OUT} ({OUT.stat().st_size / 1024:.1f} KB)")
