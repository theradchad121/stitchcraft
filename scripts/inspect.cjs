/* Read-only inventory of the frozen reference; no browser storage is accessed. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const raw = fs.readFileSync(path.join(root, 'legacy/StitchCraft.html'));
const html = raw.toString('utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
const context = { structuredClone }; vm.createContext(context);
vm.runInContext(scripts[0][1], context);
const E = context.StitchEngine;
const catalog = Object.fromEntries(['VERSION','BASES','FANTASIES','ROLES','ACCESSORIES','COLORS','PART_COLOR_KEYS','MONSTERS','EXPANDED_BASES','PROTOTYPES','FANTASY_META','ROLE_META','ACCESSORY_META','WING_STYLES','WINGED_BASES','STANDALONE'].map(k=>[k,E[k]]));
const inventory = {
  sha256: crypto.createHash('sha256').update(raw).digest('hex'), bytes: raw.length,
  lines: html.split('\n').length, scripts: scripts.map(s=>({bytes:Buffer.byteLength(s[1]),line:html.slice(0,s.index).split('\n').length})),
  counts: { bases:Object.keys(E.BASES).length, traits:E.FANTASIES.length, outfits:E.ROLES.length, accessories:E.ACCESSORIES.length, prototypes:Object.keys(E.PROTOTYPES).length },
  storageKeys: [...new Set(html.match(/stitchcraft\.[a-zA-Z0-9.:]+/g))],
  functions: [...html.matchAll(/(?:async )?function\s+(\w+)\s*\(/g)].map(m=>({name:m[1],line:html.slice(0,m.index).split('\n').length})),
  recordFields: [...new Set([...scripts[1][1].matchAll(/\bcurrent\??\.([a-zA-Z]\w*)/g)].map(m=>m[1]))].sort(),
  workspaceFields: [...new Set([...scripts[1][1].matchAll(/\bworkspace\??\.([a-zA-Z]\w*)/g)].map(m=>m[1]))].sort(),
  catalog
};
fs.writeFileSync(path.join(root,'docs/reference-inventory.json'),JSON.stringify(inventory,null,2)+'\n');
fs.writeFileSync(path.join(root,'docs/SOURCE_MAP.md'),'# Frozen reference source map\n\nLine numbers refer to `legacy/StitchCraft.html`. Generated from the entire file by `node scripts/inspect.cjs`. Function wrappers and inline event handlers also appear in their surrounding source modules; this index lists named declarations.\n\n| Function | Reference line |\n|---|---:|\n'+inventory.functions.map(f=>`| ${f.name} | ${f.line} |`).join('\n')+'\n');
console.log(JSON.stringify({...inventory,catalog:undefined,functions:undefined},null,2));
