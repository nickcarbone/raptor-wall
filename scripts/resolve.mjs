import { readFile, writeFile } from 'node:fs/promises';

const SEED = new URL('../streams.json', import.meta.url);
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

const list = JSON.parse(await readFile(SEED, 'utf8'));
const out = [];

for(const item of list){
  try{
    const res = await fetch(`https://ntvs.cx/watch/raptor/${item.id}`, {
      headers: { 'user-agent': UA, accept: 'text/html' }
    });
    const html = await res.text();
    const tok = html.match(/"embedUrl"\s*:\s*"\\?\/embed\?t=([^"\\]+)/);
    const title = html.match(/<title>([^<]+)<\/title>/i);
    if(!tok) throw new Error('no token (HTTP ' + res.status + ')');
    out.push({
      id: item.id,
      title: title ? title[1].replace(/\s*[-|]\s*Watch.*$/i, '').trim() : item.title,
      category: item.category || '',
      url: item.url || `https://ntvs.cx/watch/raptor/${item.id}`,
      embed: 'https://ntvs.cx/embed?t=' + tok[1]
    });
    console.log('ok', item.id);
  }catch(e){
    console.log('keep', item.id, '-', e.message);
    out.push(item);
  }
  await new Promise(r => setTimeout(r, 800));
}

await writeFile(SEED, JSON.stringify(out, null, 2) + '\n');
