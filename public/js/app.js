/* === 4K ULTRA-HD GALLERY OVERRIDE === */
(function () {
  if (window.__hdGalleryApplied) return;
  window.__hdGalleryApplied = true;
  const U = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=2400&q=92`;
  const HD_GALLERY = {
    "quad-safari": [U("1547234935-80c7145ec969"), U("1509316975850-ff9c5deb0cd9"), U("1682687220742-aba13b6e50ba"), U("1542401886-65d6c61db217")],
    "super-safari": [U("1509316975850-ff9c5deb0cd9"), U("1547234935-80c7145ec969"), U("1518548419970-58e3b4079ab2"), U("1542401886-65d6c61db217")],
    "orange-bay": [U("1507525428034-b723cf961d3e"), U("1544551763-46a013bb70d5"), U("1519046904884-53103b34b206"), U("1590523277543-a94d2e4eb00b")],
    "paradise-island": [U("1519046904884-53103b34b206"), U("1507525428034-b723cf961d3e"), U("1559128010-7c1ad6e1b6a5"), U("1544551763-46a013bb70d5")],
    "diving-trip": [U("1544551763-46a013bb70d5"), U("1682687982501-1e58ab814714"), U("1583212292454-1fe6229603b7"), U("1546026423-cc4642628d2b")],
    "dolphin-house": [U("1607153333859-c59884cea5a3"), U("1544551763-46a013bb70d5"), U("1583212292454-1fe6229603b7"), U("1507525428034-b723cf961d3e")],
    "dolphin-show": [U("1607153333859-c59884cea5a3"), U("1570481662006-a3a1374699e8"), U("1518837695005-2083093ee35b"), U("1544551763-46a013bb70d5")],
    "sindbad-submarine": [U("1583212292454-1fe6229603b7"), U("1546026423-cc4642628d2b"), U("1682687982501-1e58ab814714"), U("1544551763-46a013bb70d5")],
    "semi-submarine": [U("1546026423-cc4642628d2b"), U("1583212292454-1fe6229603b7"), U("1544551763-46a013bb70d5"), U("1507525428034-b723cf961d3e")],
    "private-boat": [U("1567899378494-47b22a2ae96a"), U("1544551763-46a013bb70d5"), U("1507525428034-b723cf961d3e"), U("1569263979104-865ab7cd8d13")],
    "pirates-journey": [U("1534447677768-be436bb09401"), U("1567899378494-47b22a2ae96a"), U("1507525428034-b723cf961d3e"), U("1544551763-46a013bb70d5")],
    "fishing-trip": [U("1544551763-77ef2d0cfc6c"), U("1567899378494-47b22a2ae96a"), U("1507525428034-b723cf961d3e"), U("1519046904884-53103b34b206")],
    "parasailing": [U("1507525428034-b723cf961d3e"), U("1530053969600-caed2596d242"), U("1519046904884-53103b34b206"), U("1544551763-46a013bb70d5")],
    "grand-aquarium": [U("1544551763-46a013bb70d5"), U("1583212292454-1fe6229603b7"), U("1546026423-cc4642628d2b"), U("1524704654690-b56c05c78a00")],
    "jungle-aqua-park": [U("1576013551627-0cc20b96c2a7"), U("1507525428034-b723cf961d3e"), U("1519046904884-53103b34b206"), U("1540541338287-41700207dee6")],
    "horse-riding": [U("1553284965-83fd3e82fa5a"), U("1509316975850-ff9c5deb0cd9"), U("1507525428034-b723cf961d3e"), U("1547234935-80c7145ec969")],
    "luxor": [U("1539650116574-8efeb43e2750"), U("1568322445389-f64ac2515020"), U("1553913861-c0fddf2619ee"), U("1572252009286-268acec5ca0a")],
    "cairo": [U("1503177119275-0aa32b3a9368"), U("1572252009286-268acec5ca0a"), U("1539650116574-8efeb43e2750"), U("1568322445389-f64ac2515020")]
  };
  const origFetch = window.fetch;
  window.fetch = async function (...args) {
    const res = await origFetch.apply(this, args);
    const url = typeof args[0] === "string" ? args[0] : (args[0] && args[0].url) || "";
    if (url.includes("/api/trips") && res.ok) {
      try {
        const data = await res.clone().json();
        if (data && Array.isArray(data.trips)) {
          data.trips.forEach((t) => {
            if (HD_GALLERY[t.id]) t.images = HD_GALLERY[t.id];
          });
          return new Response(JSON.stringify(data), { status: res.status, statusText: res.statusText, headers: res.headers });
        }
      } catch (e) {}
    }
    return res;
  };
})();
const i18n = {
    en: {
        dir: "ltr",
        setupBadge: "Global Phone & WhatsApp Number",
        saveBtn: "Save Number",
        brandSub: "Hurghada • Luxor • Cairo",
        hotlineLabel: "24/7 Reservations",
        whatsappUs: "WhatsApp",
        heroBadge: "Red Sea, Desert Safari, Luxor & Cairo Excursions",
        heroTitle: "Explore Red Sea Islands, Desert Safari & Ancient Egypt",
        heroSubtitle: "Daily curated excursions from Hurghada: Red Sea islands, private yachts, submarines, desert quad & super safaris, family aqua parks, and full-day cultural trips to Luxor and Cairo.",
        heroPhoneTitle: "Direct Phone & WhatsApp",
        exploreBtn: "Explore All Tours (18)",
        askConcierge: "Instant WhatsApp Inquiry",
        statPrograms: "Curated Programs",
        statLanguages: "Languages Supported",
        statSupport: "Direct Booking",
        perkTransfer: "Hotel pickup & drop-off transfers available",
        perkGallery: "Real excursion photo galleries & full schedules",
        perkWa: "Fast reservation confirmation via WhatsApp",
        callNowBtn: "Call Now",
        catalogTag: "Excursion Programs",
        catalogTitle: "All Excursions & Programs",
        searchPlaceholder: "Search excursion...",
        catAll: "All Tours (18)",
        catSea: "Sea & Islands",
        catSafari: "Safari & Desert",
        catDiving: "Diving & Submarines",
        catFamily: "Family & Parks",
        catHistory: "Luxor & Cairo",
        bookNow: "Details & Book",
        noResults: "No tours match your search",
        resetBtn: "Show All Tours",
        footerDesc: "Excursions and day programs across Hurghada, Red Sea islands, desert safari, Luxor, and Cairo.",
        footerLoc: "Hurghada, Red Sea, Egypt",
        footerLinksTitle: "Categories",
        footerContactTitle: "Contact & Reservations",
        footerContactSub: "Call or message on WhatsApp:",
        modalTag: "WhatsApp Booking",
        modalFormHeading: "Book This Excursion",
        selectOptionLabel: "Program / Option:",
        guestNameLabel: "Full Name *",
        tripDateLabel: "Date *",
        adultsLabel: "Adults",
        childrenLabel: "Children",
        hotelLabel: "Hotel & Room Number",
        sendingToLabel: "WhatsApp Number:",
        confirmWaBtn: "Send via WhatsApp",
        adminTitle: "Agency Admin Dashboard",
        adminLoginPrompt: "Enter the admin password to manage phone settings, excursion photos, and customer bookings.",
        adminLoginBtn: "Unlock Dashboard",
        photoMgrTitle: "Trip Photo Manager (Server Storage)",
        photoMgrSub: "Select an excursion to preview or replace its photos on the server.",
        uploadPhotosBtn: "Upload New Photos to Server",
        bookingsLogTitle: "Recent Customer Bookings (SQLite DB)",
        toastSaved: "Phone & WhatsApp number saved on server!",
        toastCopied: "Phone number copied!",
        toastPhotosSaved: "Photos uploaded to server!"
    },
    ar: {
        dir: "rtl",
        setupBadge: "رقم الهاتف والواتساب العام للموقع",
        saveBtn: "حفظ الرقم",
        brandSub: "الغردقة • الأقصر • القاهرة",
        hotlineLabel: "الحجز والاستعلام 24/7",
        whatsappUs: "واتساب",
        heroBadge: "رحلات البحر الأحمر، السفاري، الأقصر والقاهرة",
        heroTitle: "رحلات البحر الأحمر، السفاري والآثار في مصر",
        heroSubtitle: "برامج رحلات يومية من الغردقة تشمل جزر البحر الأحمر، اليخوت الخاصة، الغواصات، سفاري الصحراء، الأكوا بارك، ورحلات الأقصر والقاهرة.",
        heroPhoneTitle: "رقم الهاتف والواتساب المباشر",
        exploreBtn: "استعرض جميع الرحلات (18)",
        askConcierge: "استفسار فوري عبر واتساب",
        statPrograms: "برنامج سياحي",
        statLanguages: "لغات متاحة",
        statSupport: "حجز مباشر",
        perkTransfer: "انتقالات من وإلى الفندق حسب البرنامج",
        perkGallery: "صور حقيقية للرحلات ومواعيد وتفاصيل كاملة",
        perkWa: "تأكيد سريع للحجز عبر واتساب",
        callNowBtn: "اتصل الآن",
        catalogTag: "برامج الرحلات",
        catalogTitle: "جميع الرحلات والمواعيد والتفاصيل",
        searchPlaceholder: "ابحث عن رحلة...",
        catAll: "جميع الرحلات (18)",
        catSea: "البحر والجزر",
        catSafari: "السفاري والصحراء",
        catDiving: "الغوص والغواصات",
        catFamily: "العائلات والأكوا بارك",
        catHistory: "الأقصر والقاهرة",
        bookNow: "التفاصيل والحجز",
        noResults: "لا توجد رحلات مطابقة للبحث",
        resetBtn: "عرض جميع الرحلات",
        footerDesc: "برامج رحلات الغردقة، جزر البحر الأحمر، السفاري الصحراوي، الأقصر والقاهرة.",
        footerLoc: "الغردقة، البحر الأحمر، مصر",
        footerLinksTitle: "الأقسام",
        footerContactTitle: "التواصل والحجز",
        footerContactSub: "اتصل أو راسلنا على واتساب:",
        modalTag: "حجز عبر واتساب",
        modalFormHeading: "حجز الرحلة",
        selectOptionLabel: "اختر البرنامج / الخيار:",
        guestNameLabel: "الاسم الكامل *",
        tripDateLabel: "التاريخ *",
        adultsLabel: "البالغون",
        childrenLabel: "الأطفال",
        hotelLabel: "الفندق ورقم الغرفة",
        sendingToLabel: "رقم الواتساب:",
        confirmWaBtn: "إرسال عبر واتساب",
        adminTitle: "لوحة تحكم الإدارة",
        adminLoginPrompt: "أدخل كلمة مرور الإدارة لتعديل رقم الواتساب، رفع الصور على السيرفر، ومتابعة الحجوزات.",
        adminLoginBtn: "دخول لوحة التحكم",
        photoMgrTitle: "إدارة صور الرحلات على السيرفر",
        photoMgrSub: "اختر الرحلة لمعاينة صورها أو رفع صور جديدة بدلاً منها.",
        uploadPhotosBtn: "رفع صور جديدة للسيرفر",
        bookingsLogTitle: "سجل الحجوزات المسجلة (قاعدة البيانات)",
        toastSaved: "تم حفظ الرقم على السيرفر لجميع العملاء!",
        toastCopied: "تم نسخ رقم الهاتف!",
        toastPhotosSaved: "تم رفع الصور على السيرفر بنجاح!"
    },
    ru: {
        dir: "ltr",
        setupBadge: "Телефон и WhatsApp",
        saveBtn: "Сохранить",
        brandSub: "Хургада • Луксор • Каир",
        hotlineLabel: "Бронирование 24/7",
        whatsappUs: "WhatsApp",
        heroBadge: "Красное море, сафари, Луксор и Каир",
        heroTitle: "Экскурсии по Красному морю, пустыне, Луксору и Каиру",
        heroSubtitle: "Ежедневные программы из Хургады: острова Красного моря, индивидуальные яхты, батискафы, сафари в пустыне, аквапарки, Луксор и Каир.",
        heroPhoneTitle: "Прямой телефон и WhatsApp",
        exploreBtn: "Все туры (18)",
        askConcierge: "Написать в WhatsApp",
        statPrograms: "Экскурсий",
        statLanguages: "Языков",
        statSupport: "Прямая бронь",
        perkTransfer: "Трансфер из отеля и обратно",
        perkGallery: "Реальные фото экскурсий и расписание",
        perkWa: "Быстрое подтверждение в WhatsApp",
        callNowBtn: "Позвонить",
        catalogTag: "Программы экскурсий",
        catalogTitle: "Все экскурсии и расписание",
        searchPlaceholder: "Поиск экскурсии...",
        catAll: "Все туры (18)",
        catSea: "Море и острова",
        catSafari: "Сафари и пустыня",
        catDiving: "Дайвинг и батискафы",
        catFamily: "Семья и аквапарки",
        catHistory: "Луксор и Каир",
        bookNow: "Фото и бронь",
        noResults: "Экскурсии не найдены",
        resetBtn: "Показать все туры",
        footerDesc: "Экскурсии и программы из Хургады: Красное море, пустыня, Луксор и Каир.",
        footerLoc: "Хургада, Красное море, Египет",
        footerLinksTitle: "Категории",
        footerContactTitle: "Контакты и бронь",
        footerContactSub: "Звоните или пишите в WhatsApp:",
        modalTag: "Бронь в WhatsApp",
        modalFormHeading: "Бронирование экскурсии",
        selectOptionLabel: "Программа / опция:",
        guestNameLabel: "Имя и фамилия *",
        tripDateLabel: "Дата *",
        adultsLabel: "Взрослые",
        childrenLabel: "Дети",
        hotelLabel: "Отель и номер комнаты",
        sendingToLabel: "Номер WhatsApp:",
        confirmWaBtn: "Отправить в WhatsApp",
        adminTitle: "Панель администратора",
        adminLoginPrompt: "Введите пароль администратора для управления настройками и бронированиями.",
        adminLoginBtn: "Войти",
        photoMgrTitle: "Управление фото (Сервер)",
        photoMgrSub: "Выберите экскурсию для просмотра или замены фотографий.",
        uploadPhotosBtn: "Загрузить новые фото",
        bookingsLogTitle: "Журнал бронирований (База данных)",
        toastSaved: "Номер сохранен на сервере!",
        toastCopied: "Номер скопирован!",
        toastPhotosSaved: "Фотографии загружены на сервер!"
    },
    de: {
        dir: "ltr",
        setupBadge: "Telefon & WhatsApp",
        saveBtn: "Speichern",
        brandSub: "Hurghada • Luxor • Kairo",
        hotlineLabel: "24/7 Buchung",
        whatsappUs: "WhatsApp",
        heroBadge: "Rotes Meer, Wüstensafari, Luxor & Kairo",
        heroTitle: "Ausflüge am Roten Meer, in der Wüste, Luxor & Kairo",
        heroSubtitle: "Tägliche Programme ab Hurghada: Inseln im Roten Meer, private Yachten, U-Boote, Wüstensafaris, Wasserparks sowie Tagesausflüge nach Luxor und Kairo.",
        heroPhoneTitle: "Direktwahl & WhatsApp",
        exploreBtn: "Alle Touren (18)",
        askConcierge: "WhatsApp-Anfrage",
        statPrograms: "Programme",
        statLanguages: "Sprachen",
        statSupport: "Direktbuchung",
        perkTransfer: "Hoteltransfer inklusive / verfügbar",
        perkGallery: "Echte Fotogalerien & Zeitpläne",
        perkWa: "Schnelle Bestätigung per WhatsApp",
        callNowBtn: "Anrufen",
        catalogTag: "Ausflugsprogramme",
        catalogTitle: "Alle Ausflüge, Zeiten & Details",
        searchPlaceholder: "Ausflug suchen...",
        catAll: "Alle Touren (18)",
        catSea: "Meer & Inseln",
        catSafari: "Safari & Wüste",
        catDiving: "Tauchen & U-Boote",
        catFamily: "Familie & Parks",
        catHistory: "Luxor & Kairo",
        bookNow: "Details & Buchen",
        noResults: "Keine passenden Ausflüge",
        resetBtn: "Alle Touren anzeigen",
        footerDesc: "Ausflüge ab Hurghada: Rotes Meer, Wüste, Luxor und Kairo.",
        footerLoc: "Hurghada, Rotes Meer, Ägypten",
        footerLinksTitle: "Kategorien",
        footerContactTitle: "Kontakt & Buchung",
        footerContactSub: "Anrufen oder per WhatsApp schreiben:",
        modalTag: "WhatsApp-Buchung",
        modalFormHeading: "Ausflug buchen",
        selectOptionLabel: "Programm / Option:",
        guestNameLabel: "Vollständiger Name *",
        tripDateLabel: "Datum *",
        adultsLabel: "Erwachsene",
        childrenLabel: "Kinder",
        hotelLabel: "Hotel & Zimmernummer",
        sendingToLabel: "WhatsApp-Nummer:",
        confirmWaBtn: "Per WhatsApp senden",
        adminTitle: "Admin-Dashboard",
        adminLoginPrompt: "Admin-Passwort eingeben, um Einstellungen, Fotos und Buchungen zu verwalten.",
        adminLoginBtn: "Anmelden",
        photoMgrTitle: "Fotoverwaltung (Server)",
        photoMgrSub: "Wählen Sie einen Ausflug aus, um Fotos zu ersetzen.",
        uploadPhotosBtn: "Neue Fotos hochladen",
        bookingsLogTitle: "Aktuelle Buchungen (Datenbank)",
        toastSaved: "Nummer auf dem Server gespeichert!",
        toastCopied: "Nummer kopiert!",
        toastPhotosSaved: "Fotos hochgeladen!"
    },
    fr: {
        dir: "ltr",
        setupBadge: "Téléphone & WhatsApp",
        saveBtn: "Enregistrer",
        brandSub: "Hurghada • Louxor • Le Caire",
        hotlineLabel: "Réservations 24/7",
        whatsappUs: "WhatsApp",
        heroBadge: "Mer Rouge, Safari Désert, Louxor & Le Caire",
        heroTitle: "Excursions en Mer Rouge, Désert, Louxor & Le Caire",
        heroSubtitle: "Programmes quotidiens au départ d'Hurghada : îles de la mer Rouge, bateaux privés, sous-marins, safaris dans le désert, parcs aquatiques, Louxor et Le Caire.",
        heroPhoneTitle: "Téléphone & WhatsApp direct",
        exploreBtn: "Voir les tours (18)",
        askConcierge: "Demande WhatsApp",
        statPrograms: "Programmes",
        statLanguages: "Langues",
        statSupport: "Réservation directe",
        perkTransfer: "Transferts hôtel disponibles",
        perkGallery: "Galeries photos réelles & horaires",
        perkWa: "Confirmation rapide sur WhatsApp",
        callNowBtn: "Appeler",
        catalogTag: "Programmes d'excursions",
        catalogTitle: "Toutes les excursions, horaires et détails",
        searchPlaceholder: "Rechercher une excursion...",
        catAll: "Toutes (18)",
        catSea: "Mer & Îles",
        catSafari: "Safari & Désert",
        catDiving: "Plongée & Sous-marins",
        catFamily: "Famille & Parcs",
        catHistory: "Louxor & Le Caire",
        bookNow: "Détails & Réserver",
        noResults: "Aucune excursion trouvée",
        resetBtn: "Afficher toutes les excursions",
        footerDesc: "Excursions et programmes au départ d'Hurghada : Mer Rouge, désert, Louxor et Le Caire.",
        footerLoc: "Hurghada, Mer Rouge, Égypte",
        footerLinksTitle: "Catégories",
        footerContactTitle: "Contact & Réservations",
        footerContactSub: "Appelez ou écrivez sur WhatsApp :",
        modalTag: "Réservation WhatsApp",
        modalFormHeading: "Réserver cette excursion",
        selectOptionLabel: "Programme / option :",
        guestNameLabel: "Nom complet *",
        tripDateLabel: "Date *",
        adultsLabel: "Adultes",
        childrenLabel: "Enfants",
        hotelLabel: "Hôtel et N° de chambre",
        sendingToLabel: "Numéro WhatsApp :",
        confirmWaBtn: "Envoyer via WhatsApp",
        adminTitle: "Tableau de bord Admin",
        adminLoginPrompt: "Entrez le mot de passe administrateur pour gérer les paramètres et les réservations.",
        adminLoginBtn: "Connexion",
        photoMgrTitle: "Gestionnaire de photos (Serveur)",
        photoMgrSub: "Sélectionnez une excursion pour remplacer ses photos.",
        uploadPhotosBtn: "Téléverser des photos",
        bookingsLogTitle: "Réservations récentes (Base de données)",
        toastSaved: "Numéro enregistré sur le serveur !",
        toastCopied: "Numéro copié !",
        toastPhotosSaved: "Photos mises à jour sur le serveur !"
    },
    zh: {
        dir: "ltr",
        setupBadge: "联系电话与 WhatsApp",
        saveBtn: "保存号码",
        brandSub: "赫尔格达 • 卢克索 • 开罗",
        hotlineLabel: "24/7 预订",
        whatsappUs: "WhatsApp",
        heroBadge: "红海出海、沙漠冲沙、卢克索与开罗行程",
        heroTitle: "红海海岛、沙漠探险、卢克索与开罗之旅",
        heroSubtitle: "赫尔格达每日出发行程：红海海岛、私人游船、观光潜艇、沙漠四轮与超级冲沙、水上乐园以及卢克索和开罗一日游。",
        heroPhoneTitle: "直线电话与 WhatsApp",
        exploreBtn: "查看全部行程 (18)",
        askConcierge: "WhatsApp 即时咨询",
        statPrograms: "精选行程",
        statLanguages: "支持语言",
        statSupport: "直接预订",
        perkTransfer: "提供酒店接送服务",
        perkGallery: "真实行程相册与完整时间表",
        perkWa: "WhatsApp 快速确认预订",
        callNowBtn: "立即致电",
        catalogTag: "行程目录",
        catalogTitle: "全部 18 项行程、时间与详情",
        searchPlaceholder: "搜索行程...",
        catAll: "全部行程 (18)",
        catSea: "出海与海岛",
        catSafari: "沙漠与冲沙",
        catDiving: "潜水与潜艇",
        catFamily: "亲子与水上乐园",
        catHistory: "卢克索与开罗",
        bookNow: "详情与预订",
        noResults: "没有找到匹配的行程",
        resetBtn: "显示全部行程",
        footerDesc: "赫尔格达出海、沙漠冲沙、卢克索和开罗一日游行程。",
        footerLoc: "埃及红海省赫尔格达",
        footerLinksTitle: "行程分类",
        footerContactTitle: "联系与预订",
        footerContactSub: "致电或通过 WhatsApp 联系：",
        modalTag: "WhatsApp 预订",
        modalFormHeading: "预订此行程",
        selectOptionLabel: "行程方案 / 选项：",
        guestNameLabel: "姓名 *",
        tripDateLabel: "日期 *",
        adultsLabel: "成人",
        childrenLabel: "儿童",
        hotelLabel: "酒店与房间号",
        sendingToLabel: "WhatsApp 号码：",
        confirmWaBtn: "通过 WhatsApp 发送",
        adminTitle: "管理员后台",
        adminLoginPrompt: "输入管理员密码以管理电话设置、照片和客户预订。",
        adminLoginBtn: "登录后台",
        photoMgrTitle: "行程照片管理 (服务器存储)",
        photoMgrSub: "选择行程以预览或替换服务器上的照片。",
        uploadPhotosBtn: "上传新照片到服务器",
        bookingsLogTitle: "最近客户预订 (数据库)",
        toastSaved: "号码已保存到服务器！",
        toastCopied: "号码已复制！",
        toastPhotosSaved: "照片已上传到服务器！"
    }
};

let tripsData = [];
let currentLang = localStorage.getItem("egypt_in_lang") || "en";
let currentCategory = "all";
let ownerPhone = "+20 100 000 0000";
let adminToken = sessionStorage.getItem("egypt_in_admin_token") || "";
let selectedTripForModal = null;
let modalImgIdx = 0;
const cardSlideState = {};

function getMissingPhotoSvg(label, pathHint) {
    const safeLabel = (label || "Egypt in-Travel").replace(/[<>&'"]/g, "");
    const safePath = (pathHint || "").replace(/[<>&'"]/g, "");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
        <defs>
            <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#050e1b"/>
                <stop offset="55%" stop-color="#09182d"/>
                <stop offset="100%" stop-color="#0077b6"/>
            </linearGradient>
        </defs>
        <rect width="800" height="500" fill="url(#g)"/>
        <text x="400" y="235" fill="#ffffff" font-family="sans-serif" font-size="22" font-weight="bold" text-anchor="middle">${safeLabel}</text>
        <text x="400" y="272" fill="#94a3b8" font-family="monospace" font-size="14" text-anchor="middle">${safePath}</text>
    </svg>`;
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

function cleanPhoneForWa(phoneStr) {
    let digits = phoneStr.replace(/[^0-9]/g, "");
    if (digits.startsWith("01") && digits.length === 11) {
        digits = "2" + digits;
    }
    return digits || "201000000000";
}

function applyOwnerPhoneToDOM() {
    const waDigits = cleanPhoneForWa(ownerPhone);
    const telHref = "tel:" + ownerPhone.replace(/\s+/g, "");
    const defaultWaMsg = encodeURIComponent("Hello Egypt in-Travel! I would like to inquire about excursions.");
    const waHref = `https://wa.me/${waDigits}?text=${defaultWaMsg}`;

    const inputEl = document.getElementById("owner-phone-input");
    if (inputEl) inputEl.value = ownerPhone;

    document.querySelectorAll(".live-phone-link").forEach(el => {
        el.textContent = ownerPhone;
        el.setAttribute("href", telHref);
    });
    document.querySelectorAll(".live-phone-href").forEach(el => {
        el.setAttribute("href", telHref);
    });
    document.querySelectorAll(".live-phone-text").forEach(el => {
        el.textContent = ownerPhone;
    });
    document.querySelectorAll(".live-wa-link").forEach(el => {
        el.setAttribute("href", waHref);
    });
}

function showToast(message) {
    const toast = document.getElementById("toast");
    document.getElementById("toast-msg").textContent = message;
    toast.classList.remove("hidden");
    setTimeout(() => toast.classList.add("hidden"), 3200);
}

function changeLanguage(lang) {
    if (!i18n[lang]) lang = "en";
    currentLang = lang;
    localStorage.setItem("egypt_in_lang", lang);
    const dict = i18n[lang];

    document.documentElement.lang = lang;
    document.documentElement.dir = dict.dir;
    document.body.dir = dict.dir;
    document.getElementById("language-selector").value = lang;

    document.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.getAttribute("data-i18n");
        if (dict[key]) el.textContent = dict[key];
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
        const key = el.getAttribute("data-i18n-placeholder");
        if (dict[key]) el.setAttribute("placeholder", dict[key]);
    });

    renderTrips();
}

