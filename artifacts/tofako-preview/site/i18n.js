(function () {
  var LANG_STORAGE_KEY = "tf_lang";
  var SUPPORTED = ["sk", "en", "de", "uk"];
  var EXTRA_LANGS = ["en", "de", "uk"];

  var LANG_META = {
    sk: { code: "SK", name: "Slovenčina" },
    en: { code: "EN", name: "English", skName: "Angličtina" },
    de: { code: "DE", name: "Deutsch", skName: "Nemčina" },
    uk: { code: "UK", name: "Українська", skName: "Ukrajinčina" },
  };

  var FLAG_SVG = {
    sk: '<svg viewBox="0 0 30 20" width="20" height="14" aria-hidden="true"><rect width="30" height="20" fill="#ee1c25"/><rect width="30" height="13.33" fill="#0b4ea2"/><rect width="30" height="6.67" fill="#fff"/><path d="M7.5 5h6v5.2c0 2.6-3 4.3-3 4.3s-3-1.7-3-4.3V5z" fill="#ee1c25" stroke="#fff" stroke-width="0.7"/><path d="M10.5 6.4v5.6M9 7.8h3M8.7 9.6h3.6" stroke="#fff" stroke-width="0.85" stroke-linecap="round"/><path d="M8 12.6c.7-.8 1.5-.8 2.5 0 1-.8 1.8-.8 2.5 0v1.2c-.8.7-1.7 1.1-2.5 1.4-.8-.3-1.7-.7-2.5-1.4v-1.2z" fill="#0b4ea2"/></svg>',
    en: '<svg viewBox="0 0 30 20" width="20" height="14" aria-hidden="true"><rect width="30" height="20" fill="#012169"/><path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="3.6"/><path d="M0 0L30 20M30 0L0 20" stroke="#c8102e" stroke-width="2"/><path d="M15 0v20M0 10h30" stroke="#fff" stroke-width="6"/><path d="M15 0v20M0 10h30" stroke="#c8102e" stroke-width="3.4"/></svg>',
    de: '<svg viewBox="0 0 30 20" width="20" height="14" aria-hidden="true"><rect width="30" height="6.67" y="0" fill="#111"/><rect width="30" height="6.67" y="6.67" fill="#dd0000"/><rect width="30" height="6.67" y="13.33" fill="#ffce00"/></svg>',
    uk: '<svg viewBox="0 0 30 20" width="20" height="14" aria-hidden="true"><rect width="30" height="10" y="0" fill="#0057b7"/><rect width="30" height="10" y="10" fill="#ffd700"/></svg>',
  };

  var GROUPS = [
    {
      id: "nav",
      label: "Navigácia a hlavička",
      entries: [
        {
          sk: "O nás",
          en: "About Us",
          de: "Über uns",
          uk: "Про нас",
        },
        {
          sk: "Galéria",
          en: "Gallery",
          de: "Galerie",
          uk: "Галерея",
        },
        {
          sk: "Kontakt",
          en: "Contact",
          de: "Kontakt",
          uk: "Контакти",
        },
        {
          sk: "Veľkoodberatelia",
          en: "Wholesale",
          de: "Großhandel",
          uk: "Оптовим клієнтам",
        },
        {
          sk: "Produkty",
          en: "Products",
          de: "Produkte",
          uk: "Продукція",
        },
        {
          sk: "Pracovné ponuky",
          en: "Careers",
          de: "Karriere",
          uk: "Вакансії",
        },
        {
          sk: "Naše predajne",
          en: "Our Stores",
          de: "Unsere Filialen",
          uk: "Наші магазини",
        },
        {
          sk: "Chlebíčky a kanapky",
          en: "Open Sandwiches & Canapés",
          de: "Brötchen & Canapés",
          uk: "Бутерброди та канапки",
        },
        {
          sk: "Otváracie hodiny - sviatky",
          en: "Holiday Opening Hours",
          de: "Feiertagsöffnungszeiten",
          uk: "Графік на свята",
        },
        {
          sk: "Berieme objednávky na chlebíčky a kanapky — navštívte nás osobne alebo zavolajte na 0908 753 993",
          en: "We take orders for open sandwiches and canapés — visit us in person or call +421 908 753 993",
          de: "Wir nehmen Bestellungen für Brötchen und Canapés entgegen — besuchen Sie uns persönlich oder rufen Sie +421 908 753 993 an",
          uk: "Приймаємо замовлення на бутерброди та канапки — завітайте до нас особисто або телефонуйте за номером +421 908 753 993",
        },
        {
          sk: "Berieme objednávky na chlebíčky a kanapky — navštívte nás osobne alebo zavolajte na",
          en: "We take orders for open sandwiches and canapés — visit us in person or call",
          de: "Wir nehmen Bestellungen für Brötchen und Canapés entgegen — besuchen Sie uns persönlich oder rufen Sie an unter",
          uk: "Приймаємо замовлення на бутерброди та канапки — завітайте до нас особисто або телефонуйте за номером",
        },
      ],
    },
    {
      id: "home",
      label: "Úvod / O nás",
      entries: [
        {
          sk: "Od roku 1992",
          en: "Since 1992",
          de: "Seit 1992",
          uk: "З 1992 року",
        },
        {
          sk: "Pekáreň",
          en: "A Bakery",
          de: "Eine Bäckerei",
          uk: "Пекарня",
        },
        {
          sk: "pre lepší deň",
          en: "for a better day",
          de: "für einen besseren Tag",
          uk: "для кращого дня",
        },
        {
          sk: "Sme rodinná pekáreň, ktorá každý deň pečie čerstvé a chutné pečivo s láskou a remeselnou starostlivosťou. Pretože veríme, že poctivý chlieb robí deň krajším.",
          en: "We are a family bakery that bakes fresh, delicious pastries every day with love and artisan care. Because we believe honest bread makes the day brighter.",
          de: "Wir sind eine Familienbäckerei, die jeden Tag frisches und köstliches Gebäck mit Liebe und handwerklicher Sorgfalt backt. Denn wir glauben, dass ehrliches Brot den Tag schöner macht.",
          uk: "Ми — сімейна пекарня, яка щодня випікає свіжу та смачну випічку з любов'ю та ремісничою турботою. Бо ми віримо, що справжній хліб робить день кращим.",
        },
        {
          sk: "Nájsť predajňu",
          en: "Find a Store",
          de: "Filiale finden",
          uk: "Знайти магазин",
        },
        {
          sk: "Ponuka chlebíčkov",
          en: "Sandwich Menu",
          de: "Brötchen-Angebot",
          uk: "Меню бутербродів",
        },
        {
          sk: "Poctivá rodinná pekáreň z východu",
          en: "Honest family bakery from Eastern Slovakia",
          de: "Ehrliche Familienbäckerei aus dem Osten",
          uk: "Справжня сімейна пекарня зі сходу",
        },
        {
          sk: "Sme rodinná pekáreň, ktorá vznikla v roku 1992. Ako rodina sme sa zhodli na tom, že keď sa raz spoločne pustíme do podnikania, chceme pracovať na niečom, čo bude poctivé a bude to pre ľudí prínosom.",
          en: "We are a family bakery founded in 1992. As a family, we agreed that if we ever started a business together, we wanted to work on something honest that would benefit people.",
          de: "Wir sind eine Familienbäckerei, die 1992 gegründet wurde. Als Familie waren wir uns einig, dass wir, wenn wir gemeinsam ein Unternehmen gründen, an etwas Ehrlichem arbeiten wollen, das den Menschen zugutekommt.",
          uk: "Ми — сімейна пекарня, заснована у 1992 році. Як сім'я, ми вирішили, що якщо розпочнемо спільну справу, то хочемо працювати над чимось чесним і корисним для людей.",
        },
        {
          sk: "Začínali sme v malých priestoroch a postupne sme rozširovali výrobné priestory. Neskôr sme k výrobe a podnikovej predajni začali pridávať aj vlastné špecializované predajne.",
          en: "We started in small premises and gradually expanded our production facilities. Later, alongside production and our factory shop, we began adding our own specialized stores.",
          de: "Wir begannen in kleinen Räumlichkeiten und erweiterten schrittweise unsere Produktionsflächen. Später fügten wir neben der Produktion und dem Werksverkauf auch eigene Fachgeschäfte hinzu.",
          uk: "Ми починали з невеликих приміщень і поступово розширювали виробництво. Згодом до виробництва та фірмового магазину ми почали додавати власні спеціалізовані крамниці.",
        },
        {
          sk: "V súčasnosti produkujeme široký sortiment — od rôznych druhov chleba, sladkého a slaného pečiva, až po cukrárske výrobky.",
          en: "Today we produce a wide range of products — from various types of bread, sweet and savory pastries, to confectionery.",
          de: "Heute produzieren wir ein breites Sortiment — von verschiedenen Brotsorten über süßes und herzhaftes Gebäck bis hin zu Konditoreiwaren.",
          uk: "Сьогодні ми виготовляємо широкий асортимент — від різних видів хліба, солодкої та солоної випічки до кондитерських виробів.",
        },
        {
          sk: "rokov tradície",
          en: "years of tradition",
          de: "Jahre Tradition",
          uk: "років традицій",
        },
        {
          sk: "predajní",
          en: "stores",
          de: "Filialen",
          uk: "магазинів",
        },
        {
          sk: "každý deň",
          en: "every day",
          de: "jeden Tag",
          uk: "щодня",
        },
        {
          sk: "čerstvé pečivo",
          en: "fresh pastries",
          de: "frisches Gebäck",
          uk: "свіжа випічка",
        },
        {
          sk: "Pozrieť galériu",
          en: "View Gallery",
          de: "Galerie ansehen",
          uk: "Переглянути галерею",
        },
        {
          sk: "Naša ponuka",
          en: "Our Offer",
          de: "Unser Angebot",
          uk: "Наша пропозиція",
        },
        {
          sk: "Čo u nás nájdete",
          en: "What You'll Find Here",
          de: "Was Sie bei uns finden",
          uk: "Що ви знайдете у нас",
        },
        {
          sk: "Každý deň čerstvé pečivo, chutné chlebíčky a oveľa viac priamo z našej pekárne.",
          en: "Fresh pastries every day, tasty open sandwiches and much more straight from our bakery.",
          de: "Jeden Tag frisches Gebäck, leckere Brötchen und vieles mehr direkt aus unserer Bäckerei.",
          uk: "Щодня свіжа випічка, смачні бутерброди та багато іншого прямо з нашої пекарні.",
        },
        {
          sk: "Chlieb & pečivo",
          en: "Bread & Pastries",
          de: "Brot & Gebäck",
          uk: "Хліб та випічка",
        },
        {
          sk: "Každý deň čerstvý chlieb, rožky, bagety a celý rad pečiva pečeného tradičným remeselným spôsobom.",
          en: "Fresh bread, rolls, baguettes and a full range of pastries baked in a traditional artisan way every day.",
          de: "Jeden Tag frisches Brot, Brötchen, Baguettes und eine ganze Reihe von Gebäck, gebacken nach traditioneller Handwerkskunst.",
          uk: "Щодня свіжий хліб, рогалики, багети та широкий вибір випічки, приготованої за традиційними ремісничими рецептами.",
        },
        {
          sk: "Zobraziť produkty",
          en: "View Products",
          de: "Produkte ansehen",
          uk: "Переглянути продукцію",
        },
        {
          sk: "Chlebíčky & kanapky",
          en: "Open Sandwiches & Canapés",
          de: "Brötchen & Canapés",
          uk: "Бутерброди та канапки",
        },
        {
          sk: "Ručne pripravované chlebíčky a kanapky na objednávku — pre oslavy, firemné akcie aj bežný pracovný deň.",
          en: "Handmade open sandwiches and canapés made to order — for celebrations, corporate events and everyday occasions.",
          de: "Handgefertigte Brötchen und Canapés auf Bestellung — für Feiern, Firmenveranstaltungen und den Alltag.",
          uk: "Бутерброди та канапки ручної роботи на замовлення — для свят, корпоративних заходів та буднів.",
        },
        {
          sk: "Pozrieť ponuku",
          en: "View Menu",
          de: "Angebot ansehen",
          uk: "Переглянути меню",
        },
        {
          sk: "Cukrárske výrobky",
          en: "Confectionery",
          de: "Konditoreiwaren",
          uk: "Кондитерські вироби",
        },
        {
          sk: "Sladké zákusky, torty a cukrárske špeciality pre každú príležitosť — vyrobené s láskou k remeslu.",
          en: "Sweet pastries, cakes and confectionery specialties for every occasion — crafted with love.",
          de: "Süße Teilchen, Torten und Konditoreispezialitäten für jeden Anlass — mit Liebe zum Handwerk hergestellt.",
          uk: "Солодкі тістечка, торти та кондитерські вироби для будь-якої нагоди — створені з любов'ю до ремесла.",
        },
        {
          sk: "Viac informácií",
          en: "More Information",
          de: "Mehr Informationen",
          uk: "Детальніше",
        },
        {
          sk: "Objednajte si chlebíčky",
          en: "Order Open Sandwiches",
          de: "Brötchen bestellen",
          uk: "Замовте бутерброди",
        },
        {
          sk: "Zavolajte nám alebo navštívte niektorú z našich predajní a my sa o vás postaráme.",
          en: "Call us or visit one of our stores and we will take care of you.",
          de: "Rufen Sie uns an oder besuchen Sie eine unserer Filialen und wir kümmern uns um Sie.",
          uk: "Зателефонуйте нам або завітайте до одного з наших магазинів, і ми подбаємо про вас.",
        },
      ],
    },
    {
      id: "products",
      label: "Produkty a Chlebíčky",
      entries: [
        {
          sk: "Naše produkty",
          en: "Our Products",
          de: "Unsere Produkte",
          uk: "Наша продукція",
        },
        {
          sk: "Čerstvé pečivo, chlebíčky a cukrárske výrobky priamo z našej pekárne",
          en: "Fresh pastries, open sandwiches and confectionery straight from our bakery",
          de: "Frisches Gebäck, Brötchen und Konditoreiwaren direkt aus unserer Bäckerei",
          uk: "Свіжа випічка, бутерброди та кондитерські вироби прямо з нашої пекарні",
        },
        {
          sk: "Objednávky a bližšie informácie o našich poctivých produktoch sa môžete dozvedieť osobne na niektorej našej prevádzke alebo telefonicky na tel. čísle 0908 753 993.",
          en: "You can place orders and learn more about our honest products in person at any of our stores or by phone at +421 908 753 993.",
          de: "Bestellungen und nähere Informationen zu unseren ehrlichen Produkten erhalten Sie persönlich in einer unserer Filialen oder telefonisch unter +421 908 753 993.",
          uk: "Замовити та дізнатися більше про нашу продукцію ви можете особисто в будь-якому з наших магазинів або за телефоном +421 908 753 993.",
        },
        {
          sk: "Objednávky a bližšie informácie o našich poctivých produktoch sa môžete dozvedieť osobne na niektorej našej prevádzke alebo telefonicky na tel. čísle",
          en: "You can place orders and learn more about our honest products in person at any of our stores or by phone at",
          de: "Bestellungen und nähere Informationen zu unseren ehrlichen Produkten erhalten Sie persönlich in einer unserer Filialen oder telefonisch unter",
          uk: "Замовити та дізнатися більше про нашу продукцію ви можете особисто в будь-якому з наших магазинів або за телефоном",
        },
        {
          sk: "Ponúkame širokú škálu čerstvého pečiva, chlebíčkov, kanapiek a cukrárskych výrobkov. Všetko pečieme každý deň s láskou a remeselnou starostlivosťou priamo v Sečovciach.",
          en: "We offer a wide variety of fresh pastries, open sandwiches, canapés and confectionery. Everything is baked daily with love and artisan care right in Sečovce.",
          de: "Wir bieten eine große Auswahl an frischem Gebäck, Brötchen, Canapés und Konditoreiwaren. Alles wird täglich mit Liebe und handwerklicher Sorgfalt direkt in Sečovce gebacken.",
          uk: "Ми пропонуємо широкий вибір свіжої випічки, бутербродів, канапок та кондитерських виробів. Усе випікаємо щодня з любов'ю та майстерністю у Сечовцях.",
        },
        {
          sk: "Na stiahnutie",
          en: "Downloads",
          de: "Downloads",
          uk: "Для завантаження",
        },
        {
          sk: "Ponuka na stiahnutie",
          en: "Downloadable Menu",
          de: "Angebot zum Herunterladen",
          uk: "Меню для завантаження",
        },
        {
          sk: "Stiahnite si aktuálnu ponuku našich produktov vo formáte PDF.",
          en: "Download our current product catalog in PDF format.",
          de: "Laden Sie unser aktuelles Produktangebot im PDF-Format herunter.",
          uk: "Завантажте актуальний каталог нашої продукції у форматі PDF.",
        },
        {
          sk: "Ponuka kanapiek",
          en: "Canapé Menu",
          de: "Canapés-Angebot",
          uk: "Меню канапок",
        },
        {
          sk: "Katalóg produktov",
          en: "Product Catalog",
          de: "Produktkatalog",
          uk: "Каталог продукції",
        },
        {
          sk: "Stiahnuť PDF",
          en: "Download PDF",
          de: "PDF herunterladen",
          uk: "Завантажити PDF",
        },
        {
          sk: "Čoskoro k dispozícii",
          en: "Coming soon",
          de: "Demnächst verfügbar",
          uk: "Незабаром буде доступно",
        },
        {
          sk: "Zaujala vás naša ponuka?",
          en: "Interested in Our Offer?",
          de: "Interessiert an unserem Angebot?",
          uk: "Зацікавила наша пропозиція?",
        },
        {
          sk: "Kontaktujte nás alebo navštívte niektorú z našich predajní.",
          en: "Contact us or visit one of our stores.",
          de: "Kontaktieren Sie uns oder besuchen Sie eine unserer Filialen.",
          uk: "Зв'яжіться з нами або завітайте до одного з наших магазинів.",
        },
        {
          sk: "Ponuka chlebíčkov a kanapiek",
          en: "Open Sandwiches & Canapés Menu",
          de: "Brötchen- und Canapés-Angebot",
          uk: "Меню бутербродів та канапок",
        },
        {
          sk: "Ručne pripravované na objednávku — ideálne na každú príležitosť",
          en: "Handmade to order — ideal for every occasion",
          de: "Handgefertigt auf Bestellung — ideal für jeden Anlass",
          uk: "Приготовані вручну на замовлення — ідеально для будь-якої події",
        },
        {
          sk: "Objednávky prijímame osobne na každej našej prevádzke alebo na telefónnom čísle 0908 753 993.",
          en: "We accept orders in person at every store or by phone at +421 908 753 993.",
          de: "Bestellungen nehmen wir persönlich in jeder Filiale oder telefonisch unter +421 908 753 993 entgegen.",
          uk: "Приймаємо замовлення особисто в кожному нашому магазині або за телефоном +421 908 753 993.",
        },
        {
          sk: "Objednávky prijímame osobne na každej našej prevádzke alebo na telefónnom čísle",
          en: "We accept orders in person at every store or by phone at",
          de: "Bestellungen nehmen wir persönlich in jeder Filiale oder telefonisch unter",
          uk: "Приймаємо замовлення особисто в кожному нашому магазині або за телефоном",
        },
        {
          sk: "Klasické slovenské chlebíčky s rôznymi náplňami — šunkové, vajíčkové, rybičkové, zeleninové a ďalšie.",
          en: "Classic Slovak open sandwiches with various toppings — ham, egg, fish, vegetable and more.",
          de: "Klassische slowakische belegte Brötchen mit verschiedenen Belägen — Schinken, Ei, Fisch, Gemüse und mehr.",
          uk: "Класичні словацькі бутерброди з різними начинками — шинкові, яєчні, рибні, овочеві та інші.",
        },
        {
          sk: "Elegantné miniatúrne kanapky — perfektné na rauty, recepcie, firemné akcie a slávnostné príležitosti.",
          en: "Elegant miniature canapés — perfect for banquets, receptions, corporate events and festive occasions.",
          de: "Elegante Miniatur-Canapés — perfekt für Empfänge, Firmenfeiern und festliche Anlässe.",
          uk: "Елегантні мініатюрні канапки — ідеальні для фуршетів, прийомів, корпоративів та урочистих подій.",
        },
        {
          sk: "Stiahnuť ponuku",
          en: "Download Menu",
          de: "Angebot herunterladen",
          uk: "Завантажити меню",
        },
        {
          sk: "Objednávky na akcie a oslavy",
          en: "Orders for Events & Celebrations",
          de: "Bestellungen für Events & Feiern",
          uk: "Замовлення на події та свята",
        },
        {
          sk: "Pripravíme vám chlebíčky a kanapky na mieru — na firemné stretnutia, narodeninové oslavy, svadby či iné špeciálne príležitosti. Kontaktujte nás s dostatočným predstihom.",
          en: "We will prepare custom open sandwiches and canapés for corporate meetings, birthday parties, weddings or other special occasions. Please contact us well in advance.",
          de: "Wir bereiten maßgeschneiderte Brötchen und Canapés für Geschäftstreffen, Geburtstagsfeiern, Hochzeiten oder andere besondere Anlässe zu. Kontaktieren Sie uns rechtzeitig.",
          uk: "Ми приготуємо для вас бутерброди та канапки на замовлення — для ділових зустрічей, днів народжень, весіль та інших особливих подій. Звертайтеся до нас завчасно.",
        },
        {
          sk: "Napísať nám",
          en: "Write to Us",
          de: "Schreiben Sie uns",
          uk: "Написати нам",
        },
        {
          sk: "Kde objednať",
          en: "Where to Order",
          de: "Wo bestellen",
          uk: "Де замовити",
        },
        {
          sk: "Objednávky priamo v predajniach",
          en: "Orders Directly in Stores",
          de: "Bestellungen direkt in den Filialen",
          uk: "Замовлення безпосередньо в магазинах",
        },
        {
          sk: "Chlebíčky a kanapky môžete objednať osobne v predajniach, kde ponúkame studenú kuchyňu.",
          en: "You can order open sandwiches and canapés in person at stores offering cold kitchen items.",
          de: "Brötchen und Canapés können Sie persönlich in den Filialen bestellen, in denen wir kalte Küche anbieten.",
          uk: "Бутерброди та канапки можна замовити особисто в магазинах, де представлена холодна кухня.",
        },
        {
          sk: "Všetky predajne",
          en: "All Stores",
          de: "Alle Filialen",
          uk: "Усі магазини",
        },
        {
          sk: "Zväčšite kliknutím na obrázok",
          en: "Click on image to enlarge",
          de: "Zum Vergrößern auf das Bild klicken",
          uk: "Натисніть на зображення, щоб збільшити",
        },
      ],
    },
    {
      id: "gallery",
      label: "Galéria",
      entries: [
        {
          sk: "Naše výrobky, predajne a každodenná práca s láskou",
          en: "Our products, stores and daily work with love",
          de: "Unsere Produkte, Filialen und tägliche Arbeit mit Liebe",
          uk: "Наші вироби, магазини та щоденна праця з любов'ю",
        },
        {
          sk: "Ďalšie fotografie nájdete na našich sociálnych sieťach",
          en: "Find more photos on our social media",
          de: "Weitere Fotos finden Sie auf unseren sozialen Netzwerken",
          uk: "Більше фотографій ви знайдете в наших соціальних мережах",
        },
      ],
    },
    {
      id: "stores",
      label: "Predajne",
      entries: [
        {
          sk: "Nájdite nás v mestách Košického a Prešovského kraja",
          en: "Find us in cities of the Košice and Prešov regions",
          de: "Finden Sie uns in den Städten der Regionen Košice und Prešov",
          uk: "Знайдіть нас у містах Кошицького та Пряшівського країв",
        },
        {
          sk: "Kde nás nájdete",
          en: "Where to Find Us",
          de: "Wo Sie uns finden",
          uk: "Де нас знайти",
        },
        {
          sk: "15+ predajní vo vašom okolí",
          en: "15+ stores near you",
          de: "15+ Filialen in Ihrer Nähe",
          uk: "15+ магазинів поруч із вами",
        },
        {
          sk: "Sme prítomní vo viacerých mestách. Každá naša predajňa ponúka čerstvé pečivo priamo z pekárne.",
          en: "We are present in several cities. Every store offers fresh pastries straight from the bakery.",
          de: "Wir sind in mehreren Städten vertreten. Jede unserer Filialen bietet frisches Gebäck direkt aus der Bäckerei.",
          uk: "Ми представлені в багатьох містах. Кожен наш магазин пропонує свіжу випічку прямо з пекарні.",
        },
        {
          sk: "Otváracie hodiny:",
          en: "Opening Hours:",
          de: "Öffnungszeiten:",
          uk: "Години роботи:",
        },
        {
          sk: "Kontakt na prevádzku:",
          en: "Store Contact:",
          de: "Filialkontakt:",
          uk: "Контакт магазину:",
        },
        {
          sk: "Navigácia k predajni (mapa)",
          en: "Directions to Store (Map)",
          de: "Navigation zur Filiale (Karte)",
          uk: "Навігація до магазину (карта)",
        },
        {
          sk: "Po – Pia",
          en: "Mon – Fri",
          de: "Mo – Fr",
          uk: "Пн – Пт",
        },
        {
          sk: "Sobota",
          en: "Saturday",
          de: "Samstag",
          uk: "Субота",
        },
        {
          sk: "Nedeľa",
          en: "Sunday",
          de: "Sonntag",
          uk: "Неділя",
        },
        {
          sk: "Zatvorené",
          en: "Closed",
          de: "Geschlossen",
          uk: "Зачинено",
        },
        {
          sk: "Ambulantný predaj",
          en: "Mobile Sales",
          de: "Mobiler Verkauf",
          uk: "Виїзна торгівля",
        },
        {
          sk: "Predaj po dedinách a mestách",
          en: "Sales across villages and towns",
          de: "Verkauf in Dörfern und Städten",
          uk: "Продаж у селах та містах",
        },
        {
          sk: "Naše poctivé výrobky predávame aj po dedinách a mestách, kde nemáme vlastné predajne. Ak máte záujem o informácie o ambulantnom predaji vo vašej obci, kontaktujte nás.",
          en: "We also sell our honest products in villages and towns where we don't have our own stores. If you'd like information about mobile sales in your municipality, contact us.",
          de: "Wir verkaufen unsere ehrlichen Produkte auch in Dörfern und Städten, in denen wir keine eigenen Filialen haben. Wenn Sie Informationen zum mobilen Verkauf in Ihrer Gemeinde wünschen, kontaktieren Sie uns.",
          uk: "Ми також продаємо наші вироби у селах і містах, де немає наших власних магазинів. Якщо вас цікавить інформація про виїзну торгівлю у вашій громаді, зв'яжіться з нами.",
        },
        {
          sk: "Predaj chlieb, pečivo, cukrárske výrobky, studená kuchyňa",
          en: "Sale of bread, pastries, confectionery, cold kitchen",
          de: "Verkauf von Brot, Gebäck, Konditoreiwaren, kalte Küche",
          uk: "Продаж хліба, випічки, кондитерських виробів, холодної кухні",
        },
        {
          sk: "Predaj chlieb, pečivo, cukrárske výrobky",
          en: "Sale of bread, pastries, confectionery",
          de: "Verkauf von Brot, Gebäck, Konditoreiwaren",
          uk: "Продаж хліба, випічки, кондитерських виробів",
        },
        {
          sk: "🥪 Ponuka chlebíčkov",
          en: "🥪 Sandwich Menu",
          de: "🥪 Brötchen-Angebot",
          uk: "🥪 Меню бутербродів",
        },
        {
          sk: "🍱 Ponuka kanapiek",
          en: "🍱 Canapé Menu",
          de: "🍱 Canapés-Angebot",
          uk: "🍱 Меню канапок",
        },
        {
          sk: "👉 Klikni TU pre zobrazenie predajní",
          en: "👉 Click HERE to show stores",
          de: "👉 Hier klicken, um Filialen anzuzeigen",
          uk: "👉 Натисніть ТУТ, щоб показати магазини",
        },
        {
          sk: "👉 Klikni TU pre skrytie predajní",
          en: "👉 Click HERE to hide stores",
          de: "👉 Hier klicken, um Filialen auszublenden",
          uk: "👉 Натисніть ТУТ, щоб приховати магазини",
        },
      ],
    },
    {
      id: "wholesale",
      label: "Veľkoodberatelia",
      entries: [
        {
          sk: "Spolupráca pre firmy, reštaurácie, kaviarne a maloobchodné prevádzky",
          en: "Cooperation for companies, restaurants, cafés and retail stores",
          de: "Zusammenarbeit für Firmen, Restaurants, Cafés und Einzelhandelsbetriebe",
          uk: "Співпраця для компаній, ресторанів, кав'ярень та роздрібних магазинів",
        },
        {
          sk: "Pre firmy",
          en: "For Business",
          de: "Für Unternehmen",
          uk: "Для бізнесу",
        },
        {
          sk: "Pečivo pre váš biznis",
          en: "Pastries for Your Business",
          de: "Gebäck für Ihr Geschäft",
          uk: "Випічка для вашого бізнесу",
        },
        {
          sk: "Spolupracujeme s reštauráciami, kaviarnami, hotelmi, školami a ďalšími prevádzkami, ktoré potrebujú pravidelné zásoby čerstvého pečiva. Ponúkame flexibilné podmienky a osobný prístup.",
          en: "We partner with restaurants, cafés, hotels, schools and other businesses that need regular supplies of fresh pastries. We offer flexible terms and a personal approach.",
          de: "Wir arbeiten mit Restaurants, Cafés, Hotels, Schulen und anderen Betrieben zusammen, die regelmäßige Lieferungen von frischem Gebäck benötigen. Wir bieten flexible Konditionen und einen persönlichen Ansatz.",
          uk: "Ми співпрацюємо з ресторанами, кав'ярнями, готелями, школами та іншими закладами, яким потрібне регулярне постачання свіжої випічки. Пропонуємо гнучкі умови та індивідуальний підхід.",
        },
        {
          sk: "Kontaktujte nás a dohodneme sa na podmienkach spolupráce, ktoré budú vyhovovať vám aj nám.",
          en: "Contact us and we will agree on cooperation terms that suit both you and us.",
          de: "Kontaktieren Sie uns und wir vereinbaren Kooperationsbedingungen, die für Sie und uns passen.",
          uk: "Зв'яжіться з нами, і ми узгодимо умови співпраці, які підійдуть вам і нам.",
        },
        {
          sk: "Záujem o spoluprácu?",
          en: "Interested in Cooperating?",
          de: "Interesse an einer Zusammenarbeit?",
          uk: "Зацікавлені у співпраці?",
        },
        {
          sk: "Kontaktujte nás telefonicky alebo emailom a dohodnem sa na stretnutí a podmienkach.",
          en: "Contact us by phone or email to arrange a meeting and discuss terms.",
          de: "Kontaktieren Sie uns telefonisch oder per E-Mail, um ein Treffen und die Konditionen zu vereinbaren.",
          uk: "Зв'яжіться з нами телефоном або електронною поштою, і ми домовимося про зустріч та умови.",
        },
        {
          sk: "Prečo my?",
          en: "Why Us?",
          de: "Warum wir?",
          uk: "Чому саме ми?",
        },
        {
          sk: "Výhody spolupráce s Tofako",
          en: "Benefits of Working with Tofako",
          de: "Vorteile der Zusammenarbeit mit Tofako",
          uk: "Переваги співпраці з Tofako",
        },
        {
          sk: "Rozvoz",
          en: "Delivery",
          de: "Lieferung",
          uk: "Доставка",
        },
        {
          sk: "Zabezpečujeme pravidelný rozvoz čerstvého pečiva priamo na vaše prevádzky.",
          en: "We provide regular delivery of fresh pastries directly to your premises.",
          de: "Wir sorgen für die regelmäßige Lieferung von frischem Gebäck direkt zu Ihren Betrieben.",
          uk: "Ми забезпечуємо регулярну доставку свіжої випічки безпосередньо до ваших закладів.",
        },
        {
          sk: "Individuálne podmienky",
          en: "Custom Terms",
          de: "Individuelle Konditionen",
          uk: "Індивідуальні умови",
        },
        {
          sk: "Pre veľkoodberateľov ponúkame špeciálne ceny a zmluvné podmienky.",
          en: "We offer special prices and contractual terms for wholesale customers.",
          de: "Für Großkunden bieten wir Sonderpreise und individuelle Vertragsbedingungen.",
          uk: "Для оптових клієнтів ми пропонуємо спеціальні ціни та договірні умови.",
        },
        {
          sk: "Široký sortiment",
          en: "Wide Assortment",
          de: "Breites Sortiment",
          uk: "Широкий асортимент",
        },
        {
          sk: "Celý náš sortiment vrátane špeciálnych objednávok podľa vašich požiadaviek.",
          en: "Our entire range including custom orders tailored to your requirements.",
          de: "Unser gesamtes Sortiment einschließlich Sonderbestellungen nach Ihren Wünschen.",
          uk: "Увесь наш асортимент, включаючи спеціальні замовлення за вашими вимогами.",
        },
        {
          sk: "Spoľahlivosť",
          en: "Reliability",
          de: "Zuverlässigkeit",
          uk: "Надійність",
        },
        {
          sk: "Viac ako 30 rokov skúseností a overená spolupráca s desiatkami partnerov.",
          en: "Over 30 years of experience and proven cooperation with dozens of partners.",
          de: "Über 30 Jahre Erfahrung und bewährte Zusammenarbeit mit Dutzenden von Partnern.",
          uk: "Понад 30 років досвіду та перевірена співпраця з десятками партнерів.",
        },
        {
          sk: "Kvalita",
          en: "Quality",
          de: "Qualität",
          uk: "Якість",
        },
        {
          sk: "Poctivé výrobky z kvalitných surovín, pečené každý deň čerstvé.",
          en: "Honest products from quality ingredients, baked fresh every day.",
          de: "Ehrliche Produkte aus hochwertigen Zutaten, jeden Tag frisch gebacken.",
          uk: "Якісні вироби з добірних інгредієнтів, випечені щодня свіжими.",
        },
        {
          sk: "Zákaznícky servis",
          en: "Customer Service",
          de: "Kundenservice",
          uk: "Клієнтський сервіс",
        },
        {
          sk: "Osobný prístup a priama komunikácia s naším tímom.",
          en: "Personal approach and direct communication with our team.",
          de: "Persönlicher Ansatz und direkte Kommunikation mit unserem Team.",
          uk: "Індивідуальний підхід та пряма комунікація з нашою командою.",
        },
      ],
    },
    {
      id: "careers",
      label: "Pracovné ponuky",
      entries: [
        {
          sk: "Pridajte sa k nášmu tímu — hľadáme šikovných ľudí s chuťou pracovať",
          en: "Join our team — we are looking for capable people eager to work",
          de: "Werden Sie Teil unseres Teams — wir suchen engagierte Mitarbeiter",
          uk: "Приєднуйтесь до нашої команди — шукаємо здібних людей із бажанням працювати",
        },
        {
          sk: "Prečo Tofako?",
          en: "Why Tofako?",
          de: "Warum Tofako?",
          uk: "Чому Tofako?",
        },
        {
          sk: "Práca v rodinnej pekárni",
          en: "Working at a Family Bakery",
          de: "Arbeit in einer Familienbäckerei",
          uk: "Робота в сімейній пекарні",
        },
        {
          sk: "Sme rodinná firma s priateľskou atmosférou, kde si každý zamestnanec váži. Ponúkame stabilné pracovné miesto s možnosťou rozvoja v potravinárskom odvetví.",
          en: "We are a family company with a friendly atmosphere where every employee is valued. We offer a stable job with opportunities for growth in the food industry.",
          de: "Wir sind ein Familienunternehmen mit freundlicher Atmosphäre, in dem jeder Mitarbeiter geschätzt wird. Wir bieten einen sicheren Arbeitsplatz mit Entwicklungsmöglichkeiten in der Lebensmittelbranche.",
          uk: "Ми — сімейна компанія з дружньою атмосферою, де цінують кожного працівника. Пропонуємо стабільну роботу з можливістю розвитку в харчовій галузі.",
        },
        {
          sk: "Stabilné pracovné miesto",
          en: "Stable workplace",
          de: "Sicherer Arbeitsplatz",
          uk: "Стабільне робоче місце",
        },
        {
          sk: "Priateľský kolektív",
          en: "Friendly team",
          de: "Freundliches Team",
          uk: "Дружній колектив",
        },
        {
          sk: "Rodinná atmosféra",
          en: "Family atmosphere",
          de: "Familiäre Atmosphäre",
          uk: "Сімейна атмосфера",
        },
        {
          sk: "Možnosť rastu v rámci firmy",
          en: "Growth opportunities within the company",
          de: "Wachstumsmöglichkeiten im Unternehmen",
          uk: "Можливість зростання в компанії",
        },
        {
          sk: "Hľadáme nových kolegov",
          en: "We Are Looking for New Colleagues",
          de: "Wir suchen neue Kollegen",
          uk: "Шукаємо нових колег",
        },
        {
          sk: "Ak máte chuť pracovať v potravinárskom odvetví a nechcete sa nudiť — ste u nás správne.",
          en: "If you want to work in the food industry and never get bored — you're in the right place.",
          de: "Wenn Sie Lust haben, in der Lebensmittelbranche zu arbeiten und keine Langeweile mögen — bei uns sind Sie richtig.",
          uk: "Якщо ви маєте бажання працювати в харчовій галузі й не хочете нудьгувати — вам до нас.",
        },
        {
          sk: "Voľné pracovné miesta",
          en: "Open Job Positions",
          de: "Offene Stellen",
          uk: "Відкриті вакансії",
        },
        {
          sk: "pre bližšie info kliknite tu",
          en: "click here for more info",
          de: "für weitere Infos hier klicken",
          uk: "для детальної інформації натисніть тут",
        },
        {
          sk: "Voľné miesta",
          en: "Open Positions",
          de: "Offene Stellen",
          uk: "Вільні місця",
        },
        {
          sk: "Aktuálne pozície",
          en: "Current Positions",
          de: "Aktuelle Stellenangebote",
          uk: "Актуальні вакансії",
        },
        {
          sk: "Mám záujem",
          en: "I'm Interested",
          de: "Ich bin interessiert",
          uk: "Мене цікавить",
        },
        {
          sk: "Nevidíte vhodnú pozíciu?",
          en: "Don't See a Suitable Position?",
          de: "Keine passende Stelle gefunden?",
          uk: "Не бачите підходящої вакансії?",
        },
        {
          sk: "Aj tak nás kontaktujte! Radi si vypočujeme každého záujemcu a ak to bude možné, miesto vám nájdeme.",
          en: "Contact us anyway! We are happy to hear from every applicant and if possible, we will find a place for you.",
          de: "Kontaktieren Sie uns trotzdem! Wir hören gerne von jedem Bewerber und finden, wenn möglich, einen Platz für Sie.",
          uk: "Усе одно зв'яжіться з нами! Ми з радістю вислухаємо кожного кандидата і, за можливості, знайдемо для вас місце.",
        },
      ],
    },
    {
      id: "contact_footer",
      label: "Kontakt, Sviatky a Päta",
      entries: [
        {
          sk: "Domov",
          en: "Home",
          de: "Startseite",
          uk: "Головна",
        },
        {
          sk: "Úvod",
          en: "Home",
          de: "Startseite",
          uk: "Головна",
        },
        {
          sk: "Kontaktujte nás",
          en: "Contact Us",
          de: "Kontaktieren Sie uns",
          uk: "Зв'яжіться з нами",
        },
        {
          sk: "Sme tu pre vás — zavolajte, napíšte alebo nás navštívte",
          en: "We are here for you — call, write or visit us",
          de: "Wir sind für Sie da — rufen Sie an, schreiben Sie oder besuchen Sie uns",
          uk: "Ми поруч — телефонуйте, пишіть або завітайте до нас",
        },
        {
          sk: "Naša adresa",
          en: "Our Address",
          de: "Unsere Adresse",
          uk: "Наша адреса",
        },
        {
          sk: "Radi zodpovieme všetky vaše otázky. Kontaktujte nás telefonicky, emailom alebo nás sledujte na sociálnych sieťach.",
          en: "We are happy to answer all your questions. Contact us by phone, email or follow us on social media.",
          de: "Wir beantworten gerne alle Ihre Fragen. Kontaktieren Sie uns telefonisch, per E-Mail oder folgen Sie uns in den sozialen Medien.",
          uk: "Із радістю відповімо на всі ваші запитання. Зв'яжіться з нами телефоном, електронною поштою або стежте за нами в соціальних мережах.",
        },
        {
          sk: "Adresa",
          en: "Address",
          de: "Adresse",
          uk: "Адреса",
        },
        {
          sk: "Telefón",
          en: "Phone",
          de: "Telefon",
          uk: "Телефон",
        },
        {
          sk: "Email",
          en: "Email",
          de: "E-Mail",
          uk: "Ел. пошта",
        },
        {
          sk: "Otvoriť v Google Mapách",
          en: "Open in Google Maps",
          de: "In Google Maps öffnen",
          uk: "Відкрити в Google Maps",
        },
        {
          sk: "Naše predajne môžete nájsť",
          en: "You can find our stores",
          de: "Unsere Filialen finden Sie",
          uk: "Наші магазини ви можете знайти",
        },
        {
          sk: "Predajne",
          en: "Stores",
          de: "Filialen",
          uk: "Магазини",
        },
        {
          sk: "Navigácia",
          en: "Navigation",
          de: "Navigation",
          uk: "Навігація",
        },
        {
          sk: "Rodinná pekáreň od roku 1992. Každý deň pečieme čerstvé a poctivé pečivo pre vás a vašu rodinu.",
          en: "Family bakery since 1992. Every day we bake fresh and honest pastries for you and your family.",
          de: "Familienbäckerei seit 1992. Jeden Tag backen wir frisches und ehrliches Gebäck für Sie und Ihre Familie.",
          uk: "Сімейна пекарня з 1992 року. Щодня ми випікаємо свіжу та якісну випічку для вас і вашої родини.",
        },
        {
          sk: "© 2025 Tofako plus s.r.o. Všetky práva vyhradené.",
          en: "© 2025 Tofako plus s.r.o. All rights reserved.",
          de: "© 2025 Tofako plus s.r.o. Alle Rechte vorbehalten.",
          uk: "© 2025 Tofako plus s.r.o. Усі права захищено.",
        },
        {
          sk: "Otváracie hodiny počas vianočných sviatkov",
          en: "Opening Hours During Christmas Holidays",
          de: "Öffnungszeiten während der Weihnachtsfeiertage",
          uk: "Години роботи під час різдвяних свят",
        },
        {
          sk: "Stránka nebola nájdená.",
          en: "Page not found.",
          de: "Seite nicht gefunden.",
          uk: "Сторінку не знайдено.",
        },
        {
          sk: "Na úvodnú stránku",
          en: "Back to Home",
          de: "Zur Startseite",
          uk: "На головну",
        },
        {
          sk: "Zatvoriť",
          en: "Close",
          de: "Schließen",
          uk: "Закрити",
        },
        {
          sk: "Zavrie sa automaticky po",
          en: "Closes automatically in",
          de: "Schließt automatisch in",
          uk: "Автоматично закриється через",
        },
      ],
    },
  ];

  var _enabled = { en: true, de: true, uk: true };
  var _customOverrides = { en: {}, de: {}, uk: {} };
  var _currentLang = "sk";
  var _loadedFromServer = false;
  var _isApplying = false;
  var _applyTimer = null;

  function buildDefaultDict(lang) {
    var dict = {};
    GROUPS.forEach(function (g) {
      g.entries.forEach(function (e) {
        if (e.sk && e[lang]) dict[e.sk] = e[lang];
      });
    });
    return dict;
  }

  function getMergedDict(lang) {
    var dict = buildDefaultDict(lang);
    var ovr = _customOverrides[lang];
    if (ovr && typeof ovr === "object") {
      Object.keys(ovr).forEach(function (k) {
        if (typeof ovr[k] === "string" && ovr[k].trim() !== "") {
          dict[k] = ovr[k];
        }
      });
    }
    return dict;
  }

  function getStoredLang() {
    try {
      var saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved && SUPPORTED.indexOf(saved) !== -1) return saved;
    } catch (e) {}
    return "sk";
  }

  _currentLang = getStoredLang();

  function getActiveLangs() {
    var list = ["sk"];
    EXTRA_LANGS.forEach(function (l) {
      if (_enabled[l] !== false) list.push(l);
    });
    return list;
  }

  function ensureValidCurrentLang() {
    var active = getActiveLangs();
    if (active.indexOf(_currentLang) === -1) {
      _currentLang = "sk";
      try {
        localStorage.setItem(LANG_STORAGE_KEY, "sk");
      } catch (e) {}
    }
  }

  function isSkippedElement(el) {
    if (!el || el.nodeType !== 1) return false;
    var tag = el.nodeName;
    if (
      tag === "SCRIPT" ||
      tag === "STYLE" ||
      tag === "NOSCRIPT" ||
      tag === "TEXTAREA" ||
      tag === "INPUT" ||
      tag === "SELECT" ||
      tag === "OPTION"
    ) {
      return true;
    }
    if (el.closest) {
      if (
        el.closest(".nav-links-row") ||
        el.closest(".tf-panel") ||
        el.closest(".tf-lang-switcher") ||
        el.closest(".admin-modal-overlay") ||
        el.closest('div[style*="z-index: 9000"]') ||
        el.closest('div[style*="z-index: 9999"]') ||
        el.closest('div[style*="z-index: 99999"]')
      ) {
        return true;
      }
    }
    return false;
  }

  function getOriginalText(el) {
    if (!el) return "";
    var out = "";
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walker.nextNode())) {
      out += n._tfSk !== undefined ? n._tfSk : n.nodeValue;
    }
    return out;
  }

  function translateTextNode(node, dict) {
    if (!node || node.nodeType !== 3) return;
    var parent = node.parentNode;
    if (!parent || isSkippedElement(parent)) return;

    var cur = node.nodeValue;
    if (!cur || !cur.trim()) return;

    if (node._tfSk === undefined) {
      node._tfSk = cur;
    } else if (
      node._tfLastWritten !== undefined &&
      cur !== node._tfLastWritten &&
      cur !== node._tfSk
    ) {
      node._tfSk = cur;
    }

    var orig = node._tfSk;
    if (_currentLang === "sk") {
      if (cur !== orig) {
        node._tfLastWritten = orig;
        node.nodeValue = orig;
      }
      return;
    }

    var lead = orig.match(/^\s*/)[0];
    var trail = orig.match(/\s*$/)[0];
    var trimmed = orig.trim();
    var translated = dict[trimmed];
    if (!translated && trimmed.indexOf("\u00a0") !== -1) {
      translated = dict[trimmed.replace(/\u00a0/g, " ")];
    }
    if (translated) {
      var nextVal = lead + translated + trail;
      if (cur !== nextVal) {
        node._tfLastWritten = nextVal;
        node.nodeValue = nextVal;
      }
    } else if (cur !== orig) {
      node._tfLastWritten = orig;
      node.nodeValue = orig;
    }
  }

  function walkAndTranslate(root, dict) {
    if (!root || isSkippedElement(root)) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var p = node.parentNode;
        if (!p || isSkippedElement(p)) return NodeFilter.FILTER_REJECT;
        if (!node.nodeValue || !node.nodeValue.trim()) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    var nodes = [];
    var n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (tn) {
      translateTextNode(tn, dict);
    });
  }

  function applyMobileCssHints(dict) {
    var rootEl = document.documentElement;
    var showSk = "👉 Klikni TU pre zobrazenie predajní";
    var hideSk = "👉 Klikni TU pre skrytie predajní";
    var showTxt = _currentLang === "sk" ? showSk : dict[showSk] || showSk;
    var hideTxt = _currentLang === "sk" ? hideSk : dict[hideSk] || hideSk;
    rootEl.style.setProperty(
      "--tf-tap-show",
      JSON.stringify(showTxt),
    );
    rootEl.style.setProperty(
      "--tf-tap-hide",
      JSON.stringify(hideTxt),
    );
  }

  function applyTranslationsNow() {
    if (_isApplying) return;
    _isApplying = true;
    try {
      ensureValidCurrentLang();
      document.documentElement.lang = _currentLang;
      var dict = _currentLang === "sk" ? {} : getMergedDict(_currentLang);
      applyMobileCssHints(dict);

      var root = document.getElementById("root");
      if (root) walkAndTranslate(root, dict);

      document.querySelectorAll(".injected-notice").forEach(function (bar) {
        walkAndTranslate(bar, dict);
      });
      var lb = document.getElementById("tf-chle-lightbox");
      if (lb) walkAndTranslate(lb, dict);
    } finally {
      _isApplying = false;
    }
  }

  function scheduleApplyTranslations() {
    if (_isApplying) return;
    clearTimeout(_applyTimer);
    _applyTimer = setTimeout(function () {
      applyTranslationsNow();
      renderAllSwitchers();
    }, 15);
  }

  function setLanguage(lang) {
    if (SUPPORTED.indexOf(lang) === -1) return;
    _currentLang = lang;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch (e) {}
    applyTranslationsNow();
    renderAllSwitchers();
    if (typeof window.updateFixedHeader === "function") {
      setTimeout(window.updateFixedHeader, 20);
    }
    try {
      window.dispatchEvent(new CustomEvent("tf-lang-change", { detail: { lang: _currentLang } }));
    } catch (e) {}
  }

  function buildSwitcherElement(variant) {
    var active = getActiveLangs();
    if (active.length <= 1) return null;

    var wrap = document.createElement("div");
    wrap.className = "tf-lang-switcher tf-lang-" + variant;
    wrap.setAttribute("role", "group");
    wrap.setAttribute("aria-label", "Jazyk / Language");

    active.forEach(function (code) {
      var meta = LANG_META[code];
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "tf-lang-btn" + (code === _currentLang ? " is-active" : "");
      btn.title = meta.name;
      btn.setAttribute("aria-label", meta.name);
      btn.innerHTML =
        '<span class="tf-lang-flag">' +
        FLAG_SVG[code] +
        '</span><span class="tf-lang-code">' +
        meta.code +
        "</span>";
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        setLanguage(code);
      });
      wrap.appendChild(btn);
    });

    return wrap;
  }

  function renderAllSwitchers() {
    var active = getActiveLangs();
    var sig = active.join(",") + ":" + _currentLang;

    // 1. Desktop centered nav (menu bar on >900px)
    var navCentered = document.getElementById("tf-nav-centered");
    if (navCentered && navCentered.lastElementChild) {
      var oldDesk = navCentered.querySelector(".tf-lang-desktop");
      if (active.length <= 1) {
        if (oldDesk) oldDesk.remove();
      } else if (!oldDesk || oldDesk.getAttribute("data-tf-lang-sig") !== sig) {
        if (oldDesk) oldDesk.remove();
        var deskEl = buildSwitcherElement("desktop");
        if (deskEl) {
          deskEl.setAttribute("data-tf-lang-sig", sig);
          navCentered.lastElementChild.appendChild(deskEl);
        }
      }
    }

    // 2. Ensure mobile header bar never has switcher (flags live only in side drawer menu)
    document.querySelectorAll(".tf-lang-mobile-bar").forEach(function (el) {
      el.remove();
    });

    // 3. Mobile drawer menu
    var drawerPanel = document.querySelector(".nav-drawer-panel");
    if (drawerPanel) {
      var oldDrawer = drawerPanel.querySelector(".tf-lang-drawer");
      if (active.length <= 1) {
        if (oldDrawer) oldDrawer.remove();
      } else if (
        !oldDrawer ||
        oldDrawer.getAttribute("data-tf-lang-sig") !== sig
      ) {
        if (oldDrawer) oldDrawer.remove();
        var drawerEl = buildSwitcherElement("drawer");
        if (drawerEl) {
          drawerEl.setAttribute("data-tf-lang-sig", sig);
          var footerSoc = drawerPanel.querySelector(".footer-social");
          if (footerSoc) drawerPanel.insertBefore(drawerEl, footerSoc);
          else drawerPanel.appendChild(drawerEl);
        }
      }
    }
  }

  function syncFromConfig(cfg) {
    if (!cfg || typeof cfg !== "object") return;
    var i18n = cfg.content && cfg.content.i18n ? cfg.content.i18n : null;
    if (i18n) {
      if (i18n.enabled && typeof i18n.enabled === "object") {
        EXTRA_LANGS.forEach(function (l) {
          _enabled[l] = i18n.enabled[l] !== false;
        });
      }
      if (i18n.translations && typeof i18n.translations === "object") {
        EXTRA_LANGS.forEach(function (l) {
          if (
            i18n.translations[l] &&
            typeof i18n.translations[l] === "object"
          ) {
            _customOverrides[l] = Object.assign({}, i18n.translations[l]);
          }
        });
      }
    }
    ensureValidCurrentLang();
    renderAllSwitchers();
    applyTranslationsNow();
    try {
      window.dispatchEvent(new CustomEvent("tf-lang-change", { detail: { lang: _currentLang } }));
    } catch (e) {}
  }

  function loadI18nConfig() {
    fetch("/api/admin/config")
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (cfg) {
        if (!cfg) return;
        _loadedFromServer = true;
        syncFromConfig(cfg);
      })
      .catch(function () {});
  }

  // ── Admin Panel Tab: 🌐 Jazyky ──────────────────────────────────────────────
  function escH(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function collectAllEntries(cfg) {
    var seen = {};
    var result = [];
    GROUPS.forEach(function (g) {
      g.entries.forEach(function (e) {
        if (seen[e.sk]) return;
        seen[e.sk] = true;
        result.push({
          group: g.id,
          groupLabel: g.label,
          sk: e.sk,
          defaults: { en: e.en, de: e.de, uk: e.uk },
        });
      });
    });

    // Dynamic custom texts from config (notices, popups, holiday, job offers, footer)
    var dynamicTexts = [];
    if (cfg && Array.isArray(cfg.notices)) {
      cfg.notices.forEach(function (n) {
        if (n && n.text && n.text.trim()) dynamicTexts.push(n.text.trim());
      });
    }
    if (cfg && Array.isArray(cfg.popups)) {
      cfg.popups.forEach(function (p) {
        if (!p) return;
        if (p.title && String(p.title).trim()) dynamicTexts.push(String(p.title).trim());
        if (p.message && String(p.message).trim()) dynamicTexts.push(String(p.message).trim());
        if (p.buttonText && String(p.buttonText).trim()) dynamicTexts.push(String(p.buttonText).trim());
      });
    }
    if (cfg && cfg.content) {
      if (cfg.content.sviatocneText) {
        dynamicTexts.push(String(cfg.content.sviatocneText).trim());
      }
      if (Array.isArray(cfg.content.pracaBenefits)) {
        cfg.content.pracaBenefits.forEach(function (b) {
          if (b && String(b).trim()) dynamicTexts.push(String(b).trim());
        });
      }
      if (Array.isArray(cfg.content.pracaPonuky)) {
        cfg.content.pracaPonuky.forEach(function (p) {
          if (p && p.title && String(p.title).trim()) {
            dynamicTexts.push(String(p.title).trim());
          }
        });
      }
    }
    if (cfg && cfg.footer) {
      if (cfg.footer.brandText) dynamicTexts.push(String(cfg.footer.brandText).trim());
      if (cfg.footer.copyright) dynamicTexts.push(String(cfg.footer.copyright).trim());
    }
    EXTRA_LANGS.forEach(function (l) {
      var map = _customOverrides[l] || {};
      Object.keys(map).forEach(function (k) {
        if (k && k.trim()) dynamicTexts.push(k.trim());
      });
    });

    dynamicTexts.forEach(function (txt) {
      if (!txt || seen[txt]) return;
      seen[txt] = true;
      result.push({
        group: "custom",
        groupLabel: "Vlastné texty (lišty, ponuky, ostatné)",
        sk: txt,
        defaults: { en: "", de: "", uk: "" },
      });
    });

    return result;
  }

  var _adminActiveLang = "en";
  var _adminGroupFilter = "all";
  var _adminSearch = "";
  var _latestCfg = null;

  function loadAndRenderLangAdmin(panel, getPw) {
    fetch("/api/admin/config")
      .then(function (r) {
        return r.json();
      })
      .then(function (cfg) {
        _latestCfg = cfg;
        syncFromConfig(cfg);
        renderLangAdmin(panel, getPw);
      })
      .catch(function () {
        renderLangAdmin(panel, getPw);
      });
  }

  function renderLangAdmin(panel, getPw) {
    var entries = collectAllEntries(_latestCfg);
    var merged = getMergedDict(_adminActiveLang);
    var searchLow = _adminSearch.trim().toLowerCase();

    var filtered = entries.filter(function (item) {
      if (_adminGroupFilter !== "all" && item.group !== _adminGroupFilter) {
        return false;
      }
      if (searchLow) {
        var tr = (merged[item.sk] || "").toLowerCase();
        return (
          item.sk.toLowerCase().indexOf(searchLow) !== -1 ||
          tr.indexOf(searchLow) !== -1
        );
      }
      return true;
    });

    var inp =
      "width:100%;padding:6px 8px;border:1px solid #d1d5db;border-radius:6px;font-size:0.79rem;font-family:inherit;outline:none;background:#fff;box-sizing:border-box;";

    var html =
      '<div style="font-size:0.78rem;color:#6b7280;margin-bottom:10px;">Zapnutie jazykových mutácií (vlajok) a úprava prekladov pre celý web.</div>' +
      '<div id="tf-lang-ok" style="display:none;background:#dcfce7;color:#166534;padding:7px 10px;border-radius:6px;font-size:0.78rem;font-weight:600;margin-bottom:8px;">✓ Jazyky a preklady uložené</div>' +
      '<div id="tf-lang-err" style="display:none;background:#fee2e2;color:#991b1b;padding:7px 10px;border-radius:6px;font-size:0.78rem;font-weight:600;margin-bottom:8px;"></div>';

    // 1. Toggle switches for EN, DE, UK
    html +=
      '<div style="font-size:0.7rem;font-weight:700;color:#f59e0b;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:6px;">Jazykové mutácie</div>' +
      '<div style="display:flex;flex-direction:column;gap:6px;margin-bottom:14px;">';

    EXTRA_LANGS.forEach(function (code) {
      var on = _enabled[code] !== false;
      var m = LANG_META[code];
      html +=
        '<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;">' +
        '<div style="display:flex;align-items:center;gap:8px;">' +
        '<span style="display:inline-flex;align-items:center;">' +
        FLAG_SVG[code] +
        "</span>" +
        '<div><div style="font-weight:600;font-size:0.84rem;color:#1f2937;">' +
        escH(m.skName) +
        " (" +
        m.code +
        ")</div>" +
        '<div style="font-size:0.72rem;color:' +
        (on ? "#16a34a" : "#ef4444") +
        ';">' +
        (on ? "Zapnuté" : "Vypnuté") +
        "</div></div></div>" +
        '<button type="button" onclick="window._tfToggleLang(\'' +
        code +
        '\')" style="width:44px;height:24px;border-radius:12px;border:none;position:relative;cursor:pointer;background:' +
        (on ? "#f59e0b" : "#d1d5db") +
        ';transition:background 0.2s;flex-shrink:0;">' +
        '<span style="position:absolute;top:2px;left:' +
        (on ? 22 : 2) +
        'px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left 0.2s;"></span>' +
        "</button></div>";
    });
    html += "</div>";

    // 2. Language selector tabs for editing translations
    html +=
      '<div style="border-top:1px solid #e5e7eb;margin:10px 0 10px;"></div>' +
      '<div style="font-size:0.7rem;font-weight:700;color:#f59e0b;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:6px;">Úprava prekladov</div>' +
      '<div style="display:flex;gap:5px;margin-bottom:8px;">';

    EXTRA_LANGS.forEach(function (code) {
      var isAct = code === _adminActiveLang;
      var m = LANG_META[code];
      html +=
        '<button type="button" onclick="window._tfSelectEditLang(\'' +
        code +
        '\')" style="flex:1;display:flex;align-items:center;justify-content:center;gap:5px;padding:6px 4px;border-radius:6px;border:1px solid ' +
        (isAct ? "#f59e0b" : "#d1d5db") +
        ";background:" +
        (isAct ? "#fffbeb" : "#fff") +
        ";color:" +
        (isAct ? "#92400e" : "#374151") +
        ';font-size:0.76rem;font-weight:700;cursor:pointer;font-family:inherit;">' +
        FLAG_SVG[code] +
        "<span>" +
        m.code +
        "</span></button>";
    });
    html += "</div>";

    // Filter + Search
    html +=
      '<select id="tf-lang-filter" style="' +
      inp +
      'margin-bottom:6px;" onchange="window._tfFilterGroup(this.value)">' +
      '<option value="all"' +
      (_adminGroupFilter === "all" ? " selected" : "") +
      ">Všetky sekcie (" +
      entries.length +
      ")</option>";
    GROUPS.forEach(function (g) {
      html +=
        '<option value="' +
        g.id +
        '"' +
        (_adminGroupFilter === g.id ? " selected" : "") +
        ">" +
        escH(g.label) +
        "</option>";
    });
    html +=
      '<option value="custom"' +
      (_adminGroupFilter === "custom" ? " selected" : "") +
      ">Vlastné texty (lišty, ponuky, ostatné)</option>" +
      "</select>" +
      '<input id="tf-lang-search" type="search" value="' +
      escH(_adminSearch) +
      '" placeholder="Hľadať text..." style="' +
      inp +
      'margin-bottom:8px;" oninput="window._tfSearchLang(this.value)" />';

    html +=
      '<button type="button" onclick="window._tfSaveLanguages()" style="width:100%;padding:8px;background:#1f2937;color:#fff;border:none;border-radius:7px;font-size:0.82rem;font-weight:700;cursor:pointer;margin-bottom:10px;">💾 Uložiť jazyky a preklady</button>';

    // Translation entries list
    html += '<div id="tf-lang-entries" style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">';
    if (filtered.length === 0) {
      html +=
        '<div style="color:#9ca3af;font-size:0.8rem;text-align:center;padding:12px 0;">Žiadne zodpovedajúce texty.</div>';
    } else {
      filtered.forEach(function (item, idx) {
        var val = merged[item.sk] || "";
        var rows = item.sk.length > 75 || val.length > 75 ? 3 : 2;
        html +=
          '<div style="border:1px solid #e5e7eb;border-radius:7px;padding:8px;background:#f9fafb;">' +
          '<div style="font-size:0.65rem;font-weight:700;color:#9ca3af;margin-bottom:3px;">' +
          escH(item.groupLabel) +
          "</div>" +
          '<div style="font-size:0.77rem;color:#1f2937;font-weight:600;margin-bottom:5px;line-height:1.35;">' +
          escH(item.sk) +
          "</div>" +
          '<textarea data-tf-tr-idx="' +
          idx +
          '" rows="' +
          rows +
          '" placeholder="Zadajte preklad (' +
          LANG_META[_adminActiveLang].code +
          ')..." style="' +
          inp +
          'resize:vertical;line-height:1.35;">' +
          escH(val) +
          "</textarea></div>";
      });
    }
    html += "</div>";

    // Add custom translation pair
    html +=
      '<div style="border:1px dashed #d1d5db;border-radius:8px;padding:10px;background:#fffbeb;margin-bottom:10px;">' +
      '<div style="font-size:0.7rem;font-weight:700;color:#92400e;text-transform:uppercase;margin-bottom:6px;">+ Pridať vlastný preklad</div>' +
      '<input id="tf-lang-new-sk" placeholder="Originálny slovenský text na stránke..." style="' +
      inp +
      'margin-bottom:5px;" />' +
      '<input id="tf-lang-new-tr" placeholder="Preklad (' +
      LANG_META[_adminActiveLang].code +
      ')..." style="' +
      inp +
      'margin-bottom:6px;" />' +
      '<button type="button" onclick="window._tfAddCustomTr()" style="width:100%;padding:7px;background:#f59e0b;color:#fff;border:none;border-radius:6px;font-size:0.78rem;font-weight:700;cursor:pointer;">+ Pridať text do prekladov</button>' +
      "</div>" +
      '<button type="button" onclick="window._tfSaveLanguages()" style="width:100%;padding:9px;background:#1f2937;color:#fff;border:none;border-radius:8px;font-size:0.84rem;font-weight:700;cursor:pointer;">💾 Uložiť jazyky a preklady</button>';

    panel.innerHTML = html;

    // Keep track of displayed filtered items for syncing textarea inputs
    var syncVisibleInputs = function () {
      var tas = panel.querySelectorAll("[data-tf-tr-idx]");
      tas.forEach(function (ta) {
        var idx = parseInt(ta.getAttribute("data-tf-tr-idx"), 10);
        var item = filtered[idx];
        if (!item) return;
        var v = ta.value;
        var defVal = item.defaults[_adminActiveLang] || "";
        if (!_customOverrides[_adminActiveLang]) {
          _customOverrides[_adminActiveLang] = {};
        }
        if (v !== defVal) {
          _customOverrides[_adminActiveLang][item.sk] = v;
        } else {
          delete _customOverrides[_adminActiveLang][item.sk];
        }
      });
    };

    var persistLanguages = function (silentOk) {
      var pw = getPw();
      fetch("/api/admin/config")
        .then(function (r) {
          return r.json();
        })
        .then(function (cfg) {
          var content =
            cfg && cfg.content && typeof cfg.content === "object"
              ? Object.assign({}, cfg.content)
              : {};
          content.i18n = {
            enabled: Object.assign({}, _enabled),
            translations: {
              en: Object.assign({}, _customOverrides.en),
              de: Object.assign({}, _customOverrides.de),
              uk: Object.assign({}, _customOverrides.uk),
            },
          };
          return fetch("/api/admin/config", {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + pw,
            },
            body: JSON.stringify({ content: content }),
          });
        })
        .then(function (r) {
          return r.json();
        })
        .then(function (d) {
          if (d && d.ok) {
            _latestCfg = d;
            syncFromConfig(d);
            if (!silentOk) {
              var ok = panel.querySelector("#tf-lang-ok");
              if (ok) {
                ok.style.display = "block";
                setTimeout(function () {
                  ok.style.display = "none";
                }, 2200);
              }
            }
          } else {
            var er = panel.querySelector("#tf-lang-err");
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
          var er = panel.querySelector("#tf-lang-err");
          if (er) {
            er.textContent = "✗ Spojenie zlyhalo";
            er.style.display = "block";
            setTimeout(function () {
              er.style.display = "none";
            }, 3500);
          }
        });
    };

    window._tfToggleLang = function (code) {
      syncVisibleInputs();
      _enabled[code] = _enabled[code] === false;
      ensureValidCurrentLang();
      renderAllSwitchers();
      applyTranslationsNow();
      renderLangAdmin(panel, getPw);
      persistLanguages(false);
    };

    window._tfSelectEditLang = function (code) {
      syncVisibleInputs();
      _adminActiveLang = code;
      renderLangAdmin(panel, getPw);
    };

    window._tfFilterGroup = function (val) {
      syncVisibleInputs();
      _adminGroupFilter = val;
      renderLangAdmin(panel, getPw);
    };

    window._tfSearchLang = function (val) {
      syncVisibleInputs();
      _adminSearch = val;
      renderLangAdmin(panel, getPw);
      var sEl = panel.querySelector("#tf-lang-search");
      if (sEl) {
        sEl.focus();
        var len = sEl.value.length;
        sEl.setSelectionRange(len, len);
      }
    };

    window._tfAddCustomTr = function () {
      syncVisibleInputs();
      var skInp = panel.querySelector("#tf-lang-new-sk");
      var trInp = panel.querySelector("#tf-lang-new-tr");
      var skVal = skInp ? skInp.value.trim() : "";
      var trVal = trInp ? trInp.value.trim() : "";
      if (!skVal) {
        alert("Zadajte originálny slovenský text");
        return;
      }
      if (!_customOverrides[_adminActiveLang]) {
        _customOverrides[_adminActiveLang] = {};
      }
      _customOverrides[_adminActiveLang][skVal] = trVal;
      _adminGroupFilter = "all";
      _adminSearch = "";
      renderLangAdmin(panel, getPw);
      persistLanguages(false);
    };

    window._tfSaveLanguages = function () {
      syncVisibleInputs();
      persistLanguages(false);
    };
  }

  // Expose API to site/index.html
  window._tfI18n = {
    apply: applyTranslationsNow,
    schedule: scheduleApplyTranslations,
    renderSwitchers: renderAllSwitchers,
    syncFromConfig: syncFromConfig,
    loadAdminPanel: loadAndRenderLangAdmin,
    setLanguage: setLanguage,
    originalText: getOriginalText,
    getCurrentLang: function () {
      return _currentLang;
    },
  };

  var _domObserver = new MutationObserver(function () {
    if (_isApplying) return;
    scheduleApplyTranslations();
  });

  document.addEventListener("DOMContentLoaded", function () {
    loadI18nConfig();
    renderAllSwitchers();
    applyTranslationsNow();
    _domObserver.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  });

  window.addEventListener("load", function () {
    if (!_loadedFromServer) loadI18nConfig();
    renderAllSwitchers();
    applyTranslationsNow();
  });
})();
