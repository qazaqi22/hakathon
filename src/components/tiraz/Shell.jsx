
import "@/styles/pages/regions-theme.css";
import { NavBell } from "./FinalExtras";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Link,
  useRouterState,
} from "@tanstack/react-router";

import {
  Sun,
  Moon,
  UserRound,
  Heart,
  ShoppingCart,
  Menu,
  X,
  ArrowUpRight,
  MapPin,
  Instagram,
  Globe,
  ChevronDown,
  PenTool,
} from "lucide-react";

import { API } from "@/lib/shop";
import { Motif } from "./DressPreview";

import "@/styles/pages/aryam-navbar.css";

const LanguageContext = createContext(null);

const instagramUrl = "https://www.instagram.com/aryam_dress/";

export function useLanguage() {
  return useContext(LanguageContext);
}

/* =========================
   ARYAM LOGO
========================= */

export function Brand() {
  const { t, lang } = useLanguage();
  return (
    <Link
      to="/"
      className="aryam-logo"
      aria-label="Aryam Home"
    >
      <span className="aryam-logo-motif">
        <Motif pattern="Eight-point star" />
      </span>

      <span className="aryam-logo-text" lang={lang}>
  {t("Aryam", "أريام")}
</span>
    </Link>
  );
}

/* =========================
   BACKGROUND DECORATIONS
========================= */

function FloatingTriangles() {
  return (
    <div className="global-triangles" aria-hidden="true">
      <div className="global-triangle global-triangle-one" />
      <div className="global-triangle global-triangle-two" />
      <div className="global-triangle global-triangle-three" />
      <div className="global-triangle global-triangle-four" />
      <div className="global-triangle global-triangle-five" />
      <div className="global-triangle global-triangle-six" />
      <div className="global-triangle global-triangle-seven" />
      <div className="global-triangle global-triangle-eight" />

      <Motif className="global-motif global-motif-one" />
      <Motif className="global-motif global-motif-two" />
      <Motif className="global-motif global-motif-three" />
    </div>
  );
}

/* =========================
   MAIN SHELL
========================= */

