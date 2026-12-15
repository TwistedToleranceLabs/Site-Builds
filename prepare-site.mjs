#!/usr/bin/env node
// Assemble a production copy of one static site. Source previews are left intact.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const [input,destination,address,clientKey=process.env.PF_SITE_KEY] = process.argv.slice(2);
if(!input || !destination || !address || !/^pfl_[a-zA-Z0-9_-]{24}$/.test(clientKey||'')){
  throw Error('Usage: node prepare-site.mjs <published-files-folder> <new-output-folder> <live-https-origin> <public-site-key>');
}
const source=fs.realpathSync(input),target=path.resolve(destination);
const url=new URL(address);
if(url.protocol!=='https:'||url.port||url.username||url.password||url.pathname!=='/'||url.search||url.hash||
   /(^|\.)(localhost|local|test|invalid|palacefacet\.com|chatgpt\.site)$/.test(url.hostname))throw Error('Provide the final HTTPS origin, including www if used.');
if(fs.existsSync(target)||target.startsWith(source+path.sep)||source===path.dirname(fileURLToPath(import.meta.url)))throw Error('Choose a single site and a new output directory outside its source.');
const html=[],assets=[];
function walk(dir){
  for(const item of fs.readdirSync(dir,{withFileTypes:true})){
    const name=item.name,filename=path.join(dir,name);
    if(item.isSymbolicLink())throw Error('Remove symbolic links from the deployable files.');
    if((name.startsWith('.')&&name!=='.well-known')||['node_modules','__pycache__'].includes(name))continue;
    if(item.isDirectory()){walk(filename);continue;}
    const rel=path.relative(source,filename).split(path.sep).join('/');
    if(/\.(pem|key|p12|env|log|sqlite|ps1|cjs|md|py|bak|zip)$/i.test(name)||/^(package(-lock)?\.json|credentials.*|secrets.*)$/i.test(name))continue;
    if(/\.html?$/i.test(rel))html.push(rel);else assets.push(rel);
  }
}
walk(source);
if(!html.includes('index.html') || html.length>500)throw Error('Provide one static website with index.html and up to 500 pages.');
const pageFile=path.join(source,'.pf-pages.json');
const pageMap=new Map(fs.existsSync(pageFile)?Object.entries(JSON.parse(fs.readFileSync(pageFile,'utf8'))):[]);
const prior=[...pageMap.values()];
if(prior.some(x=>!Number.isInteger(x)||x<1||x>500)||new Set(prior).size!==prior.length)throw Error('Invalid page map.');
let last=Math.max(0,...prior);
const compiled=new Map();
const script='https://www.palacefacet.com/shared/client-analytics.js';
for(const rel of html.sort((a,b)=>a==='index.html'?-1:b==='index.html'?1:a.localeCompare(b))){
  const body=fs.readFileSync(path.join(source,rel),'utf8');
  if(!/<\/head\s*>/i.test(body)||/data-pf-preview\b|<meta\b[^>]*\bnoindex\b/i.test(body))throw Error(rel+' is missing a head or is still marked as a private preview. Review the production copy.');
  if(/<script\b[^>]*\b(?:client-analytics|t)\.js(?:[?#"'\s>])|BigDawgAnalyticsConfig|analytics-config-[\da-f]+\.js/i.test(body))throw Error(rel+' already has a tracker. Check its workspace before publishing.');
  if(!pageMap.has(rel))pageMap.set(rel,++last);
  if(last>500)throw Error('Too many assigned pages. Review the page map.');
  const tag='<script defer src="'+script+'" data-k="'+clientKey+'" data-pf-origin="'+url.origin+'" data-pf-page="'+pageMap.get(rel)+'"></script>';
  compiled.set(rel,body.replace(/<\/head\s*>/i,tag+'\n</head>'));
}
fs.mkdirSync(target,{recursive:true});
for(const rel of [...html,...assets]){
  const to=path.join(target,rel);
  fs.mkdirSync(path.dirname(to),{recursive:true});
  if(compiled.has(rel))fs.writeFileSync(to,compiled.get(rel));else fs.copyFileSync(path.join(source,rel),to);
}
fs.writeFileSync(pageFile,JSON.stringify(Object.fromEntries(pageMap),null,2)+'\n');
console.log('Prepared '+html.length+' pages for '+url.origin+'. Verify the client portal and domain in Command Center before publishing.');
