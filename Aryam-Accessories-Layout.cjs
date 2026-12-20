const fs = require('node:fs');
const file='src/components/tiraz/Collection.jsx';
if(!fs.existsSync(file)) throw Error('Open a terminal in Aryam-Merged beside src.');
let src=fs.readFileSync(file,'utf8');
if(src.includes('/* accessories-intro */')){console.log('Already installed');process.exit(0)}
function stop(){throw Error('Different Collection.jsx. Nothing changed. Send your current Collection.jsx.')}
if(!src.includes('/* accessory-filter-visibility */')||!src.includes('const groupActive'))stop();
function edit(re,fn){if(!re.test(src))stop();src=src.replace(re,fn)}
edit(/<h1>\s*\{t\([^{}]*\)\}\s*<\/h1>\s*<p>\s*\{t\([^{}]*\)\}\s*<\/p>/,old=>`{/* accessories-intro */}
        {groupActive ? (
          <>
            <h1>{t("Details that complete your story.", "تفاصيل تُكمِل حكايتكِ.")}</h1>
            <p>{t("Discover bags, scarves and accessories inspired by Palestinian heritage, with a modern touch to complete your look.", "اكتشفي مجموعة من الشنط والأوشحة والإكسسوارات المستوحاة من التراث الفلسطيني، بلمسة عصرية تكمّل إطلالتكِ.")}</p>
          </>
        ) : (
          <>${old}</>
        )}`);
edit(/(<p aria-live="polite">\{list.length\}[^<]*<\/p>)\s*<div className="collection-toolbar">/,(_,count)=>`{!groupActive && ${count}}
        <div className="collection-toolbar">
          {groupActive && ${count.replace('<p ','<p style={{margin:0}} ')} }`);
edit(/<p className="text-xs muted mt-6">\s*\{t\(\s*"Heritage archive[^{}]*\)\}\s*<\/p>/,old=>'{!groupActive && ('+old+')}');
src=src.replace('{t("Loading dresses...", "جاري تحميل الأثواب...")}','{groupActive ? t("Loading products...", "جارٍ تحميل المنتجات...") : t("Loading dresses...", "جاري تحميل الأثواب...")}').replace(/\{t\(\s*"Unable to load dresses[^{}]*\)\}/,m=>'{groupActive ? t("Unable to load products. Please try again.", "تعذّر تحميل المنتجات، يرجى المحاولة مرة أخرى.") : '+m.slice(1));
let parser;
try {parser=require(require.resolve('@babel/parser',{paths:[process.cwd()]}))}catch{}
if(parser)parser.parse(src,{sourceType:'module',plugins:['jsx']});
const backup=file+'.'+Date.now()+'.bak';
fs.copyFileSync(file,backup,fs.constants.COPYFILE_EXCL);
fs.writeFileSync(file,src);
console.log('Installed. Backup: '+backup);
