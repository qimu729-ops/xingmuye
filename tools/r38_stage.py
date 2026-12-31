"""Build an offline overlay only. Inputs are never edited."""
import hashlib
import json
import sys
import zipfile
from pathlib import Path

FD = "fc6711a2f50be258a7ea024e28c214908e52719c7ab05f89729190a0d540034c"
UI = "09df3ce0308c6f3bb1549cabd3e814ca9cb5452dd9caa8d8d5cad0162f92ed51"
UUID = "9cce3485-f865-4b31-b181-f9a4a398e821"
SCRIPT = Path("behavior_packs/FarmersDelight_BP/scripts/main.js")
STACK = Path("world_resource_packs.json")
RP = Path("resource_packs/ClassicUI_XMY")


def digest(data):
    return hashlib.sha256(data).hexdigest()


def require(ok, message):
    if not ok:
        raise ValueError(message)


def silence(data):
    require(digest(data) == FD, "Unexpected FD script. Review the local diff first.")
    start = data.index(b"    firstJoin.show(player).then(")
    end = data.index(b"\n}", start)
    old = data[start:end]
    require(old.count(b"installedAddons()") == 3 and old.count(b"player.sendMessage") == 10,
            "Unexpected firstJoin notification block")
    return data[:start] + b"    firstJoin.show(player)" + (b"\r" if old.endswith(b"\r") else b"") + data[end:]


def stage(world, pack, out):
    require(out != world and world not in out.parents, "Output must be outside the world")
    patched = silence((world / SCRIPT).read_bytes())
    stack = json.loads((world / STACK).read_text(encoding="utf-8-sig"))
    require(isinstance(stack, list) and len(stack) == 10, "Review current RP stack")
    ids = {entry["pack_id"].lower() for entry in stack}
    require(len(ids) == 10 and UUID not in ids and not (world / RP).exists(), "Duplicate RP")
    for file in (world / "resource_packs").glob("*/manifest.json"):
        require(UUID not in file.read_text(encoding="utf-8-sig").lower(), "Classic UI already present")
    with pack.open("rb") as handle:
        require(digest(handle.read()) == UI, "Unexpected Classic UI package")
        handle.seek(0)
        with zipfile.ZipFile(handle) as archive:
            header = json.loads(archive.read("manifest.json"))["header"]
            require(header["uuid"] == UUID and header["version"] == [2, 1, 0], "Wrong UI")
            require(archive.testzip() is None and "ui/server_form.json" in archive.namelist(), "Invalid UI")
            out.mkdir(parents=True, exist_ok=False)
            archive.extractall(out / RP)
    stack.insert(0, {"pack_id": UUID, "version": header["version"]})
    (out / STACK).write_text(json.dumps(stack, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (out / SCRIPT).parent.mkdir(parents=True)
    (out / SCRIPT).write_bytes(patched)
    print("Staged only. BP script SHA256", digest(patched))


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit("Usage: python r38_stage.py WORLD_COPY CLASSIC_MCPACK NEW_OVERLAY")
    stage(*(Path(arg).resolve() for arg in sys.argv[1:]))
