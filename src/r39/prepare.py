"""Apply the XMY B1 source delta only to a clean, pinned LRCA checkout."""
import json
import re
import subprocess
import sys
from pathlib import Path

UPSTREAM = "4fa22e0cb324763a7cf2f559537785d885e0b141"
root = Path(sys.argv[1]).resolve()
def git(*args):
    return subprocess.check_output(["git", "-C", str(root), *args], text=True).strip()

if git("rev-parse", "HEAD") != UPSTREAM or git("status", "--porcelain"):
    raise SystemExit("Expected clean official LRCA v1.13.0")
def read(name):
    return (root / name).read_text(encoding="utf-8")
def write(name, body):
    (root / name).write_bytes(body.encode("utf-8"))

def cut(name, ranges):
    lines = read(name).splitlines(keepends=True)
    for start, end in reversed(ranges):
        del lines[start - 1:end]
    write(name, "".join(lines))

def exports():
    return sorted(re.findall(r'RemoteCall::exportAs\(\s*"([^"]+)",\s*"([^"]+)"',
                  "\n".join(read(p) for p in (root / "src").glob("*.cpp"))))

before = exports()
cut("src/Global.h", [(5,5),(126,129),(135,135)])
cut("src/Entry.cpp", [(12,12)])
cut("src/LegacyModApi.cpp", [(3,16),(18,152)])
cut("src/CompatibilityApi.cpp", [(16,21),(985,996)])
removed = set(before) - set(exports())
expected = {("GMLib_ModAPI", "register" + kind + "Recipe") for kind in
            "Shaped Shapeless Furnace BrewingMix BrewingContainer SmithingTransform SmithingTrim StoneCutter".split()}
expected.update(("GMLIB_API", name) for name in ("unregisterRecipe", "registerCustomShapelessRecipe", "setCustomPackPath"))
if removed != expected or len(before) - len(exports()) != 11:
    raise ValueError(removed)
print("Literal export sites:", len(before), "->", len(exports()), "removed:", sorted(removed))
for file in (root / "src").glob("*.*"):
    if re.search(r'CustomRecipeRegistry|ICustomRecipe|AddonsLoader|<modapi/|using namespace modapi',read(file)):
        raise ValueError(file)

js = "lib/GMLIB_API-JS.js"
s = read(js)
for ns, name in sorted(removed):
    token = f'll.imports("{ns}", "{name}")'
    if s.count(token) != 1:
        raise ValueError(name)
    s = s.replace(token, '(() => { throw new Error("XMY B1 unsupported: ' + name + '"); })')
write(js, s)

x = read("xmake.lua").replace("26.51.*","26.60.14").replace("0.17.0","0.18.0")
x = x.replace('"gmlib 26.51.0", "modapi 26.51.0"', '"gmlib 26.60.0"')
x = x.replace('add_requires("legacyremotecall")','add_requires("legacyremotecall 0.23.0")')
x = x.replace('        "modapi",\n','')
if "modapi" in x.lower() or "26.51" in x:
    raise ValueError(x)
write("xmake.lua", x)
manifest = json.loads(read("manifest.json"))
manifest["dependencies"] = [d for d in manifest["dependencies"] if d["name"] != "ModAPI"]
manifest["description"] = "XMY B1 experimental build based on LRCA 1.13.0"
tooth = json.loads(read("tooth.json"))
deps = tooth["variants"][0]["dependencies"]
del deps["github.com/GroupMountain/ModAPI-Release"]
deps.update({"github.com/LiteLDev/LeviLamina":"26.60.14",
             "github.com/GroupMountain/GMLIB-Release":"26.60.0",
             "github.com/LiteLDev/iListenAttentively":"0.18.0"})
tooth["version"] = "1.13.0-xmy.b1"
for name, data in [("manifest.json",manifest),("tooth.json",tooth)]:
    write(name, json.dumps(data,indent=4)+"\n")
print("Patch checks passed")

# LL 26.60.14 supplies ItemInstance() and no longer declares the copy ctor.
cut("src/McDefinitions.cpp", [(3,10)])
compat = "src/CompatibilityApi.cpp"
s = read(compat)
start = s.index("            std::vector<Recipes::Type> types;")
end = s.index("            auto tmp", start)
s = s[:start] + """            // RecipeIngredient owns a descriptor. Never move or copy its storage.
            std::vector<Recipes::Type> types(ingredients.size());
            for (size_t i = 0; i < ingredients.size(); ++i) {
                auto& type = types[i];
                auto& ingredient = type.mIngredient.get();
                static_cast<ItemDescriptor&>(ingredient) = ItemDescriptor(ingredients[i], 0);
                ingredient.mStackSize = 1;
                type.mItem = const_cast<Item*>(ingredient.getItem());
                type.mBlock = ingredient.getBlock();
                type.mC = static_cast<char>('A' + i);
            }
""" + s[end:]
write(compat, '#include "Global.h"\n#include <mc/world/item/Item.h>\n' + s.split("\n",1)[1])
decl = "lib/GMLIB_API-JS.d.ts"
s = read(decl)
for _, name in sorted(removed):
    token = "    static " + name + "("
    if s.count(token) != 1:
        raise ValueError(name)
    s = s.replace(token, "    /** @deprecated Unavailable in XMY B1. Throws on use. */\n" + token)
write(decl, s)

# The upstream modpacker falls back to 0.0.0 for a detached shallow checkout.
version = "1.13.0+xmy.b1"
manifest["version"] = version
write("manifest.json", json.dumps(manifest, indent=4)+"\n")
header = read("src/Global.h").replace("LIB_VERSION_MINOR    8","LIB_VERSION_MINOR    13")
write("src/Global.h",header)
write("src/Entry.cpp",read("src/Entry.cpp").replace("LegacyRemoteCallApi Loaded!", "LegacyRemoteCallApi Loaded! [XMY B1]"))
print("B1 metadata ready:",version)
