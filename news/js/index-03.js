const FEEDS = {
  "À la une": [
    GN("Google Actu FR", "FR", "fr"), GN("Google Actu France", "FR", "fr", "NATION"),
    S("Le Monde", "https://www.lemonde.fr/rss/une.xml", "fr"), S("Franceinfo", "https://www.francetvinfo.fr/titres.rss", "fr"),
    S("Le Figaro", "https://www.lefigaro.fr/rss/figaro_actualites.xml", "fr"), S("Libération", "https://www.liberation.fr/arc/outboundfeeds/rss-all/collection/accueil-une/?outputType=xml", "fr"),
    S("20 Minutes", "https://www.20minutes.fr/feeds/rss-une.xml", "fr"), S("Le Parisien", "https://feeds.leparisien.fr/leparisien/rss", "fr"),
    S("Ouest-France", "https://www.ouest-france.fr/rss/une", "fr"), S("L'Express", "https://www.lexpress.fr/rss/alaune.xml", "fr"),
    S("France 24", "https://www.france24.com/fr/rss", "fr"), S("France Inter", "https://www.radiofrance.fr/franceinter/rss", "fr"),
    S("BBC", "https://feeds.bbci.co.uk/news/rss.xml"), S("The Guardian", "https://www.theguardian.com/world/rss"),
    S("NPR", "https://feeds.npr.org/1001/rss.xml"), S("Sky News", "https://feeds.skynews.com/feeds/rss/home.xml"),
    GN("Google News US", "US", "en"), GN("Google News UK", "GB", "en")
  ],
  "Monde": [
    GN("Google Actu Monde", "FR", "fr", "WORLD"), GN("Google News World", "US", "en", "WORLD"),
    S("Le Monde", "https://www.lemonde.fr/international/rss_full.xml", "fr"), S("RFI", "https://www.rfi.fr/fr/rss", "fr"),
    S("Euronews FR", "https://fr.euronews.com/rss?level=theme&name=news", "fr"), S("Courrier International", "https://www.courrierinternational.com/feed/all/rss.xml", "fr"),
    S("Le Figaro Int.", "https://www.lefigaro.fr/rss/figaro_international.xml", "fr"), S("20 Minutes Monde", "https://www.20minutes.fr/feeds/rss-monde.xml", "fr"),
    S("DW", "https://rss.dw.com/rdf/rss-fr-all", "fr"), S("BBC", "https://feeds.bbci.co.uk/news/world/rss.xml"),
    S("Al Jazeera", "https://www.aljazeera.com/xml/rss/all.xml"), S("The Guardian", "https://www.theguardian.com/world/rss"),
    S("NYT", "https://rss.nytimes.com/services/xml/rss/nyt/World.xml"), S("CNN", "http://rss.cnn.com/rss/edition_world.rss"),
    S("Washington Post", "https://feeds.washingtonpost.com/rss/world"), S("The Independent", "https://www.independent.co.uk/news/world/rss"),
    S("ABC Australie", "https://www.abc.net.au/news/feed/2942460/rss.xml"), S("Sky News", "https://feeds.skynews.com/feeds/rss/world.xml")
  ],
  "Politique": [
    GN("Google Actu Politique FR", "FR", "fr", "NATION"),
    S("Le Monde", "https://www.lemonde.fr/politique/rss_full.xml", "fr"), S("Franceinfo", "https://www.francetvinfo.fr/politique.rss", "fr"),
    S("Le Figaro", "https://www.lefigaro.fr/rss/figaro_politique.xml", "fr"), S("BBC", "https://feeds.bbci.co.uk/news/politics/rss.xml"),
    S("The Guardian", "https://www.theguardian.com/politics/rss"), S("NYT", "https://rss.nytimes.com/services/xml/rss/nyt/Politics.xml"),
    S("Politico", "https://rss.politico.com/politics-news.xml"), S("The Hill", "https://thehill.com/feed/"),
    S("Politico EU", "https://www.politico.eu/feed/")
  ],
  "Europe": [
    S("Le Monde", "https://www.lemonde.fr/europe/rss_full.xml", "fr"), S("Euronews", "https://www.euronews.com/rss?format=mrss"),
    S("BBC", "https://feeds.bbci.co.uk/news/world/europe/rss.xml"), S("DW", "https://rss.dw.com/rdf/rss-en-eu"),
    S("The Guardian", "https://www.theguardian.com/world/europe-news/rss"), S("Der Spiegel", "https://www.spiegel.de/international/index.rss"),
    S("El País", "https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/portada", "es"), S("ANSA", "https://www.ansa.it/sito/ansait_rss.xml", "it"),
    S("Kyiv Independent", "https://kyivindependent.com/feed/"), S("RTÉ", "https://www.rte.ie/news/rss/news-headlines.xml"),
    GN("Allemagne", "DE", "de"), GN("Espagne", "ES", "es"), GN("Italie", "IT", "it"), GN("Royaume-Uni", "GB", "en"),
    GN("Belgique", "BE", "fr"), GN("Suisse", "CH", "fr"), GN("Pologne", "PL", "pl"), GN("Pays-Bas", "NL", "nl"), GN("Portugal", "PT", "pt-PT"), GN("Ukraine", "UA", "uk")
  ],
  "Amériques": [
    GN("USA", "US", "en", "NATION"), GN("Canada", "CA", "en"), GN("Québec", "CA", "fr"), GN("Mexique", "MX", "es-419"),
    GN("Brésil", "BR", "pt-419"), GN("Argentine", "AR", "es-419"), GN("Colombie", "CO", "es-419"), GN("Chili", "CL", "es-419"),
    S("BBC US & Canada", "https://feeds.bbci.co.uk/news/world/us_and_canada/rss.xml"), S("BBC Amérique latine", "https://feeds.bbci.co.uk/news/world/latin_america/rss.xml"),
    S("NYT Americas", "https://rss.nytimes.com/services/xml/rss/nyt/Americas.xml"), S("NPR", "https://feeds.npr.org/1004/rss.xml"),
    S("CBC", "https://www.cbc.ca/webfeed/rss/rss-world"), S("La Presse", "https://www.lapresse.ca/actualites/rss", "fr"),
    S("The Guardian US", "https://www.theguardian.com/us-news/rss"), S("LA Times", "https://www.latimes.com/world-nation/rss2.0.xml"),
    S("MercoPress", "https://en.mercopress.com/rss")
  ],
  "Asie": [
    GN("Japon", "JP", "ja"), GN("Corée du Sud", "KR", "ko"), GN("Inde", "IN", "en"), GN("Taïwan", "TW", "zh-TW"),
    GN("Hong Kong", "HK", "zh-HK"), GN("Indonésie", "ID", "id"), GN("Singapour", "SG", "en"), GN("Thaïlande", "TH", "th"),
    GN("Vietnam", "VN", "vi"), GN("Philippines", "PH", "en"), GN("Pakistan", "PK", "en"),
    S("BBC Asie", "https://feeds.bbci.co.uk/news/world/asia/rss.xml"), S("Le Monde Asie-Pacifique", "https://www.lemonde.fr/asie-pacifique/rss_full.xml", "fr"),
    S("Japan Times", "https://www.japantimes.co.jp/feed/"), S("SCMP", "https://www.scmp.com/rss/91/feed"),
    S("CNA", "https://www.channelnewsasia.com/rssfeeds/8395986"), S("The Hindu", "https://www.thehindu.com/news/international/feeder/default.rss"),
    S("Times of India", "https://timesofindia.indiatimes.com/rssfeeds/296589292.cms"), S("NYT Asia", "https://rss.nytimes.com/services/xml/rss/nyt/AsiaPacific.xml"),
    S("Nikkei Asia", "https://asia.nikkei.com/rss/feed/nar"), S("The Diplomat", "https://thediplomat.com/feed/"),
    S("Korea Times", "https://www.koreatimes.co.kr/www/rss/world.xml"), S("Dawn", "https://www.dawn.com/feeds/home")
  ],
  "Afrique": [
    GN("Afrique du Sud", "ZA", "en"), GN("Nigeria", "NG", "en"), GN("Égypte", "EG", "ar"), GN("Maroc", "MA", "fr"),
    GN("Algérie", "DZ", "fr"), GN("Sénégal", "SN", "fr"), GN("Côte d'Ivoire", "CI", "fr"), GN("Kenya", "KE", "en"), GN("Ghana", "GH", "en"),
    S("Le Monde Afrique", "https://www.lemonde.fr/afrique/rss_full.xml", "fr"), S("RFI Afrique", "https://www.rfi.fr/fr/afrique/rss", "fr"),
    S("Jeune Afrique", "https://www.jeuneafrique.com/feed/", "fr"), S("BBC Afrique", "https://feeds.bbci.co.uk/news/world/africa/rss.xml"),
    S("Africanews", "https://www.africanews.com/feed/rss"), S("allAfrica", "https://allafrica.com/tools/headlines/rdf/latest/headlines.rdf"),
    S("NYT Africa", "https://rss.nytimes.com/services/xml/rss/nyt/Africa.xml"), S("Mail & Guardian", "https://mg.co.za/feed/"),
    S("Punch", "https://punchng.com/feed/")
  ],
  "Moyen-Orient": [
    GN("Israël", "IL", "en"), GN("Arabie saoudite", "SA", "ar"), GN("Émirats", "AE", "en"), GN("Turquie", "TR", "tr"), GN("Liban", "LB", "fr"),
    S("Le Monde Proche-Orient", "https://www.lemonde.fr/proche-orient/rss_full.xml", "fr"), S("France 24", "https://www.france24.com/fr/moyen-orient/rss", "fr"),
    S("BBC", "https://feeds.bbci.co.uk/news/world/middle_east/rss.xml"), S("Al Jazeera", "https://www.aljazeera.com/xml/rss/all.xml"),
    S("Times of Israel", "https://www.timesofisrael.com/feed/"), S("Jerusalem Post", "https://www.jpost.com/rss/rssfeedsheadlines.aspx"),
    S("Arab News", "https://www.arabnews.com/rss.xml"), S("Middle East Eye", "https://www.middleeasteye.net/rss"),
    S("Al-Monitor", "https://www.al-monitor.com/rss"), S("NYT Mid-East", "https://rss.nytimes.com/services/xml/rss/nyt/MiddleEast.xml")
  ],
  "Économie": [
    GN("Google Éco FR", "FR", "fr", "BUSINESS"), GN("Google Business US", "US", "en", "BUSINESS"),
    S("Le Monde", "https://www.lemonde.fr/economie/rss_full.xml", "fr"), S("Franceinfo", "https://www.francetvinfo.fr/economie.rss", "fr"),
    S("BFM Business", "https://www.bfmtv.com/rss/economie/", "fr"), S("Challenges", "https://www.challenges.fr/rss.xml", "fr"),
    S("BBC", "https://feeds.bbci.co.uk/news/business/rss.xml"), S("The Guardian", "https://www.theguardian.com/uk/business/rss"),
    S("CNBC", "https://www.cnbc.com/id/100003114/device/rss/rss.html"), S("NYT", "https://rss.nytimes.com/services/xml/rss/nyt/Business.xml"),
    S("MarketWatch", "https://feeds.content.dowjones.io/public/rss/mw_topstories"), S("WSJ Marchés", "https://feeds.a.dj.com/rss/RSSMarketsMain.xml"),
    S("Bloomberg", "https://feeds.bloomberg.com/markets/news.rss"), S("Yahoo Finance", "https://finance.yahoo.com/news/rssindex"),
    S("Forbes", "https://www.forbes.com/business/feed/"), S("The Economist", "https://www.economist.com/finance-and-economics/rss.xml")
  ],
  "Tech": [
    GN("Google Tech FR", "FR", "fr", "TECHNOLOGY"), GN("Google Tech US", "US", "en", "TECHNOLOGY"),
    S("Le Monde Pixels", "https://www.lemonde.fr/pixels/rss_full.xml", "fr"), S("Numerama", "https://www.numerama.com/feed/", "fr"),
    S("Korben", "https://korben.info/feed", "fr"), S("Frandroid", "https://www.frandroid.com/feed", "fr"),
    S("Clubic", "https://www.clubic.com/feed/news.rss", "fr"), S("01net", "https://www.01net.com/feed/", "fr"),
    S("BBC", "https://feeds.bbci.co.uk/news/technology/rss.xml"), S("The Verge", "https://www.theverge.com/rss/index.xml"),
    S("Ars Technica", "https://feeds.arstechnica.com/arstechnica/index"), S("TechCrunch", "https://techcrunch.com/feed/"),
    S("Wired", "https://www.wired.com/feed/rss"), S("Engadget", "https://www.engadget.com/rss.xml"),
    S("Gizmodo", "https://gizmodo.com/rss"), S("MIT Tech Review", "https://www.technologyreview.com/feed/"),
    S("Hacker News", "https://hnrss.org/frontpage"), S("Dev.to", "https://dev.to/feed"), S("9to5Mac", "https://9to5mac.com/feed/")
  ],
  "Jeux vidéo": [
    S("Jeuxvideo.com", "https://www.jeuxvideo.com/rss/rss.xml", "fr"), S("IGN", "https://feeds.feedburner.com/ign/all"),
    S("Polygon", "https://www.polygon.com/rss/index.xml"), S("Kotaku", "https://kotaku.com/rss"),
    S("Eurogamer", "https://www.eurogamer.net/feed"), S("PC Gamer", "https://www.pcgamer.com/rss/"),
    S("GameSpot", "https://www.gamespot.com/feeds/mashup/"), S("Rock Paper Shotgun", "https://www.rockpapershotgun.com/feed")
  ],
  "Sport": [
    GN("Google Sport FR", "FR", "fr", "SPORTS"), GN("Google Sports US", "US", "en", "SPORTS"),
    S("L'Équipe", "https://www.lequipe.fr/rss/actu_rss.xml", "fr"), S("Le Monde Sport", "https://www.lemonde.fr/sport/rss_full.xml", "fr"),
    S("RMC Sport", "https://rmcsport.bfmtv.com/rss/fil-info/", "fr"), S("France 24 Sport", "https://www.france24.com/fr/sports/rss", "fr"),
    S("BBC Sport", "https://feeds.bbci.co.uk/sport/rss.xml"), S("BBC Football", "https://feeds.bbci.co.uk/sport/football/rss.xml"),
    S("BBC Tennis", "https://feeds.bbci.co.uk/sport/tennis/rss.xml"), S("BBC Rugby", "https://feeds.bbci.co.uk/sport/rugby-union/rss.xml"),
    S("ESPN", "https://www.espn.com/espn/rss/news"), S("ESPN NBA", "https://www.espn.com/espn/rss/nba/news"),
    S("The Guardian Sport", "https://www.theguardian.com/sport/rss"), S("Sky Sports", "https://www.skysports.com/rss/12040"),
    S("CBS Sports", "https://www.cbssports.com/rss/headlines/"), S("Motorsport F1", "https://www.motorsport.com/rss/f1/news/")
  ],
  "Science": [
    GN("Google Science FR", "FR", "fr", "SCIENCE"), GN("Google Science US", "US", "en", "SCIENCE"),
    S("Le Monde Sciences", "https://www.lemonde.fr/sciences/rss_full.xml", "fr"), S("Sciences et Avenir", "https://www.sciencesetavenir.fr/rss.xml", "fr"),
    S("Futura Sciences", "https://www.futura-sciences.com/rss/actualites.xml", "fr"), S("BBC", "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml"),
    S("NASA", "https://www.nasa.gov/news-release/feed/"), S("ScienceDaily", "https://www.sciencedaily.com/rss/all.xml"),
    S("Nature", "https://www.nature.com/nature.rss"), S("New Scientist", "https://www.newscientist.com/feed/home/"),
    S("Phys.org", "https://phys.org/rss-feed/"), S("Space.com", "https://www.space.com/feeds/all"),
    S("Quanta", "https://api.quantamagazine.org/feed/"), S("Live Science", "https://www.livescience.com/feeds/all"),
    S("Science News", "https://www.sciencenews.org/feed"), S("ScienceAlert", "https://www.sciencealert.com/feed")
  ],
  "Santé & Planète": [
    GN("Google Santé FR", "FR", "fr", "HEALTH"), GN("Google Health US", "US", "en", "HEALTH"),
    S("Le Monde Planète", "https://www.lemonde.fr/planete/rss_full.xml", "fr"), S("Le Monde Santé", "https://www.lemonde.fr/sante/rss_full.xml", "fr"),
    S("BBC Santé", "https://feeds.bbci.co.uk/news/health/rss.xml"), S("Guardian Environment", "https://www.theguardian.com/environment/rss"),
    S("OMS", "https://www.who.int/rss-feeds/news-english.xml"), S("NYT Climate", "https://rss.nytimes.com/services/xml/rss/nyt/Climate.xml"),
    S("STAT", "https://www.statnews.com/feed/")
  ],
  "Culture": [
    GN("Google Culture FR", "FR", "fr", "ENTERTAINMENT"), GN("Google Entertainment US", "US", "en", "ENTERTAINMENT"),
    S("Le Monde Culture", "https://www.lemonde.fr/culture/rss_full.xml", "fr"), S("Allociné", "https://www.allocine.fr/rss/news.xml", "fr"),
    S("BBC", "https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml"), S("The Guardian", "https://www.theguardian.com/culture/rss"),
    S("Variety", "https://variety.com/feed/"), S("Deadline", "https://deadline.com/feed/"),
    S("Hollywood Reporter", "https://www.hollywoodreporter.com/feed/"), S("Rolling Stone", "https://www.rollingstone.com/feed/"),
    S("Pitchfork", "https://pitchfork.com/feed/feed-news/rss"), S("NYT Arts", "https://rss.nytimes.com/services/xml/rss/nyt/Arts.xml")
  ]
};