function setCategory(cat) {
    currentCategory = cat;
    document.querySelectorAll(".cat-btn").forEach(btn => {
        if (btn.getAttribute("data-cat") === cat) {
            btn.className = "cat-btn active bg-slate-950 text-white px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap shadow-md transition cursor-pointer";
        } else {
            btn.className = "cat-btn bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition cursor-pointer";
        }
    });
    renderTrips();
}

function stepCardImage(tripId, delta) {
    const trip = tripsData.find(t => t.id === tripId);
    if (!trip || trip.images.length <= 1) return;
    const current = cardSlideState[tripId] || 0;
    const next = (current + delta + trip.images.length) % trip.images.length;
    setCardImage(tripId, next);
}

function setCardImage(tripId, idx) {
    const trip = tripsData.find(t => t.id === tripId);
    if (!trip) return;
    cardSlideState[tripId] = idx;

    const imgEl = document.getElementById(`card-img-${tripId}`);
    if (imgEl) {
        imgEl.onerror = () => {
            imgEl.onerror = null;
            imgEl.src = getMissingPhotoSvg(trip.title.en, trip.images[idx]);
        };
        imgEl.src = trip.images[idx];
    }

    trip.images.forEach((_, i) => {
        const dot = document.getElementById(`card-dot-${tripId}-${i}`);
        if (dot) {
            dot.className = i === idx
                ? "w-5 h-1.5 rounded-full bg-amber-300 transition-all cursor-pointer"
                : "w-1.5 h-1.5 rounded-full bg-white/60 hover:bg-white transition-all cursor-pointer";
        }
        const thumb = document.getElementById(`card-thumb-${tripId}-${i}`);
        if (thumb) {
            thumb.className = i === idx
                ? "h-11 rounded-lg overflow-hidden ring-2 ring-cyan-500 opacity-100 transition cursor-pointer"
                : "h-11 rounded-lg overflow-hidden opacity-60 hover:opacity-100 transition cursor-pointer";
        }
    });
}

