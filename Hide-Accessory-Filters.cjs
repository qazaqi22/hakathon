const fs = require('node:fs');
const file = 'src/components/tiraz/Collection.jsx';
if (!fs.existsSync(file)) throw Error('Run from Aryam-Merged, beside src.');
let src = fs.readFileSync(file,'utf8');
if(src.includes('/* accessory-filter-visibility */')){console.log('Already installed');process.exit(0)}
function mismatch(){throw Error('Different Collection.jsx. Nothing changed. Send Collection.jsx for adaptation.')}
if(!src.includes('const groupActive') || !src.includes('const matchesCategory')) mismatch();
function swap(re,repl){if(!re.test(src))mismatch();src=src.replace(re,repl)}
swap(/(let\s+list\s*=\s*products\.filter\(p=>matchesCategory\(p.category\)\s*&&)([^;]+?)\);/, '$1 (groupActive || ($2)));');
swap(/(<div className="ary-filters">[\s\S]*?<\/div>\s*\{favError[\s\S]*?<\/p>\})\s*(?=<p aria-live="polite">)/,'{/* accessory-filter-visibility */}\n        {!groupActive && <>$1</>}\n        ');
swap(/(<div className="collection-toolbar">\s*)(<label>\s*\{t\("Category",\s*"الصنف"\)\}[\s\S]*?<\/select><\/label>)/,'$1{!groupActive && $2}');
let parser;
try{parser=require(require.resolve('@babel/parser',{paths:[process.cwd()]}))}catch{}
if(parser)parser.parse(src,{sourceType:'module',plugins:['jsx']});
const backup=file+'.'+Date.now()+'.bak';
fs.copyFileSync(file,backup,fs.constants.COPYFILE_EXCL);
fs.writeFileSync(file,src);
console.log('Installed. Backup: '+backup);
