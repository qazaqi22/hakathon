import { API, shop } from "@/lib/shop";
import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { SlidersHorizontal, Box, Image as ImageIcon } from "lucide-react";
import {
  ArrowUpRight,
  Scissors,
  PenTool,
  Flower2,
  Leaf,
  Heart,
  Hand,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useLanguage } from "./Shell";
import { CategoryCarousel } from "./CategoryCarousel";
import { ProductGrid } from "./Products";

import "@/styles/pages/home.css";

export function HomePage() {
  const { t } = useLanguage();

  const [settings, setSettings] = useState(null);
  const [products, setProducts] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    shop("/settings")
      .then(setSettings)
      .catch(() => {});
  }, []);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch(
          `${API}/products`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        setProducts(data);

        // Select three random dresses
        const shuffled = [...data];

        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));

          [shuffled[i], shuffled[j]] = [
            shuffled[j],
            shuffled[i],
          ];
        }

        setFeaturedProducts(shuffled.slice(0, 3));

      } catch (err) {
        console.error(err);
        setError(true);

      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  return (
    <>
      {settings?.maintenance ? (
        <p role="status" className="container">
          {t(
            "New orders are temporarily paused.",
            "الطلبات الجديدة متوقفة مؤقتاً للصيانة."
          )}
        </p>
      ) : null}

      {/* HERO SECTION */}

      <section className="aryam-hero">
        <div className="aryam-hero-copy">

          <h1>
            {settings?.headline || (
              <>
                {t(
                  "Palestinian designs",
                  "تصاميم فلسطينية"
                )}

                <br />

                {t(
                  "with a modern touch",
                  "بلمسة عصرية"
                )}
              </>
            )}
          </h1>

          <p>
            {t(
              "Aryam combines authentic Palestinian embroidery with contemporary elegance, creating dresses that express your identity.",
              "تجمع أريام بين أصالة التطريز الفلسطيني وفخامة التصميم العصري، لتقدّم أثواباً تعبّر عن هويتكِ وأناقتكِ."
            )}
          </p>

          <div className="aryam-hero-buttons">

            <Link
              to="/ready-dresses"
              search={{ category: "" }}
              className="aryam-btn"
            >
              {t(
                "Explore the Collection",
                "اكتشفي المجموعة"
              )}
            </Link>

            <Link
              to="/design"
              className="aryam-btn aryam-btn-outline"
            >
              {t(
                "Design Your Dress",
                "صمّمي ثوبكِ"
              )}

              <ArrowUpRight size={16} />
            </Link>

          </div>
        </div>

        <div className="aryam-hero-image">
          <img
            src={
              settings?.banner ||
              "/images/aryam-hero-final.png"
            }
            alt={t(
              "Aryam embroidered dress",
              "ثوب مطرز من أريام"
            )}
            fetchPriority="high"
            onError={(e) => {
              if (
                e.currentTarget.getAttribute("src") !==
                "/images/hero.png"
              ) {
                e.currentTarget.src = "/images/hero.png";
              }
            }}
          />
        </div>
      </section>

      {/* CATEGORY CAROUSEL */}

      <CategoryCarousel products={products} />

      {/* HERITAGE STRIP */}

      <div className="heritage-strip">
        <span>
          <Hand />

          {t(
            "Crafted with care",
            "مصنوعة بعناية"
          )}
        </span>

        <i />

        <span>
          <Flower2 />

          {t(
            "With a Palestinian touch",
            "بلمسة فلسطينية"
          )}
        </span>

        <i />

        <span>
          <Heart />

          {t(
            "Details of your choice",
            "بتفاصيل من اختياركِ"
          )}
        </span>
      </div>

      {/* ARYAM PICKS */}

      <section className="container section home-collection">

        <div className="section-top">
          <div>

            <h2 className="section-heading">
              {t(
                "Aryam Picks",
                "مختارات أريام"
              )}
            </h2>

            <div
              className="home-picks-decoration"
              aria-hidden="true"
            >
              <span />
              <i>✦</i>
              <span />
            </div>

            <p className="home-picks-description">
              {t(
                "Every dress has a story. Choose yours.",
                "لكل ثوب حكاية، اختاري حكايتكِ."
              )}
            </p>

          </div>
        </div>

        {loading ? (
          <p className="muted">
            {t(
              "Loading dresses...",
              "جاري تحميل الأثواب..."
            )}
          </p>

        ) : error ? (
          <p className="muted">
            {t(
              "Unable to load dresses.",
              "تعذر تحميل الأثواب."
            )}
          </p>

        ) : featuredProducts.length === 0 ? (
          <p className="muted">
            {t(
              "No dresses available yet.",
              "لا توجد أثواب متاحة حالياً."
            )}
          </p>

        ) : (
          <>
            <ProductGrid
              products={featuredProducts}
              showcase
            />

            <div className="home-explore">
              <Link
                to="/ready-dresses"
                search={{ category: "" }}
                className="aryam-btn aryam-btn-outline"
              >
                {t(
                  "View All Dresses",
                  "عرض جميع الأثواب"
                )}

                <ArrowUpRight size={16} />
              </Link>
            </div>
          </>
        )}
      </section>
      <section className="design-studio-banner">

<div className="studio-banner-copy">
  <h2>
    {t(
      "Design Your Own Dress",
      "صمّمي ثوبكِ الخاص"
    )}
  </h2>

  <p>
    {t(
      "Choose your silhouette, fabric, colors and embroidery. Preview your design in 3D and bring it to life.",
      "اختاري القصة، القماش، الألوان وتفاصيل التطريز، وشاهدي تصميمكِ ثلاثي الأبعاد قبل تحويله إلى صورة واقعية."
    )}
  </p>

  <Link to="/design" className="aryam-btn">
    {t(
      "Enter the Design Studio",
      "ادخلي استوديو التصميم"
    )}
    <PenTool size={18} />
  </Link>
</div>

<div className="studio-banner-visual">
  <div className="studio-laptop">
    <div className="studio-laptop-screen">
      <img
        src="/images/studio-preview.png"
        alt={t(
          "Aryam Design Studio",
          "استوديو تصميم أريام"
        )}
        loading="lazy"
      />
    </div>

    <div className="studio-laptop-base" />
  </div>
</div>

</section>
      <Process />

      <section className="container section">
        <StoryBand />
      </section>

   
    </>
  );
}