function renderTrips() {
    const grid = document.getElementById("trips-grid");
    const emptyState = document.getElementById("empty-state");
    const query = document.getElementById("search-input").value.toLowerCase().trim();
    const dict = i18n[currentLang];
    const telHref = "tel:" + ownerPhone.replace(/\s+/g, "");

    const filtered = tripsData.filter(trip => {
        const matchesCat = currentCategory === "all" || trip.category === currentCategory;
        const titleText = (trip.title[currentLang] || trip.title.en).toLowerCase();
        const descText = (trip.desc[currentLang] || trip.desc.en).toLowerCase();
        const enTitle = trip.title.en.toLowerCase();
        return matchesCat && (!query || titleText.includes(query) || descText.includes(query) || enTitle.includes(query));
    });

    if (filtered.length === 0) {
        grid.innerHTML = "";
        emptyState.classList.remove("hidden");
        return;
    }

    emptyState.classList.add("hidden");
    grid.innerHTML = filtered.map(trip => {
        const title = trip.title[currentLang] || trip.title.en;
        const desc = trip.desc[currentLang] || trip.desc.en;
        const imgs = trip.images.length ? trip.images : [`/assets/trips/${trip.id}/1.jpg`];
        const activeIdx = Math.min(cardSlideState[trip.id] || 0, imgs.length - 1);
        const hasMultiple = imgs.length > 1;
        const fallbackUri = getMissingPhotoSvg(trip.title.en, imgs[activeIdx]);

        return `
        <article class="bg-white rounded-3xl overflow-hidden border border-slate-200/90 hover:border-cyan-300 shadow-sm card-hover flex flex-col justify-between group">
            <div>
                <div data-open-trip="${trip.id}" class="open-trip-trigger relative h-56 overflow-hidden bg-slate-950 cursor-pointer">
                    <img id="card-img-${trip.id}" src="${imgs[activeIdx]}" alt="${title}" loading="lazy"
                         onerror="this.onerror=null; this.src='${fallbackUri}'"
                         class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
                    <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent"></div>

                    <div class="absolute top-3.5 start-3.5 bg-slate-950/80 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 border border-white/15">
                        <i class="fa-regular fa-clock text-amber-300"></i>
                        <span dir="ltr">${trip.time}</span>
                    </div>

                    ${hasMultiple ? `
                        <div class="absolute top-3.5 end-3.5 bg-slate-950/75 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-xl flex items-center gap-1 border border-white/15">
                            <i class="fa-regular fa-images text-cyan-300"></i>
                            <span>${imgs.length}</span>
                        </div>

                        <button type="button" data-slide-trip="${trip.id}" data-slide-delta="-1" aria-label="Previous photo"
                                class="card-slide-btn absolute top-1/2 -translate-y-1/2 start-2.5 w-8 h-8 rounded-full bg-slate-950/65 hover:bg-slate-950 text-white flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition cursor-pointer">
                            <i class="fa-solid fa-chevron-left rtl:rotate-180 text-xs"></i>
                        </button>
                        <button type="button" data-slide-trip="${trip.id}" data-slide-delta="1" aria-label="Next photo"
                                class="card-slide-btn absolute top-1/2 -translate-y-1/2 end-2.5 w-8 h-8 rounded-full bg-slate-950/65 hover:bg-slate-950 text-white flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition cursor-pointer">
                            <i class="fa-solid fa-chevron-right rtl:rotate-180 text-xs"></i>
                        </button>

                        <div class="absolute bottom-3 inset-x-0 flex items-center justify-center gap-1.5">
                            ${imgs.map((_, i) => `
                                <span id="card-dot-${trip.id}-${i}" data-dot-trip="${trip.id}" data-dot-idx="${i}"
                                      class="card-dot-btn ${i === activeIdx ? "w-5 h-1.5 rounded-full bg-amber-300" : "w-1.5 h-1.5 rounded-full bg-white/60 hover:bg-white"} transition-all cursor-pointer"></span>
                            `).join("")}
                        </div>
                    ` : ""}
                </div>

                ${hasMultiple ? `
                    <div class="grid grid-cols-4 gap-1.5 px-5 pt-3">
                        ${imgs.map((imgUrl, i) => `
                            <div id="card-thumb-${trip.id}-${i}" data-dot-trip="${trip.id}" data-dot-idx="${i}"
                                 class="card-dot-btn h-11 rounded-lg overflow-hidden ${i === activeIdx ? "ring-2 ring-cyan-500 opacity-100" : "opacity-60 hover:opacity-100"} transition cursor-pointer bg-slate-100">
                                <img src="${imgUrl}" alt="${title} ${i + 1}" loading="lazy"
                                     onerror="this.onerror=null; this.src='${getMissingPhotoSvg("", imgUrl)}'"
                                     class="w-full h-full object-cover">
                            </div>
                        `).join("")}
                    </div>
                ` : ""}

                <div class="p-5 pb-3">
                    <div class="flex flex-wrap gap-1.5 mb-2.5">
                        ${trip.highlights.map(h => `
                            <span class="bg-cyan-50 text-cyan-700 border border-cyan-100 text-[10px] font-extrabold px-2.5 py-0.5 rounded-lg">
                                ${h}
                            </span>
                        `).join("")}
                    </div>
                    <h3 data-open-trip="${trip.id}" class="open-trip-trigger text-lg font-black text-slate-950 mb-2 leading-snug group-hover:text-cyan-600 transition cursor-pointer">
                        ${title}
                    </h3>
                    <p class="text-slate-600 text-xs sm:text-sm leading-relaxed line-clamp-3">
                        ${desc}
                    </p>
                </div>
            </div>

            <div class="px-5 pb-5 pt-2 flex items-center gap-2.5">
                <button type="button" data-open-trip="${trip.id}"
                        class="open-trip-trigger flex-1 bg-gradient-to-r from-slate-950 to-slate-800 hover:from-cyan-600 hover:to-cyan-500 text-white font-extrabold py-3 px-4 rounded-2xl text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 transition cursor-pointer">
                    <i class="fa-brands fa-whatsapp text-base text-emerald-400 group-hover:text-white"></i>
                    <span>${dict.bookNow}</span>
                </button>
                <a href="${telHref}"
                   class="w-11 h-11 rounded-2xl bg-slate-100 hover:bg-amber-400/20 text-slate-900 border border-slate-200 flex items-center justify-center transition shrink-0"
                   title="${ownerPhone}">
                    <i class="fa-solid fa-phone"></i>
                </a>
            </div>
        </article>`;
    }).join("");
}

