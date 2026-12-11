"""Builds references/library.html from library.src.html, scroll.css and scroll.js, so each has one source.
python3 scripts/build-library.py   (run from the skill's folder)"""
import pathlib
ref = pathlib.Path(__file__).resolve().parent.parent / "references"
page = (ref / "library.src.html").read_text().replace("/*BASE*/", (ref / "scroll.css").read_text().strip()).replace("/*BASEJS*/", (ref / "scroll.js").read_text().strip())
(ref / "library.html").write_text(page)
print("wrote", ref / "library.html", len(page), "bytes")