export function Shell({ children }) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(localStorage.getItem("aryam-theme") === "dark");
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    localStorage.setItem(
      "aryam-theme",
      next ? "dark" : "light"
    );
  };

  const [lang, setLang] = useState("ar");
  const [menu, setMenu] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const [bellOpen, setBellOpen] = useState(false);

  const mobileButtonRef = useRef(null);
  const bellRef = useRef(null);
  const headerRef = useRef(null);
  const collectionButtonRef = useRef(null);

  const path = useRouterState({
    select: (s) => s.location.pathname,
  });

  const isHome = path === "/";

  const t = (en, ar) => (lang === "ar" ? ar : en);

  /* Language */

  useEffect(() => {
    const saved = localStorage.getItem("tiraz-language");

    if (saved === "ar" || saved === "en") {
      setLang(saved);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;

    document.documentElement.dir =
      lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  function switchLanguage() {
    const next = lang === "en" ? "ar" : "en";

    setLang(next);
    localStorage.setItem("tiraz-language", next);

    closeMenus();
  }

  /* Scroll effect */

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 40);
    }

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  /* Close menus */

  function closeMenus() {
    setBellOpen(false);
    setMenu(false);
    setDropdown(false);
  }

  useEffect(() => {
    closeMenus();
  }, [path]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target)
      ) {
        closeMenus();
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        if (menu) {
          mobileButtonRef.current?.focus();
        } else if (bellOpen) {
          bellRef.current?.focus();
        } else if (dropdown) {
          collectionButtonRef.current?.focus();
        }

        closeMenus();
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [dropdown, menu, bellOpen]);

  /* =========================
     CATEGORIES
  ========================= */

  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetch(`${API}/shop/categories`, {
      cache: "no-store",
    })
      .then((r) => {
        if (!r.ok) {
          throw Error("Categories unavailable");
        }

        return r.json();
      })
      .then((rows) =>
        setCategories(Array.isArray(rows) ? rows : [])
      )
      .catch(console.error);
  }, [path, dropdown]);

  const categoryLabels = {
    Heritage: t(
      "Heritage Dresses",
      "الأثواب التراثية"
    ),

    Modern: t(
      "Modern Dresses",
      "الأثواب العصرية"
    ),

    Luxury: t(
      "Luxury Dresses",
      "الأثواب الفاخرة"
    ),

    Modest: t(
      "Modest Dresses",
      "أثواب المحجبات"
    ),

    Kids: t(
      "Kids Dresses",
      "أثواب الأطفال"
    ),

    Accessories: t(
      "Accessories",
      "الإكسسوارات"
    ),
  };

  const categoryOrder = [
    "Heritage",
    "Modern",
    "Luxury",
    "Modest",
    "Kids",
    "Accessories",
  ];

  const sortedCategories = [...categories].sort((a, b) => {
    const rank = (name) => {
      const index = categoryOrder.indexOf(name);

      return index === -1
        ? categoryOrder.length
        : index;
    };

    return rank(a.name) - rank(b.name);
  });

  const shortcuts = [
    ["/account", UserRound, t("Account", "حسابي")],
    ["/favorites", Heart, t("Favorites", "المفضلة")],
    ["/cart", ShoppingCart, t("Cart", "السلة")],
  ];

  const themeLabel = dark
    ? t("Light mode", "الوضع النهاري")
    : t("Dark mode", "الوضع الليلي");

  const ThemeIcon = dark ? Sun : Moon;

  const footerNav = [
    [
      "/ready-dresses",
      t("Collection", "المجموعة"),
    ],
    [
      "/design",
      t("Design Your Dress", "صمّمي ثوبكِ"),
    ],
  ];

  return (
    <LanguageContext.Provider value={{ lang, t }}>
      <div
        className={`garzeh-shell ${
          isHome
            ? "aryam-home-shell"
            : "aryam-inner-shell"
        }`}
        dir={lang === "ar" ? "rtl" : "ltr"}
      >
        {/* NAVBAR */}

        <header
          ref={headerRef}
          className={`aryam-navbar ${
            scrolled || !isHome || menu
              ? "aryam-navbar-scrolled"
              : ""
          }`}
        >
          <div className="aryam-navbar-inner">
            {/* LOGO */}

            <Brand />

            {/* DESKTOP NAVIGATION */}

            <nav
              className="aryam-navigation"
              aria-label={t(
                "Main navigation",
                "التنقل الرئيسي"
              )}
            >
              <Link
                to="/"
                className={`aryam-nav-link ${
                  path === "/" ? "is-active" : ""
                }`}
                onClick={closeMenus}
              >
                {t("Home", "الرئيسية")}
              </Link>

              {/* COLLECTION DROPDOWN */}

              <div className="aryam-dropdown">
                <button
                  ref={collectionButtonRef}
                  type="button"
                  className={`aryam-nav-link ${
                    path === "/ready-dresses"
                      ? "is-active"
                      : ""
                  }`}
                  aria-expanded={dropdown}
                  aria-controls="aryam-categories"
                  onClick={() => {
                    setBellOpen(false);
                    setDropdown(!dropdown);
                  }}
                >
                  {t("Collection", "المجموعة")}

                  <ChevronDown
                    size={16}
                    className={
                      dropdown
                        ? "aryam-chevron-open"
                        : ""
                    }
                  />
                </button>

                {dropdown && (
                  <div
                    className="aryam-dropdown-list"
                    id="aryam-categories"
                  >
                    <Link
                      to="/ready-dresses"
                      search={{ category: "" }}
                      className="aryam-dropdown-all"
                      onClick={closeMenus}
                    >
                      {t("View All", "عرض الكل")}
                    </Link>

                    {sortedCategories.map((category) => (
                      <Link
                        key={category.name}
                        to="/ready-dresses"
                        search={{
                          category: category.name,
                        }}
                        onClick={closeMenus}
                      >
                        {categoryLabels[category.name] ||
                          category.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="aryam-nav-link"
                onClick={closeMenus}
              >
                {t("Contact Us", "تواصلي معنا")}
              </a>
            </nav>

            {/* NAVBAR ACTIONS */}

            <div className="aryam-navbar-actions">
              <Link
                to="/design"
                className="aryam-design-btn"
                onClick={closeMenus}
              >
                <PenTool size={17} />

                {t(
                  "Design Your Dress",
                  "صمّمي ثوبكِ"
                )}
              </Link>

              <div className="aryam-tools">
                {shortcuts
                  .filter(([to]) => to !== "/account")
                  .map(([to, Icon, label]) => (
                    <Link
                      key={to}
                      to={to}
                      title={label}
                      aria-label={label}
                      className="aryam-tool"
                      onClick={closeMenus}
                      aria-current={
                        path === to ? "page" : undefined
                      }
                    >
                      <Icon
                        size={20}
                        strokeWidth={1.65}
                        aria-hidden="true"
                      />
                    </Link>
                  ))}

                <NavBell
                  t={t}
                  open={bellOpen}
                  buttonRef={bellRef}
                  onToggle={() => {
                    setMenu(false);
                    setDropdown(false);
                    setBellOpen(!bellOpen);
                  }}
                />

                <span
                  className="aryam-divider"
                  aria-hidden="true"
                />

                <button
                  className="aryam-tool"
                  type="button"
                  onClick={toggleTheme}
                  aria-label={themeLabel}
                  title={themeLabel}
                >
                  <ThemeIcon
                    size={19}
                    strokeWidth={1.65}
                  />
                </button>
              </div>

              {/* LANGUAGE BUTTON */}

              <button
                type="button"
                className="aryam-language-btn"
                onClick={switchLanguage}
                aria-label={t(
                  "Switch to Arabic",
                  "التبديل إلى الإنجليزية"
                )}
              >
                <Globe size={19} />

                {t("عربي", "EN")}
              </button>

              {/* ACCOUNT */}

              <Link
                to="/account"
                className="aryam-tool aryam-account"
                title={t("Account", "حسابي")}
                aria-label={t("Account", "حسابي")}
                aria-current={
                  path === "/account"
                    ? "page"
                    : undefined
                }
                onClick={closeMenus}
              >
                <UserRound
                  size={18}
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
              </Link>

              {/* MOBILE BUTTON */}

              <button
                type="button"
                ref={mobileButtonRef}
                className="aryam-menu-btn"
                aria-label={t(
                  "Toggle menu",
                  "فتح وإغلاق القائمة"
                )}
                aria-expanded={menu}
                aria-controls="aryam-mobile-navigation"
                onClick={() => {
                  setBellOpen(false);
                  setMenu(!menu);
                  setDropdown(false);
                }}
              >
                {menu ? (
                  <X size={25} />
                ) : (
                  <Menu size={25} />
                )}
              </button>
            </div>
          </div>

          {/* MOBILE NAVIGATION */}

          {menu && (
            <nav
              className="aryam-mobile-nav"
              id="aryam-mobile-navigation"
              aria-label={t(
                "Mobile navigation",
                "قائمة الهاتف"
              )}
            >
              <Link
                to="/"
                onClick={closeMenus}
              >
                {t("Home", "الرئيسية")}
              </Link>

              <button
                type="button"
                onClick={() => {
                  setBellOpen(false);
                  setDropdown(!dropdown);
                }}
                aria-expanded={dropdown}
              >
                {t("Collection", "المجموعة")}

                <ChevronDown
                  size={17}
                  className={
                    dropdown
                      ? "aryam-chevron-open"
                      : ""
                  }
                />
              </button>

              {dropdown && (
                <div className="aryam-mobile-categories">
                  <Link
                    to="/ready-dresses"
                    search={{ category: "" }}
                    onClick={closeMenus}
                  >
                    {t("View All", "عرض الكل")}
                  </Link>

                  {sortedCategories.map((category) => (
                    <Link
                      key={category.name}
                      to="/ready-dresses"
                      search={{
                        category: category.name,
                      }}
                      onClick={closeMenus}
                    >
                      {categoryLabels[category.name] ||
                        category.name}
                    </Link>
                  ))}
                </div>
              )}

              {shortcuts.map(([to, Icon, label]) => (
                <Link
                  key={to}
                  to={to}
                  onClick={closeMenus}
                >
                  {label}
                  <Icon size={19} />
                </Link>
              ))}

              <button
                type="button"
                onClick={toggleTheme}
              >
                {themeLabel}
                <ThemeIcon size={19} />
              </button>

              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeMenus}
              >
                {t("Contact Us", "تواصلي معنا")}
              </a>

              <Link
                to="/design"
                className="aryam-mobile-design"
                onClick={closeMenus}
              >
                <PenTool size={17} />

                {t(
                  "Design Your Dress",
                  "صمّمي ثوبكِ"
                )}
              </Link>
            </nav>
          )}
        </header>

        {/* PAGE CONTENT */}

        <div className="garzeh-page">
          {!isHome && <FloatingTriangles />}

          <main
            key={path}
            className="reveal garzeh-main"
          >
            {children}
          </main>
        </div>

        {/* FOOTER */}

        <footer className="footer aryam-footer">
  <div className="container">

    <div className="footer-grid">

      {/* BRAND */}

      <div className="footer-brand">
        <Brand />

        <p>
          {t(
            "Authentic Palestinian heritage, contemporary elegance, and details that reflect you.",
            "أصالة فلسطينية، وأناقة عصرية بتفاصيل تشبهكِ."
          )}
        </p>
      </div>

      {/* QUICK LINKS */}

      <div className="aryam-footer-column">
        <h4>
          {t("Explore Aryam", "اكتشفي أريام")}
        </h4>

        <div className="footer-links">

          <Link to="/">
            {t("Home", "الرئيسية")}
          </Link>

          <Link
            to="/ready-dresses"
            search={{ category: "" }}
          >
            {t("Dress Collection", "مجموعة الأثواب")}
          </Link>

          <Link to="/design">
            {t("Design Your Dress", "صمّمي ثوبكِ")}
          </Link>

        </div>
      </div>

      {/* CONTACT */}

      <div className="aryam-footer-column">
        <h4>
          {t("Contact Us", "تواصلي معنا")}
        </h4>

        <div className="footer-links">

          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Instagram size={17} />

            {t("Instagram", "إنستغرام")}
          </a>

          <span>
            <MapPin size={17} />

            {t("Palestine", "فلسطين")}
          </span>

        </div>
      </div>

    </div>

    {/* COPYRIGHT */}

    <div className="footer-bottom">

      <span>
        © {new Date().getFullYear()}{" "}
        {t(
          "Aryam. All rights reserved.",
          "أريام. جميع الحقوق محفوظة."
        )}
      </span>

      <span className="footer-love">
        <Heart size={13} />

        {t(
          "Made with love in Palestine",
          "صُنع بحب في فلسطين"
        )}
      </span>

    </div>

  </div>
</footer>
      </div>
    </LanguageContext.Provider>
  );
}