function stepModalImage(delta) {
    if (!selectedTripForModal) return;
    const imgs = selectedTripForModal.images;
    if (imgs.length <= 1) return;
    setModalImage((modalImgIdx + delta + imgs.length) % imgs.length);
}

function setModalImage(idx) {
    if (!selectedTripForModal) return;
    const imgs = selectedTripForModal.images;
    modalImgIdx = idx;
    const mainImg = document.getElementById("modal-main-img");
    mainImg.onerror = () => {
        mainImg.onerror = null;
        mainImg.src = getMissingPhotoSvg(selectedTripForModal.title.en, imgs[idx]);
    };
    mainImg.src = imgs[idx];

    const counterBadge = document.getElementById("modal-counter-badge");
    if (imgs.length > 1) {
        counterBadge.textContent = `${idx + 1} / ${imgs.length}`;
        counterBadge.classList.remove("hidden");
    } else {
        counterBadge.classList.add("hidden");
    }

    imgs.forEach((_, i) => {
        const thumb = document.getElementById(`modal-thumb-${i}`);
        if (thumb) {
            thumb.className = i === idx
                ? "modal-thumb-btn h-14 sm:h-16 rounded-xl overflow-hidden ring-2 ring-cyan-500 opacity-100 transition cursor-pointer"
                : "modal-thumb-btn h-14 sm:h-16 rounded-xl overflow-hidden opacity-60 hover:opacity-100 transition cursor-pointer";
        }
    });
}

