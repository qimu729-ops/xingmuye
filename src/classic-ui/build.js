/* Usage: node src/classic-ui/build.js Classic33.zip [output.mcpack]
 * The archive is checked before parsing. Only the pinned upstream zip is accepted.
 */
const fs = require('node:fs');
const z = require('node:zlib');
const assert = require('node:assert/strict');
const sha = bytes => require('node:crypto').createHash('sha256').update(bytes).digest('hex');
const source = fs.readFileSync(process.argv[2]);
assert.equal(sha(source), '70e37d07cb34e0e1976b48d608b769af568a3f8d31c161da7ebb5e9caa9348e5', 'Unexpected upstream archive');
function zip(b){let p=b.lastIndexOf(Buffer.from('504b0506','hex')),N=b.readUInt16LE(p+10),a=Object.create(null);p=b.readUInt32LE(p+16);
for(let i=0;i<N;i++){let u=k=>b.readUInt16LE(p+k),v=k=>b.readUInt32LE(p+k),s=b.subarray(p+46,p+46+u(28)).toString().replaceAll('\\','/'),l=v(42),o=l+30+b.readUInt16LE(l+26)+b.readUInt16LE(l+28),d=b.subarray(o,o+v(20)),m=u(10),crc=v(16);let size=v(24);p+=46+u(28)+u(30)+u(32);if(!s.endsWith('/')){if(a[s]||![0,8].includes(m)||/�|(^|\/)\.\.(\/|$)|^\/|:/.test(s))throw Error(s);a[s]={d,m,size,crc,read:()=>m?z.inflateRawSync(d):d}}}
return a}

function pack(entries){
let chunks=[],cd=[],off=0,cs=0;
for(let [key,{d,m,size,crc}] of entries){
let n=Buffer.from(key),h=Buffer.alloc(30),c=Buffer.alloc(46);
h.writeUInt32LE(0x04034b50);h.writeUInt16LE(20,4);h.writeUInt16LE(2048,6);h.writeUInt16LE(m,8);h.writeUInt16LE(0x5d9f,12);h.writeUInt32LE(crc,14);h.writeUInt32LE(d.length,18);h.writeUInt32LE(size,22);h.writeUInt16LE(n.length,26);
c.writeUInt32LE(0x02014b50);c.writeUInt16LE(20,4);h.copy(c,6,4);c.writeUInt32LE(off,42);
chunks.push(h,n,d);cd.push(c,n);cs+=46+n.length;off+=30+n.length+d.length
}
let e=Buffer.alloc(22);e.writeUInt32LE(0x06054b50);e.writeUInt16LE(entries.length,8);e.writeUInt16LE(entries.length,10);e.writeUInt32LE(cs,12);e.writeUInt32LE(off,16);return Buffer.concat([...chunks,...cd,e])
}

const cp=zip(source),items=Object.entries(cp).filter(([k])=>k.includes('/resource_packs/CustomUIRSP/')).map(([k,v])=>[k.split('/CustomUIRSP/')[1],v]);assert.equal(items.length,19);
const stored=d=>({m:0,size:d.length,d,crc:z.crc32(d)});
items.push(['LICENSE',stored(Object.entries(cp).find(([k])=>k.endsWith('/LICENSE'))[1].read())],['SOURCE.txt',stored(Buffer.from('Classic UI by KRUNCH SHooT, GPL-3.0. Original pack files unchanged. Source: https://github.com/DryanFTH/CustomServerUI/tree/0b6a60aef8413cb71b3388c601a5d666c4c96c0b/resource_packs/CustomUIRSP'))]);
const ui=pack(items);
const digest = sha(ui);
assert.equal(digest, '09df3ce0308c6f3bb1549cabd3e814ca9cb5452dd9caa8d8d5cad0162f92ed51');
const target = process.argv[3] || 'XMY-ClassicUI-2.1.0.mcpack';
if (fs.existsSync(target)) assert.equal(sha(fs.readFileSync(target)), digest, 'Refusing to overwrite a different file');
else fs.writeFileSync(target, ui, {flag:'wx'});
console.log(target, digest);
