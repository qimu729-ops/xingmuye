"""Offline generator for XP Furniture 1.0.48. Never overwrites an existing file."""
import hashlib
import sys
from pathlib import Path

known = {
    "96df0f47bc12cb2b468d3186f1835347027f2412a14b85d8fc72d1b4abc90e62": "original",
    "bebcf41d79d6cc25d435ab5cfd5d5f03ab03ff12efc87aba98722b0ae25dae55": "R38B",
}
if len(sys.argv) != 3:
    sys.exit("python fix.py INPUT_MAIN_JS NEW_OUTPUT_JS")
raw = Path(sys.argv[1]).read_bytes()
variant = known.get(hashlib.sha256(raw).hexdigest())
if not variant:
    sys.exit("Unknown source SHA256. No changes.")
s = raw.decode("utf8")
a = s.index("P=class{static getInventoryComponent")
b = s.index(";var Z=class{static isMultiblock", a)
direction = s[s.index("static getPlayerCardinalDirection",a):s.index("static getAllPlayers",a)]
replacement = (
    "P=class{static getInventoryComponent(r){if(r?.isValid)return r.getComponent(k_.componentId)}"
    "static getEquippableComponent(r){if(r?.isValid)return r.getComponent(w_.componentId)}"
    + direction + "static getAllPlayers(){return Oo.getAllPlayers().filter(p=>p.isValid)}}"
)
s = s[:a]+replacement+s[b:]
for call in ("P.getInventoryComponent(r).container", "P.getEquippableComponent(e).getEquipment"):
    if s.count(call) != 1:
        sys.exit("Unexpected call site")
    s = s.replace(call,call.replace(").",")?."))
out = s.encode("utf8")
with Path(sys.argv[2]).open("xb") as target:
    target.write(out)
print(variant,hashlib.sha256(out).hexdigest())