function openBookingModal(tripId) {
    const trip = tripsData.find(t => t.id === tripId);
    if (!trip) return;
    selectedTripForModal = trip;
    const imgs = trip.images.length ? trip.images : [`/assets/trips/${trip.id}/1.jpg`];
    const initialImgIdx = Math.min(cardSlideState[trip.id] || 0, imgs.length - 1);

    const title = trip.title[currentLang] || trip.title.en;
    const desc = trip.desc[currentLang] || trip.desc.en;

    document.getElementById("modal-trip-title").textContent = title;
    document.getElementById("modal-trip-desc").textContent = desc;
    document.getElementById("modal-time-badge").innerHTML = `<i class="fa-regular fa-clock text-amber-300 me-1"></i> <span dir="ltr">${trip.time}</span>`;

    const prevBtn = document.getElementById("modal-prev-btn");
    const nextBtn = document.getElementById("modal-next-btn");
    const thumbsContainer = document.getElementById("modal-thumbs");

    if (imgs.length > 1) {
        prevBtn.classList.remove("hidden");
        prevBtn.classList.add("flex");
        nextBtn.classList.remove("hidden");
        nextBtn.classList.add("flex");
        thumbsContainer.classList.remove("hidden");
        thumbsContainer.innerHTML = imgs.map((imgUrl, i) => `
            <div id="modal-thumb-${i}" data-modal-idx="${i}"
                 class="modal-thumb-btn h-14 sm:h-16 rounded-xl overflow-hidden ${i === initialImgIdx ? "ring-2 ring-cyan-500 opacity-100" : "opacity-60 hover:opacity-100"} transition cursor-pointer bg-slate-200">
                <img src="${imgUrl}" alt="${title} ${i + 1}"
                     onerror="this.onerror=null; this.src='${getMissingPhotoSvg("", imgUrl)}'"
                     class="w-full h-full object-cover">
            </div>
        `).join("");
    } else {
        prevBtn.classList.add("hidden");
        prevBtn.classList.remove("flex");
        nextBtn.classList.add("hidden");
        nextBtn.classList.remove("flex");
        thumbsContainer.classList.add("hidden");
        thumbsContainer.innerHTML = "";
    }

    setModalImage(initialImgIdx);

    document.getElementById("modal-highlights").innerHTML = trip.highlights.map(h => `
        <span class="bg-white border border-slate-200 text-slate-900 text-xs font-bold px-3 py-1 rounded-xl">
            <i class="fa-solid fa-check text-cyan-600 me-1"></i>${h}
        </span>
    `).join("");

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    document.getElementById("trip-date").value = tomorrow.toISOString().split("T")[0];

    const optWrapper = document.getElementById("modal-option-wrapper");
    const optSelect = document.getElementById("modal-trip-option");
    if (trip.options && trip.options.length > 0) {
        optSelect.innerHTML = trip.options.map(o => `<option value="${o}">${o}</option>`).join("");
        optWrapper.classList.remove("hidden");
    } else {
        optWrapper.classList.add("hidden");
        optSelect.innerHTML = "";
    }

    const modal = document.getElementById("booking-modal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
}

function closeBookingModal() {
    const modal = document.getElementById("booking-modal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    selectedTripForModal = null;
}

async function submitBooking(e) {
    e.preventDefault();
    if (!selectedTripForModal) return;

    const name = document.getElementById("guest-name").value.trim();
    const date = document.getElementById("trip-date").value;
    const adults = parseInt(document.getElementById("adults-count").value, 10) || 1;
    const children = parseInt(document.getElementById("children-count").value, 10) || 0;
    const hotel = document.getElementById("hotel-name").value.trim();
    const optionVal = document.getElementById("modal-trip-option").value || "";
    const tripEnName = selectedTripForModal.title.en;

    // Save booking record in backend SQLite database first
    try {
        await fetch("/api/bookings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                trip_id: selectedTripForModal.id,
                trip_title: tripEnName,
                selected_option: optionVal,
                guest_name: name,
                trip_date: date,
                adults,
                children,
                hotel
            })
        });
    } catch (err) {
        console.warn("Booking log fallback:", err);
    }

    const waDigits = cleanPhoneForWa(ownerPhone);
    let message = `Booking - Egypt in-Travel\n`;
    message += `Excursion: ${tripEnName}\n`;
    if (optionVal) message += `Option: ${optionVal}\n`;
    message += `Name: ${name}\n`;
    message += `Date: ${date}\n`;
    message += `Guests: ${adults} Adults, ${children} Children\n`;
    message += `Hotel: ${hotel || "-"}\n`;

    window.open(`https://wa.me/${waDigits}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    closeBookingModal();
}

// Admin Dashboard Functions
function openAdminModal() {
    const modal = document.getElementById("admin-modal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");

    if (adminToken) {
        showAuthenticatedAdminView();
    } else {
        document.getElementById("admin-login-view").classList.remove("hidden");
        document.getElementById("admin-dashboard-view").classList.add("hidden");
    }
}

function closeAdminModal() {
    const modal = document.getElementById("admin-modal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
}

async function handleAdminLogin(e) {
    e.preventDefault();
    const pwd = document.getElementById("admin-password-input").value;
    const errEl = document.getElementById("admin-login-error");
    errEl.classList.add("hidden");

    const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pwd })
    });

    if (!res.ok) {
        errEl.textContent = "Incorrect admin password.";
        errEl.classList.remove("hidden");
        return;
    }

    const data = await res.json();
    adminToken = data.token;
    sessionStorage.setItem("egypt_in_admin_token", adminToken);
    document.getElementById("admin-password-input").value = "";
    showAuthenticatedAdminView();
}

function showAuthenticatedAdminView() {
    document.getElementById("admin-login-view").classList.add("hidden");
    document.getElementById("admin-dashboard-view").classList.remove("hidden");

    const select = document.getElementById("admin-trip-select");
    select.innerHTML = tripsData.map(t => `<option value="${t.id}">${t.title.en} (${t.images.length} photos)</option>`).join("");
    renderAdminTripPhotos();
    loadAdminBookings();
}

function renderAdminTripPhotos() {
    const tripId = document.getElementById("admin-trip-select").value;
    const trip = tripsData.find(t => t.id === tripId);
    if (!trip) return;
    const container = document.getElementById("admin-current-photos");
    container.innerHTML = trip.images.map((src, i) => `
        <div class="relative h-20 rounded-xl overflow-hidden border border-slate-300 bg-slate-950">
            <img src="${src}" onerror="this.onerror=null; this.src='${getMissingPhotoSvg("", src)}'" class="w-full h-full object-cover">
            <span class="absolute bottom-1 start-1 bg-slate-950/80 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">#${i + 1}</span>
        </div>
    `).join("");
}

async function saveOwnerPhoneToServer() {
    const val = document.getElementById("owner-phone-input").value.trim();
    if (!val) return;
    const res = await fetch("/api/config", {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${adminToken}`
        },
        body: JSON.stringify({ owner_phone: val })
    });
    if (res.status === 401) {
        adminToken = "";
        sessionStorage.removeItem("egypt_in_admin_token");
        openAdminModal();
        return;
    }
    if (res.ok) {
        const data = await res.json();
        ownerPhone = data.owner_phone;
        applyOwnerPhoneToDOM();
        renderTrips();
        showToast(i18n[currentLang].toastSaved);
    }
}

