"""Build an offline overlay only. Inputs are never edited."""
import hashlib
import json
import re
import sys
import zipfile
from pathlib import Path

FD = "fc6711a2f50be258a7ea024e28c214908e52719c7ab05f89729190a0d540034c"
UI = "09df3ce0308c6f3bb1549cabd3e814ca9cb5452dd9caa8d8d5cad0162f92ed51"
UUID = "9cce3485-f865-4b31-b181-f9a4a398e821"
SCRIPT = Path("behavior_packs/FarmersDelight_BP/scripts/main.js")
STACK = Path("world_resource_packs.json")
RP = Path("resource_packs/ClassicUI_XMY")
FORM = Path("ui/server_form.json")
DRINK = "b1f86bf291c25fcc929982c605bb45e4cbc52958578c4c435628541a9c319073"


def digest(data):
    return hashlib.sha256(data).hexdigest()


def require(ok, message):
    if not ok:
        raise ValueError(message)


def silence(data):
    if digest(data) == "278df6d996c401791e9f24213c8c0b62a3b0d0f482bf98d9ab7c2b3c5df2ddf2":
        return data
    require(digest(data) == FD, "Unexpected FD script. Review the local diff first.")
    start = data.index(b"    firstJoin.show(player).then(")
    end = data.index(b"\n}", start)
    old = data[start:end]
    require(old.count(b"installedAddons()") == 3 and old.count(b"player.sendMessage") == 10,
            "Unexpected firstJoin notification block")
    return data[:start] + b"    firstJoin.show(player)" + (b"\r" if old.endswith(b"\r") else b"") + data[end:]


def route_forms(classic, drink):
    require(digest(drink) == DRINK, "Unexpected DrinkAndMerry form")
    text = classic.decode("utf-8-sig")
    original = drink.decode("utf-8-sig")
    data = json.loads(re.sub(r"//[^\n]*", "", text[text.index("{"):]))
    other = json.loads(original[original.index("{"):])
    require(other["namespace"] == data["namespace"] == "server_form", "Wrong UI namespace")
    panel = data.pop("long_form@server_form.main_panel_no_buttons")
    router = other["long_form"]
    normal, special = router["controls"]
    common = "custom_long_form@common_dialogs.main_panel_no_buttons"
    panel["bindings"] = normal[common]["bindings"]
    require("§c§u§s§t§o§m" in panel["bindings"][1]["source_property_name"] and
            special[common]["$child_control"] == "server_form.category_panel_main", "Unexpected recipe routing")
    router["controls"][0] = {"xmy_classic@server_form.main_panel_no_buttons": panel}
    data["long_form"] = router
    for key in ("category_panel_main", "category_scrolling_content", "items_scrolling_content",
                "category_buttons_panel", "items_buttons_panel", "category_button_main",
                "category_button", "item_button"):
        require(key not in data, "UI name collision")
        data[key] = other[key]
    body = json.dumps(data, ensure_ascii=False, indent=2)
    defs = {k.split("@")[0] for k in data}
    require(set(re.findall(r"server_form\.([\w]+)", body)) <= defs, "Unresolved UI control")
    return (text[:text.index("{")] + original[:original.index("{")] +
            "// XMY R38C: preserve the DrinkAndMerry recipe selector.\n" + body + "\n").encode()


def stage(world, pack, out):
    require(out != world and world not in out.parents, "Output must be outside the world")
    patched = silence((world / SCRIPT).read_bytes())
    stack = json.loads((world / STACK).read_text(encoding="utf-8-sig"))
    require(isinstance(stack, list) and len(stack) == 10, "Review current RP stack")
    ids = {entry["pack_id"].lower() for entry in stack}
    require(len(ids) == 10 and UUID not in ids and not (world / RP).exists(), "Duplicate RP")
    forms = list((world / "resource_packs").glob("*/ui/server_form.json"))
    require(len(forms) == 1 and forms[0].parent.parent.name == "DrinkAndMerry_RP",
            "Need complete pack copy with exactly the known DrinkAndMerry form")
    drink = forms[0].read_bytes()
    for file in (world / "resource_packs").glob("*/manifest.json"):
        require(UUID not in file.read_text(encoding="utf-8-sig").lower(), "Classic UI already present")
    with pack.open("rb") as handle:
        require(digest(handle.read()) == UI, "Unexpected Classic UI package")
        handle.seek(0)
        with zipfile.ZipFile(handle) as archive:
            header = json.loads(archive.read("manifest.json"))["header"]
            require(header["uuid"] == UUID and header["version"] == [2, 1, 0], "Wrong UI")
            require(archive.testzip() is None and "ui/server_form.json" in archive.namelist(), "Invalid UI")
            routed = route_forms(archive.read(FORM.as_posix()), drink)
            out.mkdir(parents=True, exist_ok=False)
            archive.extractall(out / RP)
            (out / RP / FORM).write_bytes(routed)
    print("Staged Classic UI form SHA256", digest(routed))
    print("Before using this overlay, back up and relocate the original DrinkAndMerry form outside the pack tree.")
    stack.insert(0, {"pack_id": UUID, "version": header["version"]})
    (out / STACK).write_text(json.dumps(stack, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (out / SCRIPT).parent.mkdir(parents=True)
    (out / SCRIPT).write_bytes(patched)
    print("Staged only. BP script SHA256", digest(patched))


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit("Usage: python r38_stage.py WORLD_COPY CLASSIC_MCPACK NEW_OVERLAY or --fd-only WORLD_COPY NEW_OVERLAY")
    if sys.argv[1] == "--fd-only":
        world, out = (Path(arg).resolve() for arg in sys.argv[2:])
        require(out != world and world not in out.parents, "Output must be outside the world")
        patched = silence((world / SCRIPT).read_bytes())
        out.mkdir(parents=True, exist_ok=False)
        (out / SCRIPT).parent.mkdir(parents=True)
        (out / SCRIPT).write_bytes(patched)
        print("FD only", digest(patched))
    else:
        stage(*(Path(arg).resolve() for arg in sys.argv[1:]))
