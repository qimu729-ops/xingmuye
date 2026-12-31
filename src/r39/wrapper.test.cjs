'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(process.argv[2], 'lib/GMLIB_API-JS.js'), 'utf8');
const removed = ['unregisterRecipe','setCustomPackPath','registerCustomShapelessRecipe',
    ...['Shaped','Shapeless','Furnace','BrewingMix','BrewingContainer','SmithingTransform','SmithingTrim','StoneCutter'].map(n=>'register'+n+'Recipe')];
const calls = [], bound = [];
const env = {module:{exports:{}},ll:{imports(ns,name) {
    assert(!removed.includes(name),name);
    bound.push(ns+'.'+name);
    return (...args)=>{calls.push([name,...args]);return name;};
}}};
for (const type of ['Player','Entity','Block','Container','Item']) env['LLSE_'+type]=class {};
vm.runInNewContext(source+'\n;globalThis.testApi=GMLIB_API;',env,{timeout:3000});
for (const name of removed) assert.throws(()=>env.testApi[name](),/XMY B1 unsupported/);
for (const name of ['getAllPlayerInfo','getAllPlayerUuids','hasPlayerNbt','getPlayerNbt','setPlayerNbt','deletePlayerNbt','createFloatingText','getEntityNameTag','registerCustomShapedRecipe']) {
    assert.equal(env.testApi[name]('fixture'),name);
    assert.deepEqual(calls.at(-1),[name,'fixture']);
}
assert.equal(env.module.exports.UserCache.getAllPlayerInfo(),'getAllPlayerInfo');
assert.throws(()=>env.module.exports.Minecraft.setCustomPackPath('fixture'),/XMY B1 unsupported/);
console.log('Mock wrapper OK',bound.length,'bindings,',removed.length,'disabled');