async function uploadAdminPhotos(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const tripId = document.getElementById("admin-trip-select").value;
    const formData = new FormData();
    files.forEach(f => formData.append("files", f));

    const res = await fetch(`/api/trips/${tripId}/photos`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${adminToken}` },
        body: formData
    });

    if (res.ok) {
        const data = await res.json();
        const trip = tripsData.find(t => t.id === tripId);
        if (trip) trip.images = data.images;
        if (tripId === "private-boat" && data.images[0]) {
            document.getElementById("hero-backdrop-img").src = data.images[0];
        }
        renderAdminTripPhotos();
        renderTrips();
        showToast(i18n[currentLang].toastPhotosSaved);
    }
    e.target.value = "";
}

async function loadAdminBookings() {
    const listEl = document.getElementById("admin-bookings-list");
    const res = await fetch("/api/bookings", {
        headers: { "Authorization": `Bearer ${adminToken}` }
    });
    if (!res.ok) return;
    const data = await res.json();
    if (!data.bookings.length) {
        listEl.innerHTML = `<p class="text-slate-400 py-3 text-center">No bookings recorded yet.</p>`;
        return;
    }
    listEl.innerHTML = data.bookings.map(b => `
        <div class="bg-white p-3 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
                <span class="font-extrabold text-slate-900">${b.guest_name}</span>
                <span class="text-cyan-700 font-bold ms-2">${b.trip_title}</span>
                <div class="text-slate-500 mt-0.5">Date: <b>${b.trip_date}</b> • Guests: <b>${b.adults}A / ${b.children}C</b> • Hotel: <b>${b.hotel || "-"}</b></div>
            </div>
            <span class="text-[11px] text-slate-400 shrink-0">${b.created_at}</span>
        </div>
    `).join("");
}

async function bootstrapApp() {
    try {
        const [cfgRes, tripsRes] = await Promise.all([
            fetch("/api/config"),
            fetch("/api/trips")
        ]);
        if (cfgRes.ok) {
            const cfg = await cfgRes.json();
            ownerPhone = cfg.owner_phone || ownerPhone;
        }
        if (tripsRes.ok) {
            const payload = await tripsRes.json();
            tripsData = payload.trips || [];
        }
    } catch (err) {
        console.error("Failed to load backend API:", err);
    }

    applyOwnerPhoneToDOM();
    changeLanguage(currentLang);
}

// Event Listeners
document.addEventListener("DOMContentLoaded", () => {
    bootstrapApp();

    document.getElementById("language-selector").addEventListener("change", e => changeLanguage(e.target.value));
    document.getElementById("search-input").addEventListener("input", renderTrips);
    document.getElementById("reset-filters-btn").addEventListener("click", () => {
        document.getElementById("search-input").value = "";
        setCategory("all");
    });

    document.querySelectorAll(".cat-btn").forEach(btn => {
        btn.addEventListener("click", () => setCategory(btn.getAttribute("data-cat")));
    });
    document.querySelectorAll(".footer-cat-link").forEach(link => {
        link.addEventListener("click", () => setCategory(link.getAttribute("data-footer-cat")));
    });

    document.getElementById("copy-phone-btn").addEventListener("click", () => {
        navigator.clipboard?.writeText(ownerPhone).catch(() => {});
        showToast(i18n[currentLang].toastCopied);
    });

    document.getElementById("trips-grid").addEventListener("click", e => {
        const slideBtn = e.target.closest(".card-slide-btn");
        if (slideBtn) {
            e.stopPropagation();
            stepCardImage(slideBtn.getAttribute("data-slide-trip"), parseInt(slideBtn.getAttribute("data-slide-delta"), 10));
            return;
        }
        const dotBtn = e.target.closest(".card-dot-btn");
        if (dotBtn) {
            e.stopPropagation();
            setCardImage(dotBtn.getAttribute("data-dot-trip"), parseInt(dotBtn.getAttribute("data-dot-idx"), 10));
            return;
        }
        const trigger = e.target.closest(".open-trip-trigger");
        if (trigger) {
            openBookingModal(trigger.getAttribute("data-open-trip"));
        }
    });

    document.getElementById("modal-prev-btn").addEventListener("click", () => stepModalImage(-1));
    document.getElementById("modal-next-btn").addEventListener("click", () => stepModalImage(1));
    document.getElementById("modal-thumbs").addEventListener("click", e => {
        const thumb = e.target.closest(".modal-thumb-btn");
        if (thumb) setModalImage(parseInt(thumb.getAttribute("data-modal-idx"), 10));
    });

    document.getElementById("close-booking-modal-btn").addEventListener("click", closeBookingModal);
    document.getElementById("booking-modal").addEventListener("click", e => {
        if (e.target.id === "booking-modal") closeBookingModal();
    });
    document.getElementById("booking-form").addEventListener("submit", submitBooking);

    document.getElementById("open-admin-header-btn").addEventListener("click", openAdminModal);
    document.getElementById("open-admin-footer-btn").addEventListener("click", openAdminModal);
    document.getElementById("close-admin-modal-btn").addEventListener("click", closeAdminModal);
    document.getElementById("admin-modal").addEventListener("click", e => {
        if (e.target.id === "admin-modal") closeAdminModal();
    });

    document.getElementById("admin-login-form").addEventListener("submit", handleAdminLogin);
    document.getElementById("save-phone-btn").addEventListener("click", saveOwnerPhoneToServer);
    document.getElementById("admin-trip-select").addEventListener("change", renderAdminTripPhotos);
    document.getElementById("admin-photo-input").addEventListener("change", uploadAdminPhotos);
    document.getElementById("refresh-bookings-btn").addEventListener("click", loadAdminBookings);

    document.addEventListener("keydown", e => {
        if (!selectedTripForModal) return;
        if (e.key === "Escape") closeBookingModal();
        if (e.key === "ArrowRight") stepModalImage(currentLang === "ar" ? -1 : 1);
        if (e.key === "ArrowLeft") stepModalImage(currentLang === "ar" ? 1 : -1);
    });
});