/* =========================
   PROCESS SECTION
========================= */

export function Process() {
  const { t } = useLanguage();

  const steps = [
    {
      icon: SlidersHorizontal,
      title: t(
        "Choose the Details",
        "اختاري التفاصيل"
      ),
      description: t(
        "Silhouette, fabric, colors and embroidery",
        "القصة، القماش، اللون ونمط التطريز"
      ),
    },
    {
      icon: Box,
      title: t(
        "Preview in 3D",
        "شاهديه ثلاثي الأبعاد"
      ),
      description: t(
        "An interactive preview of your design",
        "معاينة واقعية لتصميمكِ"
      ),
    },
    {
      icon: ImageIcon,
      title: t(
        "Generate a Realistic Image",
        "ولّدي صورة واقعية"
      ),
      description: t(
        "Powered by artificial intelligence",
        "بمساعدة الذكاء الاصطناعي"
      ),
    },
  ];

  return (
    <section className="section process-section">
      <div className="container">

        <div className="process-heading">
          <span />
          <h2>
            {t(
              "How to Design Your Dress?",
              "كيف تصمّمين ثوبكِ؟"
            )}
          </h2>
          <span />
        </div>

        <div className="process-grid">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <div className="process-item" key={index}>

                <div className="process-icon">
                  <Icon strokeWidth={1.5} />

                  <span className="process-number">
                    {index + 1}
                  </span>
                </div>

                <h3>{step.title}</h3>
                <p>{step.description}</p>

              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

/* =========================
   STORY SECTION
========================= */

export function StoryBand() {
  const { t } = useLanguage();

  return (
    <div className="story-band">

      <div className="story-image">
        <img
          src="/images/home.jpg"
          alt={t(
            "Palestinian embroidery",
            "التطريز الفلسطيني"
          )}
          loading="lazy"
        />
      </div>

      <div className="story-copy">

        <h2>
          {t("Aryam's Story", "حكاية أريام")}
        </h2>

        <div className="story-decoration">
          <span />
          <i>✦</i>
          <span />
        </div>

        <p>
          {t(
            "Inspired by authentic Palestinian embroidery, Aryam brings heritage and contemporary elegance together.",
            "من أصالة التطريز الفلسطيني إلى أناقة التصميم العصري، تجمع أريام بين التراث والجمال بأسلوب يشبهكِ."
          )}
        </p>

        <p>
          {t(
            "Every dress is a story, and we give you the freedom to design yours.",
            "لكل ثوب حكاية، وفي أريام نمنحكِ حرية تصميم حكايتكِ الخاصة."
          )}
        </p>

      </div>

    </div>
  );
}

/* =========================
   CALL TO ACTION
========================= */

export function CallToAction() {
  const { t } = useLanguage();

  return (
    <section className="cta-band">

      <p className="eyebrow mb-3">
        {t(
          "Something only you could create",
          "قطعة لا يصممها سواكِ"
        )}
      </p>

      <h2>
        {t(
          "Your story deserves its own dress.",
          "حكايتكِ تستحق ثوباً خاصاً."
        )}
      </h2>

      <p>
        {t(
          "A silhouette, a color, a stitch. Make it yours.",
          "قصة، لون وأريام. اجعليها لكِ."
        )}
      </p>

      <Button asChild variant="atelier">
        <Link to="/design">
          {t(
            "Enter the Design Studio",
            "ادخلي استوديو التصميم"
          )}

          <ArrowUpRight />
        </Link>
      </Button>

    </section>
  );
}