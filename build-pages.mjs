import {copyFileSync,existsSync,lstatSync,mkdirSync,readdirSync,realpathSync} from 'node:fs';
import {dirname,join,relative,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {releaseFiles} from './build.mjs';

// Export only the public file list. Never copy source, development tools or an
// arbitrary folder into the deployment. Stop if an old or linked file is found.
const root = realpathSync(fileURLToPath(new URL('./',import.meta.url)));
const input = join(root,'dist');
const output = join(root,'pages-dist');
const files = new Set(releaseFiles);
if (files.size !== releaseFiles.length) throw new Error('Duplicate public asset');
function checkFolder(folder) {
  if (lstatSync(folder).isSymbolicLink()) throw new Error('Linked output directory');
  for (const entry of readdirSync(folder,{withFileTypes:true})) {
    const path = join(folder,entry.name);
    const name = relative(output,path).split(sep).join('/');
    if (entry.isDirectory()) checkFolder(path);
    else if (!entry.isFile() || !files.has(name) || lstatSync(path).nlink !== 1)
      throw new Error('Unexpected output file. Move pages-dist aside and rebuild. Found '+name);
  }
}
if (existsSync(output)) checkFolder(output);
for(const file of files) {
  const src = join(input,file);
  const dest = join(output,file);
  if (!/^[\w-]+(?:\/[\w-]+)*(?:\.[\w-]+)?$/.test(file) ||
      !src.startsWith(input+sep) || realpathSync(src)!==src || !lstatSync(src).isFile()) {
    throw new Error('Invalid release file '+file);
  }
  mkdirSync(dirname(dest),{recursive:true});
  copyFileSync(src,dest);
}
console.log(`Cloudflare Pages export ready in pages-dist (${files.size} files).`);
