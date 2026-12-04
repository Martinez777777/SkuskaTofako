(function () {
  var PAGES = [
    { key: "/", label: "Úvod / O nás", sectionKey: null },
    { key: "/produkty", label: "Produkty", sectionKey: "produkty" },
    { key: "/chlebicky", label: "Chlebíčky a kanapky", sectionKey: "chlebicky" },
    { key: "/predajne", label: "Naše predajne", sectionKey: "predajne" },
    { key: "/galeria", label: "Galéria", sectionKey: "galeria" },
    { key: "/velkoodberatelia", label: "Veľkoodberatelia", sectionKey: "velkoodberatelia" },
    { key: "/praca", label: "Pracovné ponuky", sectionKey: "praca" },
    { key: "/kontakt", label: "Kontakt", sectionKey: "kontakt" },
    { key: "/sviatocne", label: "Otváracie hodiny - sviatky", sectionKey: "sviatocne" },
  ];

  var DEFAULT_SEO = {
    siteName: "Tofako – Pekáreň",
    canonicalBase: "",
    defaultTitle: "Tofako – Pekáreň | Čerstvé pečivo, chlebíčky a kanapky",
    defaultDescription:
      "Tradičná rodinná pekáreň Tofako od roku 1992. Každý deň čerstvý chlieb, pečivo, chlebíčky, kanapky a zákusky v Sečovciach, Košiciach a okolí.",
    keywords:
      "pekáreň Tofako, čerstvý chlieb, pečivo, chlebíčky, kanapky, zákusky, Sečovce, Košice, Trebišov, Michalovce, Vranov nad Topľou",
    ogImage: "/tofako-logo.png",
    robotsIndex: true,
    googleVerification: "",
    facebookVerification: "",
    business: {
      name: "Tofako – Pekáreň",
      legalName: "Tofako plus s.r.o.",
      foundingDate: "1992",
      priceRange: "€",
      streetAddress: "Družstevná 1189/7",
      addressLocality: "Sečovce",
      postalCode: "078 01",
      addressCountry: "SK",
      telephone: "+421908753993",
      email: "bistro@tofako.sk",
      openingHours: "Mo-Fr 06:00-17:00, Sa 06:00-12:00",
    },
    pages: {
      "/": {
        title: "Tofako – Pekáreň | Čerstvé pečivo, chlebíčky a kanapky",
        description:
          "Tradičná rodinná pekáreň Tofako od roku 1992. Každý deň čerstvý chlieb, pečivo, chlebíčky, kanapky a zákusky v Sečovciach, Košiciach a okolí.",
        ogTitle: "",
        ogDescription: "",
      },
      "/produkty": {
        title: "Produkty – Čerstvý chlieb, pečivo a zákusky | Tofako",
        description:
          "Pozrite si ponuku pekárne Tofako: každý deň čerstvý chlieb, rožky, sladké a slané pečivo, chlebíčky, kanapky aj cukrárske výrobky na stiahnutie v PDF.",
        ogTitle: "",
        ogDescription: "",
      },
      "/chlebicky": {
        title: "Chlebíčky a kanapky na objednávku | Tofako – Pekáreň",
        description:
          "Ručne pripravované slovenské chlebíčky a miniatúrne kanapky na oslavy, svadby a firemné akcie. Objednajte v predajniach Tofako alebo telefonicky.",
        ogTitle: "",
        ogDescription: "",
      },
      "/predajne": {
        title: "Naše predajne – Sečovce, Košice, Trebišov | Tofako",
        description:
          "Nájdite najbližšiu predajňu Tofako v Sečovciach, Košiciach, Trebišove, Michalovciach, Vranove nad Topľou či Parchovanoch vrátane otváracích hodín.",
        ogTitle: "",
        ogDescription: "",
      },
      "/galeria": {
        title: "Galéria – Výrobky a predajne pekárne Tofako",
        description:
          "Fotogaléria čerstvého pečiva, chlebíčkov, cukrárskych výrobkov a našich predajní pekárne Tofako.",
        ogTitle: "",
        ogDescription: "",
      },
      "/velkoodberatelia": {
        title: "Veľkoodberatelia – Pečivo pre firmy a reštaurácie | Tofako",
        description:
          "Spoľahlivý rozvoz čerstvého pečiva pre reštaurácie, kaviarne, hotely, školy a obchody na východnom Slovensku s individuálnymi podmienkami.",
        ogTitle: "",
        ogDescription: "",
      },
      "/praca": {
        title: "Pracovné ponuky – Kariéra v pekárni Tofako",
        description:
          "Pridajte sa k tímu rodinnej pekárne Tofako. Pozrite si aktuálne voľné pracovné miesta a benefity v stabilnej slovenskej firme.",
        ogTitle: "",
        ogDescription: "",
      },
      "/kontakt": {
        title: "Kontakt a adresa pekárne | Tofako – Pekáreň",
        description:
          "Kontaktujte pekáreň Tofako plus s.r.o. v Sečovciach telefonicky na 0908 753 993 alebo e-mailom na bistro@tofako.sk.",
        ogTitle: "",
        ogDescription: "",
      },
      "/sviatocne": {
        title: "Otváracie hodiny počas sviatkov | Tofako – Pekáreň",
        description:
          "Aktuálne otváracie hodiny našich predajní Tofako počas vianočných a novoročných sviatkov.",
        ogTitle: "",
        ogDescription: "",
      },
    },
  };

  var LOCALE_MAP = {
    sk: "sk_SK",
    en: "en_US",
    de: "de_DE",
    uk: "uk_UA",
  };

  var DAY_TOKENS = [
    { re: /^(po|pondelok|mo|mon|monday)$/i, schema: "Monday", short: "Mo" },
    { re: /^(ut|utorok|tu|tue|tuesday)$/i, schema: "Tuesday", short: "Tu" },
    { re: /^(st|streda|we|wed|wednesday)$/i, schema: "Wednesday", short: "We" },
    { re: /^(št|st|štvrtok|stvrtok|th|thu|thursday)$/i, schema: "Thursday", short: "Th" },
    { re: /^(pi|pia|piatok|fr|fri|friday)$/i, schema: "Friday", short: "Fr" },
    { re: /^(so|sobota|sa|sat|saturday)$/i, schema: "Saturday", short: "Sa" },
    { re: /^(ne|nedeľa|nedela|su|sun|sunday)$/i, schema: "Sunday", short: "Su" },
  ];

  var DAY_ORDER = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  var DAY_SHORT = {
    Monday: "Mo",
    Tuesday: "Tu",
    Wednesday: "We",
    Thursday: "Th",
    Friday: "Fr",
    Saturday: "Sa",
    Sunday: "Su",
  };

  function resolveDayToken(raw) {
    var s = String(raw || "").trim();
    for (var i = 0; i < DAY_TOKENS.length; i++) {
      if (DAY_TOKENS[i].re.test(s)) return DAY_TOKENS[i].schema;
    }
    return null;
  }

  function expandDayRange(dayStr) {
    var cleaned = String(dayStr || "").trim().replace(/[–—]/g, "-");
    if (cleaned.indexOf("-") !== -1) {
      var parts = cleaned.split("-");
      var d1 = resolveDayToken(parts[0]);
      var d2 = resolveDayToken(parts[1]);
      if (d1 && d2) {
        var i1 = DAY_ORDER.indexOf(d1);
        var i2 = DAY_ORDER.indexOf(d2);
        if (i1 !== -1 && i2 !== -1 && i1 <= i2) {
          return DAY_ORDER.slice(i1, i2 + 1);
        }
      }
    }
    var single = resolveDayToken(cleaned);
    return single ? [single] : [];
  }

  function parseOpeningHours(hoursInput) {
    var specs = [];
    var compact = [];
    var text = String(hoursInput || "").trim();
    if (!text) return { specs: specs, compact: compact };
    text.split(/[\n,;]+/).forEach(function (segment) {
      var seg = segment.trim();
      if (!seg) return;
      var m = seg.match(/^(.+?)\s+(\d{1,2}:\d{2})\s*[–—-]\s*(\d{1,2}:\d{2})$/);
      if (!m) return;
      var days = expandDayRange(m[1]);
      if (!days.length) return;
      var opens = m[2].length === 4 ? "0" + m[2] : m[2];
      var closes = m[3].length === 4 ? "0" + m[3] : m[3];
      specs.push({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: days.length === 1 ? days[0] : days,
        opens: opens,
        closes: closes,
      });
      var dayTag =
        days.length > 1
          ? DAY_SHORT[days[0]] + "-" + DAY_SHORT[days[days.length - 1]]
          : DAY_SHORT[days[0]];
      compact.push(dayTag + " " + opens + "-" + closes);
    });
    return { specs: specs, compact: compact };
  }

  var _cachedCfg = null;

  function deepMergeSeo(raw) {
    var src = raw && typeof raw === "object" ? raw : {};
    var out = {
      siteName: typeof src.siteName === "string" && src.siteName.trim() ? src.siteName : DEFAULT_SEO.siteName,
      canonicalBase: typeof src.canonicalBase === "string" ? src.canonicalBase.trim() : DEFAULT_SEO.canonicalBase,
      defaultTitle: typeof src.defaultTitle === "string" && src.defaultTitle.trim() ? src.defaultTitle : DEFAULT_SEO.defaultTitle,
      defaultDescription:
        typeof src.defaultDescription === "string" && src.defaultDescription.trim()
          ? src.defaultDescription
          : DEFAULT_SEO.defaultDescription,
      keywords: typeof src.keywords === "string" ? src.keywords : DEFAULT_SEO.keywords,
      ogImage: typeof src.ogImage === "string" && src.ogImage.trim() ? src.ogImage.trim() : DEFAULT_SEO.ogImage,
      robotsIndex: typeof src.robotsIndex === "boolean" ? src.robotsIndex : DEFAULT_SEO.robotsIndex,
      googleVerification: typeof src.googleVerification === "string" ? src.googleVerification.trim() : "",
      facebookVerification: typeof src.facebookVerification === "string" ? src.facebookVerification.trim() : "",
      business: Object.assign({}, DEFAULT_SEO.business, src.business && typeof src.business === "object" ? src.business : {}),
      pages: {},
    };
    PAGES.forEach(function (p) {
      var defPage = DEFAULT_SEO.pages[p.key] || {};
      var userPage = src.pages && typeof src.pages === "object" && src.pages[p.key] ? src.pages[p.key] : {};
      out.pages[p.key] = {
        title: typeof userPage.title === "string" ? userPage.title : (defPage.title || ""),
        description: typeof userPage.description === "string" ? userPage.description : (defPage.description || ""),
        ogTitle: typeof userPage.ogTitle === "string" ? userPage.ogTitle : "",
        ogDescription: typeof userPage.ogDescription === "string" ? userPage.ogDescription : "",
        keywords: typeof userPage.keywords === "string" ? userPage.keywords : "",
        noindex: !!userPage.noindex,
      };
    });
    return out;
  }

  function normalizePath(pathname) {
    var p = (pathname || "/").replace(/\/+$/, "");
    if (!p) return "/";
    for (var i = 0; i < PAGES.length; i++) {
      if (PAGES[i].key === p) return p;
    }
    return "/";
  }

  function getBaseUrl(seo) {
    if (seo && seo.canonicalBase) {
      return seo.canonicalBase.replace(/\/+$/, "");
    }
    return window.location.origin;
  }

  function toAbsUrl(pathOrUrl, base) {
    if (!pathOrUrl) return base + "/tofako-logo.png";
    if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
    if (pathOrUrl.charAt(0) === "/") return base + pathOrUrl;
    return base + "/" + pathOrUrl;
  }

  function setMeta(attrName, attrVal, content) {
    var head = document.head;
    if (!head) return;
    var sel = 'meta[' + attrName + '="' + attrVal + '"]';
    var el = head.querySelector(sel);
    if (!content) {
      if (el) el.remove();
      return;
    }
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute(attrName, attrVal);
      head.appendChild(el);
    }
    el.setAttribute("content", content);
  }

  function setCanonical(url) {
    var head = document.head;
    if (!head) return;
    var link = head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      head.appendChild(link);
    }
    link.setAttribute("href", url);
  }

  function applySeoToDocument(cfg) {
    if (cfg) _cachedCfg = cfg;
    var currentCfg = _cachedCfg || {};
    var seo = deepMergeSeo(currentCfg.content && currentCfg.content.seo ? currentCfg.content.seo : null);
    var footer = currentCfg.footer || {};
    var path = normalizePath(window.location.pathname);
    var pageSeo = seo.pages[path] || {};

    var title = (pageSeo.title && pageSeo.title.trim()) || seo.defaultTitle;
    var desc = (pageSeo.description && pageSeo.description.trim()) || seo.defaultDescription;
    var ogTitle = (pageSeo.ogTitle && pageSeo.ogTitle.trim()) || title;
    var ogDesc = (pageSeo.ogDescription && pageSeo.ogDescription.trim()) || desc;
    var keywords = (pageSeo.keywords && pageSeo.keywords.trim()) || seo.keywords;
    var base = getBaseUrl(seo);
    var canonicalUrl = base + (path === "/" ? "/" : path);
    var ogImg = toAbsUrl(seo.ogImage, base);
    var shouldIndex = seo.robotsIndex && !pageSeo.noindex;
    var robotsVal = shouldIndex ? "index, follow" : "noindex, nofollow";

    var lang = "sk";
    if (window._tfI18n && typeof window._tfI18n.getCurrentLang === "function") {
      lang = window._tfI18n.getCurrentLang() || "sk";
    }
    var locale = LOCALE_MAP[lang] || "sk_SK";

    document.title = title;
    setMeta("name", "description", desc);
    setMeta("name", "keywords", keywords);
    setMeta("name", "author", seo.business.legalName || "Tofako plus s.r.o.");
    setMeta("name", "robots", robotsVal);
    setCanonical(canonicalUrl);

    setMeta("property", "og:type", "website");
    setMeta("property", "og:locale", locale);
    setMeta("property", "og:site_name", seo.siteName);
    setMeta("property", "og:title", ogTitle);
    setMeta("property", "og:description", ogDesc);
    setMeta("property", "og:url", canonicalUrl);
    setMeta("property", "og:image", ogImg);
    setMeta("property", "og:image:alt", ogTitle);

    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", ogTitle);
    setMeta("name", "twitter:description", ogDesc);
    setMeta("name", "twitter:image", ogImg);

    setMeta("name", "google-site-verification", seo.googleVerification || "");
    setMeta("name", "facebook-domain-verification", seo.facebookVerification || "");

    // Build Schema.org JSON-LD (Bakery + OpeningHoursSpecification + sameAs + departments + BreadcrumbList)
    var biz = seo.business;
    var sameAs = [];
    if (footer.facebook && footer.facebook.trim()) sameAs.push(footer.facebook.trim());
    if (footer.instagram && footer.instagram.trim()) sameAs.push(footer.instagram.trim());

    var parsedHours = parseOpeningHours(biz.openingHours);
    var departments = [];
    if (Array.isArray(currentCfg.predajne)) {
      currentCfg.predajne.forEach(function (city) {
        if (!city || !Array.isArray(city.stores)) return;
        city.stores.forEach(function (st) {
          if (!st || !st.title) return;
          var tel = "";
          if (Array.isArray(st.contacts)) {
            st.contacts.forEach(function (ct) {
              if (ct && typeof ct === "object" && ct.href && ct.href.indexOf("tel:") === 0 && !tel) {
                tel = ct.href.replace(/^tel:/, "");
              }
            });
          }
          var dep = {
            "@type": "Bakery",
            name: (biz.name || "Tofako") + " – " + st.title,
          };
          if (st.address) {
            dep.address = {
              "@type": "PostalAddress",
              streetAddress: st.address,
              addressLocality: city.city || "",
              addressCountry: biz.addressCountry || "SK",
            };
          }
          if (tel) dep.telephone = tel;
          if (Array.isArray(st.hours) && st.hours.length) {
            var storeHoursStr = st.hours
              .map(function (r) { return (r[0] || "") + " " + (r[1] || ""); })
              .join(", ");
            var parsedStore = parseOpeningHours(storeHoursStr);
            if (parsedStore.specs.length) dep.openingHoursSpecification = parsedStore.specs;
          }
          departments.push(dep);
        });
      });
    }

    var bakerySchema = {
      "@context": "https://schema.org",
      "@type": "Bakery",
      "@id": base + "/#bakery",
      name: biz.name || seo.siteName,
      legalName: biz.legalName || "Tofako plus s.r.o.",
      description: seo.defaultDescription,
      url: base + "/",
      logo: toAbsUrl("/tofako-logo.png", base),
      image: ogImg,
      foundingDate: biz.foundingDate || "1992",
      priceRange: biz.priceRange || "€",
      telephone: biz.telephone || footer.phone || "+421908753993",
      email: biz.email || footer.email || "bistro@tofako.sk",
      servesCuisine: "Pekárenské výrobky, chlieb, pečivo, chlebíčky, kanapky, zákusky",
      address: {
        "@type": "PostalAddress",
        streetAddress: biz.streetAddress || footer.address || "Družstevná 1189/7",
        addressLocality: biz.addressLocality || "Sečovce",
        postalCode: biz.postalCode || "078 01",
        addressCountry: biz.addressCountry || "SK",
      },
      areaServed: [
        "Sečovce",
        "Košice",
        "Trebišov",
        "Michalovce",
        "Vranov nad Topľou",
        "Parchovany",
      ],
    };
    if (parsedHours.compact.length) bakerySchema.openingHours = parsedHours.compact;
    if (parsedHours.specs.length) bakerySchema.openingHoursSpecification = parsedHours.specs;
    if (sameAs.length) bakerySchema.sameAs = sameAs;
    if (departments.length) bakerySchema.department = departments;

    var graph = [bakerySchema];
    if (path !== "/") {
      var pageMeta = PAGES.filter(function (p) { return p.key === path; })[0];
      graph.push({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Domov",
            item: base + "/",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: (pageMeta && pageMeta.label) || title,
            item: canonicalUrl,
          },
        ],
      });
    }

    var scriptEl = document.getElementById("tf-schema-jsonld");
    if (!scriptEl) {
      scriptEl = document.createElement("script");
      scriptEl.id = "tf-schema-jsonld";
      scriptEl.type = "application/ld+json";
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(graph.length === 1 ? graph[0] : { "@context": "https://schema.org", "@graph": graph });
  }

  function loadSeoConfig() {
    fetch("/api/admin/config")
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (cfg) {
        if (cfg) applySeoToDocument(cfg);
      })
      .catch(function () {});
  }

  // ── Admin Tab: 🔍 SEO ───────────────────────────────────────────────────────
  function escH(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function buildSitemapXmlString(cfg, baseUrl) {
    var sections = (cfg && cfg.sections) || {};
    var base = (baseUrl || window.location.origin).replace(/\/+$/, "");
    var today = new Date().toISOString().slice(0, 10);
    var urls = PAGES.filter(function (p) {
      if (!p.sectionKey) return true;
      return sections[p.sectionKey] !== false;
    }).map(function (p) {
      var loc = base + (p.key === "/" ? "/" : p.key);
      var prio = p.key === "/" ? "1.0" : p.key === "/produkty" || p.key === "/chlebicky" || p.key === "/predajne" ? "0.9" : "0.7";
      return (
        "  <url>\n" +
        "    <loc>" + escH(loc) + "</loc>\n" +
        "    <lastmod>" + today + "</lastmod>\n" +
        "    <changefreq>weekly</changefreq>\n" +
        "    <priority>" + prio + "</priority>\n" +
        "  </url>"
      );
    });
    return (
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urls.join("\n") +
      "\n</urlset>\n"
    );
  }

  var _selectedPageKey = "/";

  function loadAdminPanel(panel, getPw) {
    fetch("/api/admin/config")
      .then(function (r) {
        return r.json();
      })
      .then(function (cfg) {
        _cachedCfg = cfg;
        renderSeoAdmin(panel, cfg, getPw);
      })
      .catch(function () {
        renderSeoAdmin(panel, _cachedCfg || {}, getPw);
      });
  }

  function renderSeoAdmin(panel, cfg, getPw) {
    var seo = deepMergeSeo(cfg && cfg.content ? cfg.content.seo : null);
    var footer = (cfg && cfg.footer) || {};
    var curPage = seo.pages[_selectedPageKey] || {
      title: "",
      description: "",
      ogTitle: "",
      ogDescription: "",
      keywords: "",
      noindex: false,
    };

    var imageChoices = [{ label: "Predvolené logo (/tofako-logo.png)", url: "/tofako-logo.png" }];
    if (cfg && cfg.content) {
      if (Array.isArray(cfg.content.heroSlides)) {
        cfg.content.heroSlides.forEach(function (s, i) {
          if (s && s.url) imageChoices.push({ label: "Hero snímka " + (i + 1), url: s.url });
        });
      }
      if (cfg.content.aboutImages && typeof cfg.content.aboutImages === "object") {
        Object.keys(cfg.content.aboutImages).forEach(function (k) {
          if (cfg.content.aboutImages[k]) {
            imageChoices.push({ label: "Obrázok O nás (" + k + ")", url: cfg.content.aboutImages[k] });
          }
        });
      }
      if (Array.isArray(cfg.content.galleryImages)) {
        cfg.content.galleryImages.slice(0, 6).forEach(function (g, i) {
          if (g && g.url) imageChoices.push({ label: "Galéria #" + (i + 1), url: g.url });
        });
      }
    }

    var inp =
      "width:100%;padding:6px 8px;border:1px solid #d1d5db;border-radius:6px;font-size:0.79rem;font-family:inherit;outline:none;background:#fff;box-sizing:border-box;";
    var lbl = function (t) {
      return '<div style="font-size:0.68rem;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.04em;margin:10px 0 3px;">' + t + "</div>";
    };
    var secTitle = function (t) {
      return '<div style="font-size:0.71rem;font-weight:700;color:#f59e0b;text-transform:uppercase;letter-spacing:0.04em;margin:14px 0 6px;padding-top:10px;border-top:1px solid #e5e7eb;">' + t + "</div>";
    };

    var previewTitle = (curPage.title && curPage.title.trim()) || seo.defaultTitle;
    var previewDesc = (curPage.description && curPage.description.trim()) || seo.defaultDescription;
    var previewOgTitle = (curPage.ogTitle && curPage.ogTitle.trim()) || previewTitle;
    var previewOgDesc = (curPage.ogDescription && curPage.ogDescription.trim()) || previewDesc;
    var previewBase = (seo.canonicalBase || window.location.origin).replace(/\/+$/, "");
    var previewUrl = previewBase + (_selectedPageKey === "/" ? "/" : _selectedPageKey);
    var previewOgImg = toAbsUrl(seo.ogImage, window.location.origin);

    var tLen = previewTitle.length;
    var dLen = previewDesc.length;
    var tCol = tLen >= 30 && tLen <= 65 ? "#16a34a" : "#d97706";
    var dCol = dLen >= 110 && dLen <= 165 ? "#16a34a" : "#d97706";

    var html =
      '<div style="font-size:0.78rem;color:#6b7280;margin-bottom:10px;">Kompletná správa SEO, zdieľania na Facebooku/Messengeri (OpenGraph), Schema.org údajov (Bakery) aj sitemapy.</div>' +
      '<div id="tf-seo-ok" style="display:none;background:#dcfce7;color:#166534;padding:7px 10px;border-radius:6px;font-size:0.78rem;font-weight:600;margin-bottom:8px;">✓ SEO nastavenia uložené do &lt;head&gt; aj JSON-LD</div>' +
      '<div id="tf-seo-err" style="display:none;background:#fee2e2;color:#991b1b;padding:7px 10px;border-radius:6px;font-size:0.78rem;font-weight:600;margin-bottom:8px;"></div>' +
      // Google SERP Preview
      '<div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:10px 12px;margin-bottom:8px;">' +
      '<div style="font-size:0.65rem;font-weight:700;color:#9ca3af;text-transform:uppercase;margin-bottom:4px;">Náhľad v Google</div>' +
      '<div id="tf-seo-serp-url" style="font-size:0.7rem;color:#4d5156;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escH(previewUrl) + "</div>" +
      '<div id="tf-seo-serp-title" style="font-size:0.9rem;color:#1a0dab;font-weight:600;line-height:1.28;margin:2px 0;">' + escH(previewTitle) + "</div>" +
      '<div id="tf-seo-serp-desc" style="font-size:0.74rem;color:#4d5156;line-height:1.4;">' + escH(previewDesc) + "</div>" +
      "</div>" +
      // Facebook / Messenger Preview
      '<div style="background:#f0f2f5;border:1px solid #d1d5db;border-radius:8px;overflow:hidden;margin-bottom:10px;">' +
      '<div style="font-size:0.64rem;font-weight:700;color:#65676b;text-transform:uppercase;padding:5px 10px;background:#e4e6eb;">Náhľad na Facebooku / Messengeri</div>' +
      '<div style="background:#fff;">' +
      '<img id="tf-seo-fb-img" src="' + escH(previewOgImg) + '" style="width:100%;height:110px;object-fit:contain;background:#2d2318;display:block;" />' +
      '<div style="padding:8px 10px;">' +
      '<div id="tf-seo-fb-domain" style="font-size:0.66rem;color:#65676b;text-transform:uppercase;">' + escH(previewBase.replace(/^https?:\/\//i, "")) + "</div>" +
      '<div id="tf-seo-fb-title" style="font-size:0.82rem;font-weight:700;color:#050505;margin:2px 0;">' + escH(previewOgTitle) + "</div>" +
      '<div id="tf-seo-fb-desc" style="font-size:0.72rem;color:#65676b;line-height:1.35;">' + escH(previewOgDesc) + "</div>" +
      "</div></div></div>" +
      // Page selector
      lbl("Stránka na úpravu") +
      '<select id="tf-seo-page-sel" style="' + inp + '">';

    PAGES.forEach(function (p) {
      html +=
        '<option value="' + escH(p.key) + '"' + (_selectedPageKey === p.key ? " selected" : "") + ">" +
        escH(p.label + " (" + p.key + ")") +
        "</option>";
    });
    html +=
      "</select>" +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0 3px;">' +
      '<span style="font-size:0.68rem;font-weight:700;color:#6b7280;text-transform:uppercase;">SEO Titulok (&lt;title&gt;)</span>' +
      '<span id="tf-seo-tlen" style="font-size:0.68rem;font-weight:700;color:' + tCol + ';">' + tLen + " / 60 znakov</span>" +
      "</div>" +
      '<input id="tf-seo-page-title" style="' + inp + '" value="' + escH(curPage.title || "") + '" placeholder="' + escH(seo.defaultTitle) + '" />' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0 3px;">' +
      '<span style="font-size:0.68rem;font-weight:700;color:#6b7280;text-transform:uppercase;">Meta popis (description)</span>' +
      '<span id="tf-seo-dlen" style="font-size:0.68rem;font-weight:700;color:' + dCol + ';">' + dLen + " / 160 znakov</span>" +
      "</div>" +
      '<textarea id="tf-seo-page-desc" rows="3" style="' + inp + 'resize:vertical;" placeholder="' + escH(seo.defaultDescription) + '">' + escH(curPage.description || "") + "</textarea>" +
      lbl("OpenGraph titulok pre Facebook/Messenger (og:title, nepovinné)") +
      '<input id="tf-seo-page-ogtitle" style="' + inp + '" value="' + escH(curPage.ogTitle || "") + '" placeholder="Ponechajte prázdne pre automatické prevzatie SEO titulku" />' +
      lbl("OpenGraph popis pre Facebook/Messenger (og:description, nepovinné)") +
      '<textarea id="tf-seo-page-ogdesc" rows="2" style="' + inp + 'resize:vertical;" placeholder="Ponechajte prázdne pre automatické prevzatie Meta popisu">' + escH(curPage.ogDescription || "") + "</textarea>" +
      lbl("Kľúčové slová pre túto stránku (nepovinné)") +
      '<input id="tf-seo-page-kw" style="' + inp + '" value="' + escH(curPage.keywords || "") + '" placeholder="Ponechajte prázdne pre globálne kľúčové slová" />' +
      '<label style="display:flex;align-items:center;gap:8px;margin-top:8px;font-size:0.78rem;color:#374151;cursor:pointer;">' +
      '<input type="checkbox" id="tf-seo-page-noindex"' + (curPage.noindex ? " checked" : "") + " />" +
      "<span>Skryť túto podstránku pred vyhľadávačmi (noindex)</span>" +
      "</label>" +
      // Global settings + Social networks
      secTitle("Globálne SEO & Sociálne siete (OpenGraph)") +
      lbl("Názov webu (og:site_name)") +
      '<input id="tf-seo-sitename" style="' + inp + '" value="' + escH(seo.siteName) + '" />' +
      lbl("Hlavná doména (Canonical URL, napr. https://www.tofako.sk)") +
      '<input id="tf-seo-canon" style="' + inp + '" type="url" value="' + escH(seo.canonicalBase) + '" placeholder="Automaticky podľa aktuálnej domény" />' +
      lbl("Obrázok zdieľania na Facebooku / Messengeri (og:image)") +
      '<select id="tf-seo-img-pick" style="' + inp + 'margin-bottom:5px;">' +
      '<option value="">— Vybrať z nahraných obrázkov —</option>';

    imageChoices.forEach(function (ch) {
      html += '<option value="' + escH(ch.url) + '"' + (seo.ogImage === ch.url ? " selected" : "") + ">" + escH(ch.label) + "</option>";
    });

    html +=
      "</select>" +
      '<input id="tf-seo-ogimg" style="' + inp + '" value="' + escH(seo.ogImage) + '" placeholder="/tofako-logo.png" />' +
      lbl("Facebook URL (sociálne siete & Schema.org sameAs)") +
      '<input id="tf-seo-fb" style="' + inp + '" type="url" value="' + escH(footer.facebook || "") + '" placeholder="https://www.facebook.com/..." />' +
      lbl("Instagram URL (sociálne siete & Schema.org sameAs)") +
      '<input id="tf-seo-ig" style="' + inp + '" type="url" value="' + escH(footer.instagram || "") + '" placeholder="https://www.instagram.com/..." />' +
      lbl("Globálne kľúčové slová (keywords)") +
      '<textarea id="tf-seo-kw" rows="2" style="' + inp + 'resize:vertical;">' + escH(seo.keywords) + "</textarea>" +
      '<label style="display:flex;align-items:center;gap:8px;margin-top:8px;font-size:0.78rem;color:#374151;cursor:pointer;">' +
      '<input type="checkbox" id="tf-seo-robots-idx"' + (seo.robotsIndex ? " checked" : "") + " />" +
      "<span>Povoliť vyhľadávačom indexovať web (index, follow)</span>" +
      "</label>" +
      // Schema.org Business details
      secTitle("Štruktúrované dáta pre Google (JSON-LD Schema.org / Bakery)") +
      lbl("Názov prevádzky (napr. Tofako – Pekáreň alebo Chlebotéka)") +
      '<input id="tf-seo-bname" style="' + inp + '" value="' + escH(seo.business.name) + '" />' +
      lbl("Právny názov firmy") +
      '<input id="tf-seo-blegal" style="' + inp + '" value="' + escH(seo.business.legalName) + '" />' +
      lbl("Otváracie hodiny (napr. Po-Pi 06:00-17:00, So 06:00-12:00)") +
      '<input id="tf-seo-bhours" style="' + inp + '" value="' + escH(seo.business.openingHours || "Mo-Fr 06:00-17:00, Sa 06:00-12:00") + '" placeholder="Mo-Fr 06:00-17:00, Sa 06:00-12:00" />' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">' +
      "<div>" + lbl("Rok založenia") + '<input id="tf-seo-bfound" style="' + inp + '" value="' + escH(seo.business.foundingDate) + '" /></div>' +
      "<div>" + lbl("Cenová úroveň") + '<input id="tf-seo-bprice" style="' + inp + '" value="' + escH(seo.business.priceRange) + '" /></div>' +
      "</div>" +
      lbl("Ulica a číslo") +
      '<input id="tf-seo-bstreet" style="' + inp + '" value="' + escH(seo.business.streetAddress) + '" />' +
      '<div style="display:grid;grid-template-columns:2fr 1fr;gap:6px;">' +
      "<div>" + lbl("Mesto") + '<input id="tf-seo-bcity" style="' + inp + '" value="' + escH(seo.business.addressLocality) + '" /></div>' +
      "<div>" + lbl("PSČ") + '<input id="tf-seo-bzip" style="' + inp + '" value="' + escH(seo.business.postalCode) + '" /></div>' +
      "</div>" +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">' +
      "<div>" + lbl("Telefón (Schema)") + '<input id="tf-seo-btel" style="' + inp + '" value="' + escH(seo.business.telephone) + '" /></div>' +
      "<div>" + lbl("E-mail (Schema)") + '<input id="tf-seo-bmail" style="' + inp + '" value="' + escH(seo.business.email) + '" /></div>' +
      "</div>" +
      // Verification tags
      secTitle("Overenie pre Google Search Console & Meta") +
      lbl("Google Search Console kód (google-site-verification)") +
      '<input id="tf-seo-gver" style="' + inp + '" value="' + escH(seo.googleVerification) + '" placeholder="Napr. abc123XYZ..." />' +
      lbl("Facebook / Meta overenie domény") +
      '<input id="tf-seo-fbver" style="' + inp + '" value="' + escH(seo.facebookVerification) + '" placeholder="Napr. xyz987..." />' +
      // Sitemap & Robots info
      secTitle("Sitemap & Robots") +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">' +
      '<a href="/sitemap.xml" target="_blank" rel="noopener" style="flex:1;text-align:center;padding:6px;background:#f3f4f6;border:1px solid #d1d5db;border-radius:6px;font-size:0.74rem;font-weight:600;color:#1f2937;text-decoration:none;">🗺️ Otvoriť sitemap.xml</a>' +
      '<a href="/robots.txt" target="_blank" rel="noopener" style="flex:1;text-align:center;padding:6px;background:#f3f4f6;border:1px solid #d1d5db;border-radius:6px;font-size:0.74rem;font-weight:600;color:#1f2937;text-decoration:none;">🤖 Otvoriť robots.txt</a>' +
      "</div>" +
      '<button type="button" id="tf-seo-dl-sitemap" style="width:100%;padding:6px;background:#fffbeb;border:1px solid #f59e0b;color:#92400e;border-radius:6px;font-size:0.74rem;font-weight:700;cursor:pointer;margin-bottom:12px;">📥 Stiahnuť sitemap.xml</button>' +
      '<button type="button" id="tf-seo-save" style="width:100%;padding:9px;background:#1f2937;color:#fff;border:none;border-radius:8px;font-size:0.84rem;font-weight:700;cursor:pointer;">💾 Uložiť SEO nastavenia</button>';

    panel.innerHTML = html;

    function syncFormIntoSeo() {
      var pKey = _selectedPageKey;
      var tVal = (panel.querySelector("#tf-seo-page-title") || {}).value || "";
      var dVal = (panel.querySelector("#tf-seo-page-desc") || {}).value || "";
      var otVal = (panel.querySelector("#tf-seo-page-ogtitle") || {}).value || "";
      var odVal = (panel.querySelector("#tf-seo-page-ogdesc") || {}).value || "";
      var kVal = (panel.querySelector("#tf-seo-page-kw") || {}).value || "";
      var niVal = !!(panel.querySelector("#tf-seo-page-noindex") || {}).checked;
      seo.pages[pKey] = {
        title: tVal,
        description: dVal,
        ogTitle: otVal,
        ogDescription: odVal,
        keywords: kVal,
        noindex: niVal,
      };
      if (pKey === "/") {
        if (tVal.trim()) seo.defaultTitle = tVal.trim();
        if (dVal.trim()) seo.defaultDescription = dVal.trim();
      }
      seo.siteName = (panel.querySelector("#tf-seo-sitename") || {}).value || DEFAULT_SEO.siteName;
      seo.canonicalBase = ((panel.querySelector("#tf-seo-canon") || {}).value || "").trim();
      seo.keywords = (panel.querySelector("#tf-seo-kw") || {}).value || "";
      seo.ogImage = ((panel.querySelector("#tf-seo-ogimg") || {}).value || "").trim() || "/tofako-logo.png";
      seo.robotsIndex = !!(panel.querySelector("#tf-seo-robots-idx") || {}).checked;
      seo.googleVerification = ((panel.querySelector("#tf-seo-gver") || {}).value || "").trim();
      seo.facebookVerification = ((panel.querySelector("#tf-seo-fbver") || {}).value || "").trim();
      seo.business = {
        name: (panel.querySelector("#tf-seo-bname") || {}).value || DEFAULT_SEO.business.name,
        legalName: (panel.querySelector("#tf-seo-blegal") || {}).value || DEFAULT_SEO.business.legalName,
        openingHours: (panel.querySelector("#tf-seo-bhours") || {}).value || DEFAULT_SEO.business.openingHours,
        foundingDate: (panel.querySelector("#tf-seo-bfound") || {}).value || "1992",
        priceRange: (panel.querySelector("#tf-seo-bprice") || {}).value || "€",
        streetAddress: (panel.querySelector("#tf-seo-bstreet") || {}).value || DEFAULT_SEO.business.streetAddress,
        addressLocality: (panel.querySelector("#tf-seo-bcity") || {}).value || DEFAULT_SEO.business.addressLocality,
        postalCode: (panel.querySelector("#tf-seo-bzip") || {}).value || DEFAULT_SEO.business.postalCode,
        addressCountry: "SK",
        telephone: (panel.querySelector("#tf-seo-btel") || {}).value || DEFAULT_SEO.business.telephone,
        email: (panel.querySelector("#tf-seo-bmail") || {}).value || DEFAULT_SEO.business.email,
      };
    }

    function updateLivePreviews() {
      var tVal = ((panel.querySelector("#tf-seo-page-title") || {}).value || "").trim() || seo.defaultTitle;
      var dVal = ((panel.querySelector("#tf-seo-page-desc") || {}).value || "").trim() || seo.defaultDescription;
      var otVal = ((panel.querySelector("#tf-seo-page-ogtitle") || {}).value || "").trim() || tVal;
      var odVal = ((panel.querySelector("#tf-seo-page-ogdesc") || {}).value || "").trim() || dVal;
      var canon = ((panel.querySelector("#tf-seo-canon") || {}).value || "").trim().replace(/\/+$/, "") || window.location.origin;
      var ogImgVal = ((panel.querySelector("#tf-seo-ogimg") || {}).value || "").trim() || "/tofako-logo.png";

      var serpU = panel.querySelector("#tf-seo-serp-url");
      var serpT = panel.querySelector("#tf-seo-serp-title");
      var serpD = panel.querySelector("#tf-seo-serp-desc");
      var fbDom = panel.querySelector("#tf-seo-fb-domain");
      var fbT = panel.querySelector("#tf-seo-fb-title");
      var fbD = panel.querySelector("#tf-seo-fb-desc");
      var fbImg = panel.querySelector("#tf-seo-fb-img");
      var tLenEl = panel.querySelector("#tf-seo-tlen");
      var dLenEl = panel.querySelector("#tf-seo-dlen");

      if (serpU) serpU.textContent = canon + (_selectedPageKey === "/" ? "/" : _selectedPageKey);
      if (serpT) serpT.textContent = tVal;
      if (serpD) serpD.textContent = dVal;
      if (fbDom) fbDom.textContent = canon.replace(/^https?:\/\//i, "");
      if (fbT) fbT.textContent = otVal;
      if (fbD) fbD.textContent = odVal;
      if (fbImg) fbImg.src = toAbsUrl(ogImgVal, window.location.origin);
      if (tLenEl) {
        tLenEl.textContent = tVal.length + " / 60 znakov";
        tLenEl.style.color = tVal.length >= 30 && tVal.length <= 65 ? "#16a34a" : "#d97706";
      }
      if (dLenEl) {
        dLenEl.textContent = dVal.length + " / 160 znakov";
        dLenEl.style.color = dVal.length >= 110 && dVal.length <= 165 ? "#16a34a" : "#d97706";
      }
    }

    var pageSel = panel.querySelector("#tf-seo-page-sel");
    if (pageSel) {
      pageSel.addEventListener("change", function () {
        syncFormIntoSeo();
        _selectedPageKey = pageSel.value;
        var nextCfg = Object.assign({}, cfg || {});
        nextCfg.content = Object.assign({}, (cfg && cfg.content) || {}, { seo: seo });
        cfg = nextCfg;
        renderSeoAdmin(panel, cfg, getPw);
      });
    }

    [
      "#tf-seo-page-title",
      "#tf-seo-page-desc",
      "#tf-seo-page-ogtitle",
      "#tf-seo-page-ogdesc",
      "#tf-seo-canon",
      "#tf-seo-ogimg",
    ].forEach(function (sel) {
      var el = panel.querySelector(sel);
      if (el) el.addEventListener("input", updateLivePreviews);
    });

    var pick = panel.querySelector("#tf-seo-img-pick");
    var ogInp = panel.querySelector("#tf-seo-ogimg");
    if (pick && ogInp) {
      pick.addEventListener("change", function () {
        if (pick.value) {
          ogInp.value = pick.value;
          updateLivePreviews();
        }
      });
    }

    var dlBtn = panel.querySelector("#tf-seo-dl-sitemap");
    if (dlBtn) {
      dlBtn.addEventListener("click", function () {
        syncFormIntoSeo();
        var xml = buildSitemapXmlString(cfg, seo.canonicalBase || window.location.origin);
        var blob = new Blob([xml], { type: "application/xml;charset=utf-8" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "sitemap.xml";
        document.body.appendChild(a);
        a.click();
        a.remove();
      });
    }

    var saveBtn = panel.querySelector("#tf-seo-save");
    if (saveBtn) {
      saveBtn.addEventListener("click", function () {
        syncFormIntoSeo();
        var pw = getPw();
        var fbVal = ((panel.querySelector("#tf-seo-fb") || {}).value || "").trim();
        var igVal = ((panel.querySelector("#tf-seo-ig") || {}).value || "").trim();
        fetch("/api/admin/config")
          .then(function (r) {
            return r.json();
          })
          .then(function (latest) {
            var content =
              latest && latest.content && typeof latest.content === "object"
                ? Object.assign({}, latest.content)
                : {};
            content.seo = seo;

            var nextFooter =
              latest && latest.footer && typeof latest.footer === "object"
                ? Object.assign({}, latest.footer)
                : {};
            var footerChanged =
              fbVal !== (nextFooter.facebook || "") || igVal !== (nextFooter.instagram || "");
            if (fbVal || nextFooter.facebook) nextFooter.facebook = fbVal;
            if (igVal || nextFooter.instagram) nextFooter.instagram = igVal;

            return fetch("/api/admin/config", {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + pw,
              },
              body: JSON.stringify({ content: content }),
            })
              .then(function (r) {
                return r.json();
              })
              .then(function (d) {
                if (!d || !d.ok) return d;
                if (!footerChanged) return d;
                return fetch("/api/admin/footer", {
                  method: "PUT",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: "Bearer " + pw,
                  },
                  body: JSON.stringify({ footer: nextFooter }),
                })
                  .then(function (r2) {
                    return r2.json();
                  })
                  .then(function (d2) {
                    if (d2 && d2.footer) d.footer = d2.footer;
                    return d;
                  });
              });
          })
          .then(function (d) {
            if (d && d.ok) {
              cfg = d;
              applySeoToDocument(d);
              var ok = panel.querySelector("#tf-seo-ok");
              if (ok) {
                ok.style.display = "block";
                setTimeout(function () {
                  ok.style.display = "none";
                }, 2500);
              }
            } else {
              var er = panel.querySelector("#tf-seo-err");
              if (er) {
                er.textContent = "✗ Chyba: " + ((d && d.error) || "neznáma");
                er.style.display = "block";
                setTimeout(function () {
                  er.style.display = "none";
                }, 3500);
              }
            }
          })
          .catch(function () {
            var er = panel.querySelector("#tf-seo-err");
            if (er) {
              er.textContent = "✗ Spojenie zlyhalo";
              er.style.display = "block";
              setTimeout(function () {
                er.style.display = "none";
              }, 3500);
            }
          });
      });
    }
  }

  window._tfSeo = {
    apply: applySeoToDocument,
    reload: loadSeoConfig,
    loadAdminPanel: loadAdminPanel,
  };

  window.addEventListener("tf-navigate", function () {
    applySeoToDocument();
  });
  window.addEventListener("popstate", function () {
    applySeoToDocument();
  });
  window.addEventListener("tf-lang-change", function () {
    applySeoToDocument();
  });

  document.addEventListener("DOMContentLoaded", function () {
    loadSeoConfig();
  });
  window.addEventListener("load", function () {
    if (!_cachedCfg) loadSeoConfig();
    else applySeoToDocument();
  });
})();
