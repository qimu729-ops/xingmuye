"""Build a five-file overlay from two read-only XP Furniture 1.0.48 directories."""
import hashlib
import json
from pathlib import Path
import re
import sys

EN = {
    "BP": "0ad53fadeead6fa623249274eb230d746940583a40e8c3d389b527e71c3c617a",
    "RP": "e5f3a517ccc923e68bfa597d8a4dcca88ad3c28c181b0c66e81955ee73485f21",
}
JS = "96df0f47bc12cb2b468d3186f1835347027f2412a14b85d8fc72d1b4abc90e62"
LABELS = {
    "Settings": "家具设置",
    "Enable Furniture Merchant": "启用家具商人",
    "Enable Butterflies & Moths": "启用蝴蝶与飞蛾",
    "Skip night with one player sleeping": "一人入睡即可跳过夜晚",
    "Enable Falling Leaves Particles": "显示落叶粒子",
    "Events": "节日活动",
    "Automatic": "自动",
    "Christmas": "圣诞节",
    "Halloween": "万圣节",
}


def read_checked(path, expected):
    data = path.read_bytes()
    if hashlib.sha256(data).hexdigest() != expected:
        raise ValueError(f"Unexpected version or local edits: {path.name}")
    return data.decode("utf-8")


def entries(text):
    result = {}
    for line in text.splitlines():
        key, sep, value = line.partition("##")[0].partition("=")
        if not sep or key == "contentKey":
            continue
        if key in result or not value.strip():
            raise ValueError(f"Duplicate or empty: {key}")
        result[key] = value.strip()
    return result


def stage(bp, rp, out):
    if any(root == out or root in out.parents for root in (bp, rp)):
        raise ValueError("Choose a new directory outside both packs")
    zh = entries(Path(__file__).with_name("furniture_zh_CN.lang").read_text(encoding="utf-8"))
    if len(zh) != 2103:
        raise ValueError("Incomplete translation")
    files = {}
    for side, root in (("BP", bp), ("RP", rp)):
        texts = root / "texts"
        source = entries(read_checked(texts / "en_US.lang", EN[side]))
        if (side == "RP" and source.keys() != zh.keys()) or len(source) != (2 if side == "BP" else 2103):
            raise ValueError("Language keys do not match")
        languages = json.loads((texts / "languages.json").read_text(encoding="utf-8-sig"))
        if "zh_CN" in languages or (texts / "zh_CN.lang").exists():
            raise ValueError("Chinese locale already present, review it first")
        languages.append("zh_CN")
        files[f"{side}/texts/languages.json"] = json.dumps(languages) + "\n"
        for key, value in source.items():
            tokens = r"%[s12]|:_input_key\.jump:"
            if re.findall(tokens, value) != re.findall(tokens, zh[key]):
                raise ValueError(f"Placeholder mismatch: {key}")
        files[f"{side}/texts/zh_CN.lang"] = "".join(f"{k}={zh[k]}\n" for k in source)
    script = read_checked(bp / "scripts/main.js", JS)
    start = script.index('.title("Settings")')
    end = script.index(".show(", start)
    settings = script[start:end]
    for label, translation in LABELS.items():
        token = json.dumps(label)
        if settings.count(token) != 1:
            raise ValueError(label)
        settings = settings.replace(token, json.dumps(translation, ensure_ascii=False))
    files["BP/scripts/main.js"] = script[:start] + settings + script[end:]
    out.mkdir(parents=True, exist_ok=False)
    for name, text in files.items():
        dest = out / name
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(text.encode("utf-8"))
        print(name, hashlib.sha256(dest.read_bytes()).hexdigest())


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit("Usage: python r38_furniture.py Furniture_BP Furniture_RP NEW_OVERLAY")
    stage(*(Path(arg).resolve() for arg in sys.argv[1:]))
