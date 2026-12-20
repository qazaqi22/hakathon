import { useSearch, useNavigate } from "@tanstack/react-router";
import { API, shop } from "@/lib/shop";
import { useState, useEffect } from "react";
import { useLanguage } from "./Shell";
import { ProductGrid } from "./Products";
import "@/styles/pages/collection.css";

export function CollectionPage() {
  const { t } = useLanguage();

  const [categories,setCategories]=useState([]);
  const {category = ""} = useSearch({from:"/ready-dresses"});
  const navigate = useNavigate({from:"/ready-dresses"});
  const aryamAccessoryGroup = [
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
  const setCategory = value => navigate({search: prev => ({...prev, category:value}), replace:true});
  useEffect(()=>{fetch(`${API}/shop/categories`,{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("Categories unavailable");return r.json()}).then(setCategories).catch(console.error)},[]);
  const [sort, setSort] = useState("featured");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch(
          `${API}/products`, {cache:"no-store"}
        );

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();
        setProducts(data);

      } catch (err) {
        console.error(err);
        setError(true);

      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  const [query,setQuery]=useState(''),[fabric,setFabric]=useState(''),[color,setColor]=useState(''),[max,setMax]=useState(''),[only,setOnly]=useState(false),[favorites,setFavorites]=useState([]),[favError,setFavError]=useState('');
  useEffect(()=>{if(!only)return;const refresh=()=>shop('/favorites').then(x=>{setFavorites(x);setFavError('')}).catch(e=>setFavError(e.message));refresh();window.addEventListener('ary-favorites',refresh);return ()=>window.removeEventListener('ary-favorites',refresh)},[only]);
  let list = products.filter(p=>matchesCategory(p.category)&& (groupActive || ((!fabric||p.fabric===fabric)&&(!color||p.color===color)&&(!max||(p.price!=null&&Number(p.price)<=Number(max)))&&(!only||favorites.includes(String(p.id)))&&[p.name,p.ar,p.description,p.descriptionAr,p.category,p.fabric,p.color].join(' ').toLowerCase().includes(query.trim().toLowerCase()))));

  if (sort === "low")
    list = [...list].sort((a, b) =>
      a.price == null ? 1 : b.price == null ? -1 : a.price - b.price,
    );

  if (sort === "high")
    list = [...list].sort((a, b) =>
      a.price == null ? 1 : b.price == null ? -1 : b.price - a.price,
    );

  return (
    <>
      <div className="page-intro">
        <p className="eyebrow">
          {t("The Aryam collection", "مجموعة أريام")}
        </p>

        {/* accessories-intro */}
        {groupActive ? (
          <>
            <h1>{t("Details that complete your story.", "تفاصيل تُكمِل حكايتكِ.")}</h1>
            <p>{t("Discover bags, scarves and accessories inspired by Palestinian heritage, with a modern touch to complete your look.", "اكتشفي مجموعة من الشنط والأوشحة والإكسسوارات المستوحاة من التراث الفلسطيني، بلمسة عصرية تكمّل إطلالتكِ.")}</p>
          </>
        ) : (
          <><h1>
          {t(
            "Ready to become part of your story.",
            "جاهزة لتصبح جزءاً من حكايتكِ."
          )}
        </h1>

        <p>
          {t(
            "Explore contemporary pieces alongside a visual archive of Palestinian-inspired embroidery and dress details.",
            "اكتشفي تصاميم معاصرة إلى جانب أرشيف بصري للتطريز وتفاصيل الأثواب المستوحاة من التراث الفلسطيني.",
          )}
        </p></>
        )}
      </div>

      <section className="container pb-16">
        {groupActive && <div role="group" aria-label={t("Product type","نوع المنتج")} style={{display:"flex",flexWrap:"wrap",justifyContent:"center",gap:10,marginBottom:22}}>
          {aryamAccessoryGroup.map(([id,label])=><button type="button" key={id}
            aria-pressed={category===id} onClick={()=>setCategory(id)}
            style={{border:"1px solid #782339",borderRadius:24,padding:"9px 24px",cursor:"pointer",font:"inherit",background:category===id?"#782339":"#fffaf4",color:category===id?"#fffaf4":"#782339"}}>{label}</button>)}
        </div>}
        {/* accessory-filter-visibility */}
        {!groupActive && <><div className="ary-filters"><input type="search" aria-label={t('Search products','بحث المنتجات')} placeholder={t('Search products…','ابحثي عن منتج…')} value={query} onChange={e=>setQuery(e.target.value)}/>{[[fabric,setFabric,'fabric',t('Fabric','القماش')],[color,setColor,'color',t('Color','اللون')]].map(([v,set,k,label])=><label key={k}>{label}<select value={v} onChange={e=>set(e.target.value)}><option value="">{t('All','الكل')}</option>{[...new Set(products.map(p=>p[k]).filter(Boolean))].map(x=><option key={x}>{x}</option>)}</select></label>)}<label>{t('Maximum price ($)','أعلى سعر ($)')}<input type="number" min="0" value={max} onChange={e=>setMax(e.target.value)}/></label><button type="button" aria-pressed={only} onClick={()=>setOnly(!only)}>{only?'♥':'♡'} {t('Favorites','المفضلة')}</button><button type="button" onClick={()=>{setQuery('');setFabric('');setColor('');setMax('');setOnly(false);navigate({search:{category:''},replace:true});setSort('featured')}}>{t('Reset','إعادة ضبط')}</button></div>{favError&&only&&<p role="alert">{favError} <a href="/login">{t('Sign in','تسجيل الدخول')}</a></p>}</>}
        {!groupActive && <p aria-live="polite">{list.length} {t('results','نتيجة')}</p>}
        <div className="collection-toolbar">
          {groupActive && <p style={{margin:0}} aria-live="polite">{list.length} {t('results','نتيجة')}</p> }
          {!groupActive && <label>{t("Category", "الصنف")} <select value={groupActive ? "Accessories" : category} onChange={e=>setCategory(e.target.value)}><option value="">{t("All", "الكل")}</option>{categories.filter(c=>!["Bags","Scarves","Accessories"].includes(c.name)).map(c=><option key={c.name} value={c.name}>{c.name}</option>)}
<option value="Accessories">{t("Bags, scarves & accessories","الشنط والأوشحة والإكسسوارات")}</option></select></label>}
          <label className="text-xs muted">
            {t("Sort by price: ", "ترتيب حسب السعر: ")}

            <select
              aria-label={t("Sort by price", "ترتيب حسب السعر")}
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="featured">
                {t("Default", "الافتراضي")}
              </option>

              <option value="low">
                {t("Low to high", "من الأقل إلى الأعلى")}
              </option>

              <option value="high">
                {t("High to low", "من الأعلى إلى الأقل")}
              </option>
            </select>
          </label>
        </div>

        {loading ? (
          <p className="muted">
            {groupActive ? t("Loading products...", "جارٍ تحميل المنتجات...") : t("Loading dresses...", "جاري تحميل الأثواب...")}
          </p>
        ) : error ? (
          <p className="muted">
            {groupActive ? t("Unable to load products. Please try again.", "تعذّر تحميل المنتجات، يرجى المحاولة مرة أخرى.") : t(
              "Unable to load dresses. Please try again.",
              "تعذر تحميل الأثواب، يرجى المحاولة مرة أخرى."
            )}
          </p>
        ) : (
          list.length ? <ProductGrid products={list} /> : <p>{t("No matching products","لا توجد منتجات مطابقة")}</p>
        )}

        {!groupActive && (<p className="text-xs muted mt-6">
          {t(
            "Heritage archive images are presented for inspiration; city or regional attribution is shown only when documented.",
            "صور الأرشيف التراثي معروضة للإلهام؛ ولا تُنسب إلى مدينة أو منطقة إلا عند توفر توثيق.",
          )}
        </p>)}
      </section>
    </>
  );
}