const fs=require('node:fs'), path=require('node:path');
const file=path.resolve('src/components/tiraz/Collection.jsx');
if(!fs.existsSync(file)) throw Error('Open the Aryam-Merged project root containing src first.');
const original=fs.readFileSync(file,'utf8');
if(original.includes('aryamAccessoryGroup')) {console.log('Already installed');process.exit(0)}
let src=original;
function change(re,value){
 if(!re.test(src))throw Error('Different Collection.jsx version. No changes made. Send Collection.jsx for adaptation.');
 src=src.replace(re,value)
}
change(/const\s+setCategory\s*=\s*value\s*=>\s*navigate\(/,`const aryamAccessoryGroup = [
    ["Accessories", t("All", "الكل")],
    ["Bags", t("Bags", "شنط")],
    ["Scarves", t("Scarves", "أوشحة")],
    ["AccessoriesOnly", t("Accessories", "إكسسوارات")],
  ];
  const groupActive = aryamAccessoryGroup.some(([id]) => id === category);
  const matchesCategory = item => {
    if (!category) return true;
    if (category === "Accessories") return ["Accessories","Bags","Scarves"].includes(item);
    return item === (category === "AccessoriesOnly" ? "Accessories" : category);
  };
  const setCategory = value => navigate(`);
change(/\(\s*!category\s*\|\|\s*p\.category\s*===\s*category\s*\)/,'matchesCategory(p.category)');
change(/<div className="ary-filters">/,`{groupActive && <div role="group" aria-label={t("Product type","نوع المنتج")} style={{display:"flex",flexWrap:"wrap",justifyContent:"center",gap:10,marginBottom:22}}>
          {aryamAccessoryGroup.map(([id,label])=><button type="button" key={id}
            aria-pressed={category===id} onClick={()=>setCategory(id)}
            style={{border:"1px solid #782339",borderRadius:24,padding:"9px 24px",cursor:"pointer",font:"inherit",background:category===id?"#782339":"#fffaf4",color:category===id?"#fffaf4":"#782339"}}>{label}</button>)}
        </div>}
        <div className="ary-filters">`);
change(/<select value=\{category\}/,'<select value={groupActive ? "Accessories" : category}');
change(/\{categories\.map\(c=>\s*<option key=\{c.name\} value=\{c.name\}>\{c.name\}<\/option>\)\}/,`{categories.filter(c=>!["Bags","Scarves","Accessories"].includes(c.name)).map(c=><option key={c.name} value={c.name}>{c.name}</option>)}
<option value="Accessories">{t("Bags, scarves & accessories","الشنط والأوشحة والإكسسوارات")}</option>`);
src=src.replaceAll('ابحثي عن ثوب','ابحثي عن منتج').replaceAll('بحث الأثواب','بحث المنتجات').replaceAll('Search dresses','Search products').replaceAll('لا توجد أثواب مطابقة','لا توجد منتجات مطابقة').replaceAll('No matching dresses','No matching products');
let parser;
try {parser=require(require.resolve('@babel/parser',{paths:[process.cwd()]}))}catch{}
if(parser)parser.parse(src,{sourceType:'module',plugins:['jsx']});
const backup=file+'.'+Date.now()+'.bak';
fs.copyFileSync(file,backup,fs.constants.COPYFILE_EXCL);
fs.writeFileSync(file,src);
console.log('Installed. Backup: '+backup);
