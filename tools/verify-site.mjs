// Static validation, with no external dependencies.
import {readFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const html=readFileSync('index.html','utf8'),css=readFileSync('assets/css/style.css','utf8'),origin='https://rochamarmores.com.br/';
for(const file of ['index.html','404.html','robots.txt','sitemap.xml','.nojekyll','assets/vendor/three.min.js','assets/js/texture-data.js'])assert(existsSync(file.split(/[?#]/)[0]),file);
for(const [,file] of html.matchAll(/(?:src|href|data-image)="(assets\/[^"]+)"/g))assert(existsSync(file.split(/[?#]/)[0]),file);
for(const [,file] of css.matchAll(/url\(['"]?\.\.\/([^'")]+)['"]?\)/g))assert(existsSync('assets/'+file),file);
assert.equal((html.match(/<h1\b/g)||[]).length,1,'One H1');
assert(html.includes('lang="pt-BR"'));assert(html.includes('rel="canonical" href="'+origin+'"'));assert(html.includes('property="og:image"'));
assert(readFileSync('sitemap.xml','utf8').includes('<loc>'+origin+'</loc>'));assert(readFileSync('robots.txt','utf8').includes(origin+'sitemap.xml'));
const ld=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);assert.equal(ld['@graph'].filter(x=>x['@type']==='LocalBusiness').length,2);
assert.equal((html.match(/data-wood=/g)||[]).length,4);assert.equal((html.match(/data-stone=/g)||[]).length,4);assert.equal((html.match(/class="project(?: wide)?"/g)||[]).length,10);
for(const file of ['assets/js/app.js','assets/js/studio.js'])execFileSync(process.execPath,['--check',file],{stdio:'inherit'});
console.log('OK: arquivos, caminhos, HTML, SEO, 10 projetos e 16 combinações.');
