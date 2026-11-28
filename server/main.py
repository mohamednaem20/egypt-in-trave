import hashlib
import hmac
import json
import os
import secrets
import sqlite3
from datetime import datetime
from pathlib import Path
from typing import List, Optional

from fastapi import Depends, FastAPI, File, Header, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

BASE_DIR = Path(__file__).resolve().parent.parent
PUBLIC_DIR = BASE_DIR / "public"
DATA_DIR = BASE_DIR / "data"
DB_PATH = DATA_DIR / "egypt_in_travel.db"

DATA_DIR.mkdir(parents=True, exist_ok=True)
PUBLIC_DIR.mkdir(parents=True, exist_ok=True)

ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "Egypt2026@Admin")
ACTIVE_TOKENS = set()

app = FastAPI(title="Egypt in-Travel API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def detect_trip_images(trip_id: str) -> List[str]:
    trip_dir = PUBLIC_DIR / "assets" / "trips" / trip_id
    if not trip_dir.exists():
        return []
    files = sorted(
        [f.name for f in trip_dir.iterdir() if f.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}],
        key=lambda x: (int(Path(x).stem) if Path(x).stem.isdigit() else 999, x),
    )
    return [f"/assets/trips/{trip_id}/{name}" for name in files]


SEED_TRIPS = [
    {
        "id": "quad-safari",
        "category": "safari",
        "time": "9 am - 12 pm",
        "highlights": ["9 am - 12 pm", "2 Hours Quad Bike", "Desert Expanse"],
        "options": [],
        "title": {
            "en": "Quad Safari (9 am - 12 pm)",
            "ar": "سفاري الدراجات الرباعية — Quad Safari (9 am - 12 pm)",
            "ru": "Мото сафари (9am - 12 pm)",
            "de": "Quad-Safari (9 bis 12 Uhr)",
            "fr": "Quad Safari (9 am – 12 pm)",
            "zh": "四轮游猎 (上午9点至中午12点)",
        },
        "desc": {
            "en": "9 am - 12 pm. Are you attracted by the vast sandy expanses of the desert? Do you like extreme driving? Then this program is for you. An unforgettable 2-hour trip through the desert at the wheel of the quad bike will give an inexpressible thrill.",
            "ar": "9 am - 12 pm. هل تجذبك المساحات الرملية الواسعة في الصحراء وتحب القيادة الحماسية؟ هذا البرنامج مناسب لك؛ رحلة لمدة ساعتين عبر الصحراء على متن دراجة رباعية (quad bike) تمنحك إثارة لا توصف.",
            "ru": "9am - 12 pm. Вас привлекают огромные песчаные просторы пустыни и нравится экстремальное вождение? Эта программа для вас: двухчасовая поездка по пустыне за рулем квадроцикла подарит невыразимый трепет.",
            "de": "9 bis 12 Uhr. Sie werden von den weiten sandigen Weiten der Wüste angezogen und mögen extremes Fahren? Eine zweistündige Fahrt durch die Wüste mit dem Quad bereitet einen unbeschreiblichen Nervenkitzel.",
            "fr": "9 am – 12 pm. Attiré par les vastes étendues sablonneuses du désert et la conduite extrême ? Un voyage de deux heures à travers le désert au volant du quad procure un frisson indescriptible.",
            "zh": "上午9点至中午12点。您是否被一望无际的沙漠所吸引并喜欢极限驾驶？驾驶四轮车穿越沙漠两小时，带来难以言表的刺激。",
        },
    },
    {
        "id": "paradise-island",
        "category": "sea",
        "time": "9 am - 4:30 pm",
        "highlights": ["9 am - 4:30 pm", "Giftun Island & Snorkel", "Buffet Lunch"],
        "options": [],
        "title": {
            "en": "Paradise Island (9 am - 4:30 pm)",
            "ar": "جزيرة بارادايس — Paradise Island (9 am - 4:30 pm)",
            "ru": "Райский остров (9am - 4:30pm)",
            "de": "Paradise Island (9.00 - 16.30 Uhr)",
            "fr": "Île Paradisiaque (de 9h à 16h30)",
            "zh": "天堂岛 (上午9点至下午4:30)",
        },
        "desc": {
            "en": "9 am - 4:30 pm. Part of Giftun Island off the Hurghada coast; ecotourism destination bordered by virgin blue water and a white sand beach, with fine food, music, swimming and snorkeling in crystal clear water, dolphins, schools of colorful fish, and buffet lunch.",
            "ar": "9 am - 4:30 pm. جزء من جزيرة الجفتون قبالة ساحل الغردقة؛ وجهة سياحة بيئية بمياه زرقاء نقية وشاطئ رملي أبيض، مع طعام وموسيقى، والسباحة والسنوركلينج في مياه صافية، ومشاهدة الدلافين وأسراب الأسماك الملونة، وبوفيه غداء.",
            "ru": "9am - 4:30pm. Часть острова Гифтун у побережья Хургады; экотуризм, чистая голубая вода и белый песчаный пляж, еда, музыка, купание и снорклинг в прозрачной воде, дельфины, стаи разноцветных рыб и обед «шведский стол».",
            "de": "9.00 - 16.30 Uhr. Teil der Giftun-Insel vor der Küste von Hurghada; Ökotourismus mit klarem blauem Wasser und weißem Sandstrand, Essen, Musik, Schwimmen und Schnorcheln, Delfine, bunte Fischschwärme und Mittagsbuffet.",
            "fr": "De 9h à 16h30. Partie de l'île Giftoun au large d'Hurghada ; écotourisme avec eau bleue vierge et plage de sable blanc, repas, musique, baignade et snorkeling dans une eau cristalline, dauphins, poissons colorés et déjeuner buffet.",
            "zh": "上午9点至下午4:30。赫尔格达海岸外吉夫顿岛的一部分；拥有原始蓝水和白沙滩的生态旅游胜地，含美食、音乐、清澈海水游泳浮潜、海豚、彩色鱼群及自助午餐。",
        },
    },
    {
        "id": "dolphin-house",
        "category": "sea",
        "time": "9 am - 4:30 pm",
        "highlights": ["9 am - 4:30 pm", "1.5h Trip • 90% Chance • 3 Stops", "Extra Fee 5$"],
        "options": [
            "Standard Trip (1.5h Sea Trip + 3 Stops + Open Buffet Lunch & Non-Alcoholic Drinks)",
            "Extra Fee 5 $ (WiFi, Oriental Show, Massage Session, Seafood Lunch, Water Sport)",
        ],
        "title": {
            "en": "Dolphin House (9 am - 4:30 pm)",
            "ar": "بيت الدولفين — Dolphin House (9 am - 4:30 pm)",
            "ru": "Дом дельфинов (9am - 4:30pm)",
            "de": "Dolphine House (9 Uhr - 4:30 Uhr)",
            "fr": "Maison des Dauphins (de 9h à 16h30)",
            "zh": "海豚屋 (上午9点至下午4:30)",
        },
        "desc": {
            "en": "9 am - 4:30 pm. Sea trip to Dolphin House lasts 1.5 hours with a 90% chance weather permitting to meet dolphins in their natural habitat and swim or play with them. Ideal for snorkeling with coral and exotic fish, three stops, and lunch on board (open buffet and non-alcoholic drinks). Extra fee 5 $ for WiFi, oriental show, massage session, seafood lunch, and water sport.",
            "ar": "9 am - 4:30 pm. الرحلة البحرية إلى بيت الدولفين تستغرق 1.5 ساعة مع احتمال 90% حسب حالة الطقس لمشاهدة الدلافين في بيئتها الطبيعية والسباحة أو اللعب معها. مناسبة للسنوركلينج مع المرجان والأسماك الاستوائية، 3 وقفات، وغداء على متن المركب (بوفيه مفتوح ومشروبات غير كحولية). رسوم إضافية 5$ للواي فاي والعرض الشرقي وجلسة المساج وغداء المأكولات البحرية والرياضات المائية.",
            "ru": "9am - 4:30pm. Морская прогулка до Дома дельфинов длится 1,5 часа, вероятность встречи около 90% при подходящей погоде, можно поплавать и поиграть с дельфинами в естественной среде. Три остановки для снорклинга среди кораллов и экзотических рыб, обед на борту (открытый буфет и безалкогольные напитки). Доплата 5$ за WIFI, восточное шоу, сеанс массажа, обед из морепродуктов и водные виды спорта.",
            "de": "9 Uhr - 4:30 Uhr. Bootsfahrt zum Dolphin House dauert 1,5 Stunden, ca. 90% Chance je nach Wetter, Delfine im natürlichen Lebensraum zu treffen und mit ihnen zu schwimmen/spielen. Drei Stopps zum Schnorcheln bei Korallen und exotischen Fischen, Mittagessen an Bord (offenes Buffet und alkoholfreie Getränke). Aufpreis 5$ für WLAN, Oriental-Show, Massage, Meeresfrüchte-Mittagessen und Wassersport.",
            "fr": "De 9h à 16h30. Excursion en mer jusqu'à la Maison des Dauphins d'1h30 avec 90% de chances selon la météo de rencontrer les dauphins dans leur habitat naturel et nager/jouer avec eux. Trois arrêts snorkeling parmi coraux et poissons exotiques, déjeuner à bord (buffet ouvert et boissons non alcoolisées). Supplément de 5$ pour WiFi, spectacle oriental, séance de massage, déjeuner fruits de mer et sports nautiques.",
            "zh": "上午9点至下午4:30。前往海豚屋的海上航程1.5小时，天气允许时约90%概率在自然栖息地遇见海豚并一起游泳或玩耍。适合浮潜欣赏珊瑚与热带鱼，停靠三站，船上午餐（开放式自助餐与无酒精饮品）。另付5美元可享WiFi、东方表演、按摩、海鲜午餐及水上运动。",
        },
    },
    {
        "id": "diving-trip",
        "category": "diving",
        "time": "9 am - 4:30 pm",
        "highlights": ["9 am - 4:30 pm", "2 Dives up to 10m + Lunch", "VIP +20$ • S / D"],
        "options": [
            "S - Single (2 Dives up to 10m + Lunch & Drinks)",
            "D - Double (2 Dives up to 10m + Lunch & Drinks)",
            "VIP Diving (Extra 20 $)",
            "Diving Course (Ask for Course Cost)",
        ],
        "title": {
            "en": "Diving Trip (9 am - 4:30 pm)",
            "ar": "رحلة الغوص — Diving Trip (9 am - 4:30 pm)",
            "ru": "Дайвинг (9am - 4:30pm)",
            "de": "Tauchreise (9.00 - 16.30 Uhr)",
            "fr": "Sortie plongée (9h - 16h30)",
            "zh": "潜水之旅 (上午9点至下午4:30)",
        },
        "desc": {
            "en": "9 am - 4:30 pm. Without any experience and idea of what scuba gear is, you can dive to a depth of 10 m hand in hand with an experienced instructor. 2 dives, lunch, and drinks included. Also you can order a diving course (ask for course cost). VIP diving extra 20 $. S - Single, D - Double.",
            "ar": "9 am - 4:30 pm. دون أي خبرة سابقة أو معرفة بمعدات الغوص، يمكنك الغوص حتى عمق 10 أمتار يداً بيد مع مدرب خبير. تشمل غطستين وغداء ومشروبات. كما يمكنك طلب دورة غوص (استفسر عن تكلفة الدورة). الغوص VIP رسوم إضافية 20$. S مفرد، D مزدوج.",
            "ru": "9am - 4:30pm. Без опыта и понимания снаряжения можно погрузиться на глубину до 10 м рука об руку с опытным инструктором. 2 погружения, обед и напитки включены. Также можно заказать курс дайвинга (уточняйте стоимость). VIP дайвинг дополнительно 20$. S - Single, D - Double.",
            "de": "9.00 - 16.30 Uhr. Ohne Vorkenntnisse oder Vorstellung von Tauchausrüstung bis zu 10 m Tiefe Hand in Hand mit einem erfahrenen Tauchlehrer tauchen. 2 Tauchgänge, Mittagessen und Getränke inklusive. Tauchkurs buchbar (Kosten erfragen). VIP-Tauchen extra 20$. S - Single, D - Double.",
            "fr": "De 9h à 16h30. Sans aucune expérience ni idée de l'équipement de plongée, plongez jusqu'à 10 m main dans la main avec un instructeur expérimenté. 2 plongées, déjeuner et boissons compris. Cours de plongée disponible (demander le coût). Plongée VIP supplément 20$. S - Single, D - Double.",
            "zh": "上午9点至下午4:30。无需任何经验或潜水装备概念，在经验丰富教练带领下手牵手下潜至10米深度。含2次潜水、午餐及饮料，也可预订潜水课程（费用请咨询）。VIP潜水另加20美元。S-单人，D-双人。",
        },
    },
    {
        "id": "super-safari",
        "category": "safari",
        "time": "11:30 am - 7 pm",
        "highlights": ["11:30 am - 7 pm", "40m Quad + 20m Spider + Jeep", "Camel, Dinner, Show & Telescope"],
        "options": [],
        "title": {
            "en": "Super Safari (11:30 am - 7 pm)",
            "ar": "سوبر سفاري — Super Safari (11:30 am - 7 pm)",
            "ru": "Супер сафари (11:30am - 7pm)",
            "de": "Super Safari (11:30 Uhr bis 19:00 Uhr)",
            "fr": "Super Safari (11h30 – 19h)",
            "zh": "超级野生动物园 (上午11:30 - 晚上7点)",
        },
        "desc": {
            "en": "11:30 am - 7 pm. 40 min ride on quad bike along the Arabian Desert and 20 min ride on Spider car, after that travel by jeep to the Bedouin village. Includes camel riding, excursion to the terrarium, sunset in the desert, dinner, oriental show, and watching the starry sky with a telescope.",
            "ar": "11:30 am - 7 pm. جولة 40 دقيقة بدراجة رباعية في الصحراء العربية و20 دقيقة بسيارة سبايدر، ثم الانتقال بالجيب إلى القرية البدوية. تشمل ركوب الجمال وجولة في بيت الزواحف (terrarium) وغروب الشمس في الصحراء والعشاء والعرض الشرقي ومشاهدة السماء المرصعة بالنجوم بالتلسكوب.",
            "ru": "11:30am - 7pm. Катание на квадроцикле 40 мин по Аравийской пустыне и 20 мин на багги Spider, затем поездка на джипе в деревню бедуинов. Включает катание на верблюдах, экскурсию в террариум, закат в пустыне, ужин, восточное шоу и наблюдение звездного неба в телескоп.",
            "de": "11:30 Uhr bis 19:00 Uhr. 40 Min. Quadfahrt durch die Arabische Wüste und 20 Min. Spider-Auto, danach mit dem Jeep ins Beduinendorf. Beinhaltet Kamelreiten, Ausflug zum Terrarium, Sonnenuntergang in der Wüste, Abendessen, Oriental-Show und Sternenhimmel mit Teleskop.",
            "fr": "De 11h30 à 19h. 40 min en quad dans le désert d'Arabie et 20 min en voiture Spider, puis trajet en jeep jusqu'au village bédouin. Comprend balade à dos de chameau, excursion au terrarium, coucher de soleil dans le désert, dîner, spectacle oriental et observation du ciel étoilé au télescope.",
            "zh": "上午11:30至晚上7点。沿阿拉伯沙漠骑四轮摩托车40分钟、蜘蛛车20分钟，随后乘吉普车前往贝都因村庄。行程包括骑骆驼、参观爬行动物馆/玻璃容器展区、沙漠日落、晚餐、东方表演及望远镜观星。",
        },
    },
    {
        "id": "orange-bay",
        "category": "sea",
        "time": "9 am - 4:30 pm",
        "highlights": ["9 am - 4:30 pm", "Transfer & Island Lunch", "Snorkel Gear & Soft Drinks"],
        "options": [],
        "title": {
            "en": "Orange Bay (9 am - 4:30 pm)",
            "ar": "أورانج باي — Orange Bay (9 am - 4:30 pm)",
            "ru": "Оранжевая бухта (9 am - 4:30 pm)",
            "de": "Orange Bay (9.00 - 16.30 Uhr)",
            "fr": "Baie d'Orange (de 9h à 16h30)",
            "zh": "橙子湾 (上午9点至下午4:30)",
        },
        "desc": {
            "en": "9 am - 4:30 pm. Relax and unwind on the beach, sunbathing, or massage; protected pool for snorkeling, scuba diving and entertainment; children's playground; ideal for kite surfing; orange sunset reflected in the sea (includes transfer, lunch on island, snorkeling equipment, soft drinks on yacht and on island with lunch).",
            "ar": "9 am - 4:30 pm. استرخاء على الشاطئ أو حمام شمس أو مساج؛ منطقة محمية للسنوركلينج والغوص والترفيه؛ منطقة لعب للأطفال؛ مثالية لركوب الأمواج بالطائرة الورقية؛ غروب برتقالي منعكس في البحر (تشمل الانتقالات والغداء على الجزيرة ومعدات السنوركلينج والمشروبات الغازية على اليخت وعلى الجزيرة مع الغداء).",
            "ru": "9 am - 4:30 pm. Отдых на пляже, солнечные ванны или массаж; защищенная зона для снорклинга, дайвинга и развлечений; детская площадка; подходит для кайтсерфинга; оранжевый закат в море (включает трансфер, обед на острове, снаряжение для снорклинга и безалкогольные напитки на яхте и на острове с обедом).",
            "de": "9.00 - 16.30 Uhr. Entspannen am Strand, Sonnenbaden oder Massage; geschützter Bereich zum Schnorcheln, Tauchen und Unterhaltung; Kinderspielplatz; ideal für Kitesurfen; oranger Sonnenuntergang im Meer (inklusive Transfer, Mittagessen auf der Insel, Schnorchelausrüstung, alkoholfreie Getränke auf Yacht und Insel beim Mittagessen).",
            "fr": "De 9h à 16h30. Détente sur la plage, bain de soleil ou massage ; zone protégée pour snorkeling, plongée et divertissements ; aire de jeux pour enfants ; idéal pour le kite surf ; coucher de soleil orange reflété dans la mer (transfert, déjeuner sur l'île, équipement snorkeling, boissons non alcoolisées sur le yacht et sur l'île avec le déjeuner).",
            "zh": "上午9点至下午4:30。海滩放松、日光浴或按摩；浮潜、深潜及娱乐海域；儿童游乐场；适合风筝冲浪；海上橙色日落（含接送、岛上午餐、浮潜装备，以及游艇和岛上用餐时的软饮）。",
        },
    },
    {
        "id": "private-boat",
        "category": "sea",
        "time": "9 am - 4:30 pm",
        "highlights": ["9 am - 4:30 pm", "Choose 3 of 5 Activities", "Equipment, Lunch & Soft Drinks"],
        "options": [
            "Choose 3 of 5 Activities (Snorkeling, Diving, Fishing, Giftun Island, Dolphin House)",
            "All Day Private Boat (Equipment + Lunch on Yacht + Soft Drinks)",
        ],
        "title": {
            "en": "Private Boat (9 am - 4:30 pm)",
            "ar": "مركب خاص — Private Boat (9 am - 4:30 pm)",
            "ru": "Индивидуальная яхта (9am - 4:30pm)",
            "de": "Privates Boot (9.00 - 16.30 Uhr)",
            "fr": "Bateau privé (de 9h à 16h30)",
            "zh": "私人游船 (上午9点至下午4:30)",
        },
        "desc": {
            "en": "9 am - 4:30 pm. Enjoy with your family or friends all day on a private boat; make your own program and choose 3 activities from 5 between (Snorkeling, diving, fishing, Giftun island, and dolphin house) including equipment + lunch on yacht + soft drinks.",
            "ar": "9 am - 4:30 pm. استمتع مع العائلة أو الأصدقاء طوال اليوم على مركب خاص؛ صمم برنامجك واختر 3 أنشطة من بين 5 (السنوركلينج، الغوص، الصيد، جزيرة الجفتون، وبيت الدولفين) شاملة المعدات + الغداء على اليخت + المشروبات الغازية.",
            "ru": "9am - 4:30pm. Проведите весь день с семьей или друзьями на частной лодке; составьте свою программу и выберите 3 активности из 5 (снорклинг, дайвинг, рыбалка, остров Гифтун и дом дельфинов), включая снаряжение + обед на яхте + безалкогольные напитки.",
            "de": "9.00 - 16.30 Uhr. Genießen Sie den ganzen Tag mit Familie oder Freunden auf einem privaten Boot; erstellen Sie Ihr eigenes Programm und wählen Sie 3 Aktivitäten von 5 zwischen (Schnorcheln, Tauchen, Angeln, Insel Giftun und Delfin) inklusive Ausrüstung + Mittagessen auf der Yacht + alkoholfreie Getränke.",
            "fr": "De 9h à 16h30. Profitez en famille ou entre amis toute la journée sur un bateau privé ; créez votre propre programme et choisissez 3 activités parmi 5 entre (Snorkeling, plongée, pêche, île Giftoun et maison des dauphins) équipement compris + déjeuner sur yacht + boissons non alcoolisées.",
            "zh": "上午9点至下午4:30。与家人或朋友全天畅享私人游船；自定行程并从5项中选择3项（浮潜、潜水、钓鱼、吉夫顿岛、海豚屋），含装备 + 游艇午餐 + 软饮。",
        },
    },
    {
        "id": "grand-aquarium",
        "category": "family",
        "time": "10 am - 12 am",
        "highlights": ["10 am - 12 am", "1,200 Species • 3,500 m3", "Aquarium & Zoo"],
        "options": [],
        "title": {
            "en": "Grand Aquarium (10 am - 12 am)",
            "ar": "جراند أكواريوم — Grand Aquarium (10 am - 12 am)",
            "ru": "Гранд аквариум (10am - 12am)",
            "de": "Grand Aquarium (10 Uhr - 12 Uhr)",
            "fr": "Grand Aquarium (de 10h à 12h)",
            "zh": "大水族馆 (上午10点至12点)",
        },
        "desc": {
            "en": "10 am - 12 am. The Red Sea in Glass; public aquarium & zoo in Hurghada housing more than 100 animals representing 1,200 species in 1 million US gallons (3,500 m3) of marine and fresh water, opened in 2015.",
            "ar": "10 am - 12 am. «البحر الأحمر خلف الزجاج»؛ أكواريوم وحديقة حيوان عامة في الغردقة تضم أكثر من 100 حيوان تمثل 1,200 نوع في مليون جالون أمريكي (3,500 م³) من المياه المالحة والعذبة، افتُتح عام 2015.",
            "ru": "10am - 12am. «Красное море в стекле» — публичный аквариум и зоопарк в Хургаде, открытый в 2015 году; более 100 животных и 1 200 видов в 3 500 м3 морской и пресной воды.",
            "de": "10 Uhr - 12 Uhr. Das Rote Meer im Glas; öffentliches Aquarium & Zoo in Hurghada (eröffnet 2015) mit über 100 Tieren und 1.200 Arten in 3.500 m3 Meer- und Süßwasser.",
            "fr": "De 10h à 12h. La Mer Rouge en verre ; aquarium et zoo publics à Hurghada (ouvert en 2015) abritant plus de 100 animaux et 1 200 espèces dans 3 500 m3 d'eau marine et douce.",
            "zh": "上午10点至12点。“玻璃中的红海”，2015年开业的赫尔格达公共水族馆与动物园，在3,500立方米海水与淡水中饲养逾100种动物、代表1,200个物种。",
        },
    },
    {
        "id": "pirates-journey",
        "category": "sea",
        "time": "9 am - 3 pm",
        "highlights": ["9 am - 3 pm", "Masks, Fins & Massage", "Seafood Buffet & Drinks"],
        "options": [],
        "title": {
            "en": "The Pirates Journey (9 am - 3 pm)",
            "ar": "رحلة القراصنة — The Pirates Journey (9 am - 3 pm)",
            "ru": "Пиратская яхта (9am - 3pm)",
            "de": "Die Piratenreise (9 bis 15 Uhr)",
            "fr": "Le voyage des pirates (de 9h à 15h)",
            "zh": "海盗之旅 (上午9点至下午3点)",
        },
        "desc": {
            "en": "9 am - 3 pm. Boat trip on a pirate yacht with stops for snorkeling (masks and fins included in the price), great lunch with seafood open buffet and non-alcoholic drinks (jumbo shrimp, calamari, fish, rice with shrimp, oven potato, three kinds of salads, fruit), and a massage session included.",
            "ar": "9 am - 3 pm. رحلة بحرية على يخت القراصنة مع وقفات للسنوركلينج (الأقنعة والزعانف مشمولة في السعر)، وغداء بوفيه مفتوح للمأكولات البحرية ومشروبات غير كحولية (جمبري جامبو، كاليماري، سمك، أرز بالجمبري، بطاطس بالفرن، ثلاثة أنواع سلطات، فاكهة)، مع جلسة مساج مشمولة.",
            "ru": "9am - 3pm. Морская прогулка на пиратской яхте с остановками для снорклинга (маски и ласты включены в стоимость), обедом «шведский стол» из морепродуктов и безалкогольными напитками (креветки, кальмары, рыба, рис с креветками, картофель, три вида салатов, фрукты) и сеансом массажа.",
            "de": "9 bis 15 Uhr. Bootsfahrt auf einer Piratenyacht mit Schnorchelstopps (Masken und Flossen inklusive), Mittagessen mit Meeresfrüchte-Buffet und alkoholfreien Getränken (Jumbo-Garnelen, Calamari, Fisch, Reis mit Garnelen, Ofenkartoffeln, drei Salate, Obst) und Massage inklusive.",
            "fr": "De 9h à 15h. Promenade en bateau sur un yacht pirate avec arrêts snorkeling (masques et palmes inclus), déjeuner buffet ouvert de fruits de mer et boissons non alcoolisées (crevettes géantes, calamars, poisson, riz aux crevettes, pomme de terre au four, trois salades, fruits) et séance de massage incluse.",
            "zh": "上午9点至下午3点。乘坐海盗游艇出海，含浮潜停靠点（面镜与脚蹼含在价格内）、海鲜自助午餐及无酒精饮品（大虾、鱿鱼、鱼、虾仁饭、烤土豆、三种沙拉、水果），并包含按摩疗程。",
        },
    },
    {
        "id": "sindbad-submarine",
        "category": "diving",
        "time": "Submarine Trip",
        "highlights": ["Real-Life Aquarium", "Coral & Fish View", "No Getting Wet"],
        "options": [],
        "title": {
            "en": "Sindbad Submarine",
            "ar": "غواصة سندباد — Sindbad Submarine",
            "ru": "Подводная лодка Синдбад",
            "de": "Sindbad U-Boot",
            "fr": "Sous-marin Sindbad",
            "zh": "辛巴达潜艇",
        },
        "desc": {
            "en": "The perfect trip for little ones or people who don't like to get wet; enjoy viewing the beautiful coral and fish from behind a real-life aquarium.",
            "ar": "رحلة مثالية للأطفال الصغار أو لمن لا يحبون أن يبتلوا؛ استمتع بمشاهدة المرجان الجميل والأسماك من خلف أكواريوم حقيقي.",
            "ru": "Идеальная поездка для малышей или тех, кто не любит промокнуть; наслаждайтесь просмотром красивых кораллов и рыб из-за реального живого аквариума.",
            "de": "Die perfekte Reise für Kinder oder Menschen, die nicht gerne nass werden; bewundern Sie die schönen Korallen und Fische hinter einem echten Aquarium.",
            "fr": "Le voyage parfait pour les petits ou ceux qui n'aiment pas se mouiller ; admirez les magnifiques coraux et poissons derrière un véritable aquarium.",
            "zh": "非常适合小朋友或不喜欢弄湿的人；透过真实水族馆般的玻璃欣赏美丽的珊瑚与鱼类。",
        },
    },
    {
        "id": "jungle-aqua-park",
        "category": "family",
        "time": "10 am - 5 pm",
        "highlights": ["10 am - 5 pm", "35 Slides • 5 Pools (Heated)", "Lunch & Soft Drinks"],
        "options": [],
        "title": {
            "en": "Jungle Aqua Park (10 am - 5 pm)",
            "ar": "جانجل أكوا بارك — Jungle Aqua Park (10 am - 5 pm)",
            "ru": "Джангл аква парк (10am - 5pm)",
            "de": "Jungle Aqua Park (10 bis 17 Uhr)",
            "fr": "Parc aquatique Jungle (de 10h à 17h)",
            "zh": "丛林水上乐园 (上午10点至下午5点)",
        },
        "desc": {
            "en": "10 am - 5 pm. Modern water park in Hurghada with 35 slides for adults and children of different ages (including the youngest) and 5 pools (including heated pool). The tour includes lunch and soft drinks.",
            "ar": "10 am - 5 pm. أكوا بارك حديثة في الغردقة تضم 35 زحليقة للكبار والأطفال من مختلف الأعمار (حتى الصغار) و5 حمامات سباحة (بما في ذلك حمام مدفأ). تشمل الرحلة الغداء والمشروبات الغازية.",
            "ru": "10am - 5pm. Современный аквапарк в Хургаде: 35 горок для взрослых и детей разного возраста (включая самых маленьких) и 5 бассейнов (включая бассейн с подогревом). В тур включены обед и напитки.",
            "de": "10 bis 17 Uhr. Moderner Wasserpark in Hurghada mit 35 Rutschen für Erwachsene und Kinder verschiedenen Alters (auch für die Jüngsten) und 5 Pools (inklusive beheiztem Pool). Tour beinhaltet Mittagessen und alkoholfreie Getränke.",
            "fr": "De 10h à 17h. Parc aquatique moderne à Hurghada avec 35 toboggans pour adultes et enfants de tous âges (même les plus jeunes) et 5 piscines (dont piscine chauffée). La visite comprend déjeuner et boissons non alcoolisées.",
            "zh": "上午10点至下午5点。赫尔格达现代水上乐园，拥有35条滑道（适合成人及不同年龄段儿童，包括最小的孩子）和5个泳池（含恒温泳池）。行程包含午餐及软饮。",
        },
    },
    {
        "id": "dolphin-show",
        "category": "family",
        "time": "Dolphin Show",
        "highlights": ["Dolphin Show", "5m 45$ • 10m 55$ • 20m 80$", "Swim Option"],
        "options": [
            "Dolphin Show",
            "Swimming with Dolphins — 5 mins (45 $)",
            "Swimming with Dolphins — 10 mins (55 $)",
            "Swimming with Dolphins — 20 mins (80 $)",
        ],
        "title": {
            "en": "Dolphin Show",
            "ar": "عرض الدولفين — Dolphin Show",
            "ru": "Дельфинарий",
            "de": "Delfin Show",
            "fr": "Spectacle de dauphins",
            "zh": "海豚表演",
        },
        "desc": {
            "en": "Experience a dolphin show with the option to swim with dolphins: 5 mins 45 $, 10 mins 55 $, and 20 mins 80 $.",
            "ar": "استمتع بعرض الدولفين مع إمكانية السباحة مع الدلافين: 5 دقائق بـ 45$، 10 دقائق بـ 55$، و20 دقيقة بـ 80$.",
            "ru": "Выступление с дельфинами и возможность поплавать с дельфином: 5 минут 45$, 10 минут 55$, 20 минут 80$.",
            "de": "Delfin-Show mit der Möglichkeit zum Schwimmen mit Delfinen: 5 Min. 45$, 10 Min. 55$ und 20 Min. 80$.",
            "fr": "Spectacle de dauphins avec possibilité de nager avec les dauphins : 5 min 45$, 10 min 55$ et 20 min 80$.",
            "zh": "海豚表演及与海豚共游选项：5分钟 45美元，10分钟 55美元，20分钟 80美元。",
        },
    },
    {
        "id": "parasailing",
        "category": "sea",
        "time": "1 Hour (1 pm - 2 pm)",
        "highlights": ["1 Hour (1 pm - 2 pm)", "1 or 2 People", "All Ages"],
        "options": ["1 Person", "2 People"],
        "title": {
            "en": "Parasailing (1 Hour / 1 pm - 2 pm)",
            "ar": "باراسيلينج — Parasailing (1 Hour / 1 pm - 2 pm)",
            "ru": "Парасейлинг (1pm - 2pm)",
            "de": "Parasailing (13.00 bis 14.00 Uhr)",
            "fr": "Parachute ascensionnel (1 heure)",
            "zh": "帆伞运动 (1小时 / 下午1点 - 2点)",
        },
        "desc": {
            "en": "1 Hour (1 pm - 2 pm). A person or two people tied to a parachute towed behind a boat over the Red Sea; available for everyone at any age with a bird's-eye view.",
            "ar": "ساعة واحدة (1 pm - 2 pm). شخص أو شخصان مربوطان بمظلة تُسحب خلف قارب فوق البحر الأحمر؛ متاح للجميع في أي عمر مع إطلالة من الأعلى.",
            "ru": "1pm - 2pm. Один или два человека на парашюте буксируются за лодкой над Красным морем; доступно в любом возрасте с высоты птичьего полета.",
            "de": "13.00 bis 14.00 Uhr. Eine oder zwei Personen an einem Fallschirm hinter einem Boot über dem Roten Meer; für jedes Alter mit Vogelperspektive.",
            "fr": "1 heure (13h-14h). Une ou deux personnes attachées à un parachute remorqué derrière un bateau au-dessus de la mer Rouge ; accessible à tout âge avec vue à vol d'oiseau.",
            "zh": "1小时（下午1点至2点）。一至两人系在降落伞上由船只拖曳飞越红海；适合任何年龄段，俯瞰红海风光。",
        },
    },
    {
        "id": "fishing-trip",
        "category": "sea",
        "time": "9 am - 4:30 pm",
        "highlights": ["9 am - 4:30 pm", "2 Stops (45 min/stop)", "Equipment, Lunch & Soft Drinks"],
        "options": [],
        "title": {
            "en": "Fishing (9 am - 4:30 pm)",
            "ar": "الصيد — Fishing (9 am - 4:30 pm)",
            "ru": "Рыбалка (9am - 4:30pm)",
            "de": "Angeln (9.00 - 16.30 Uhr)",
            "fr": "Pêche (de 9h à 16h30)",
            "zh": "钓鱼 (上午9点至下午4:30)",
        },
        "desc": {
            "en": "9 am - 4:30 pm. 2 stops for fishing (45 min/stop) at different places, including equipment + lunch on yacht + soft drinks.",
            "ar": "9 am - 4:30 pm. وقفتان للصيد (45 دقيقة لكل وقفة) في أماكن مختلفة، شاملة المعدات + الغداء على اليخت + المشروبات الغازية.",
            "ru": "9am - 4:30pm. 2 остановки для рыбалки (45 мин/остановка) в разных местах, включая снаряжение + обед на яхте + безалкогольные напитки.",
            "de": "9.00 - 16.30 Uhr. 2 Stopps zum Angeln (45 Min./Stopp) an verschiedenen Orten, inklusive Ausrüstung + Mittagessen auf der Yacht + alkoholfreie Getränke.",
            "fr": "De 9h à 16h30. 2 arrêts pour la pêche (45 min/arrêt) à différents endroits, équipement compris + déjeuner sur le yacht + boissons non alcoolisées.",
            "zh": "上午9点至下午4:30。在不同地点进行2次钓鱼停靠（每次45分钟），含装备 + 游艇午餐 + 软饮。",
        },
    },
    {
        "id": "semi-submarine",
        "category": "diving",
        "time": "2 hours",
        "highlights": ["2 hours", "Glass Keel & Coral Reef", "30 Min Snorkeling"],
        "options": [],
        "title": {
            "en": "Semi Submarine (2 hours)",
            "ar": "شبه غواصة — Semi Submarine (2 hours)",
            "ru": "Батискаф (2 часа)",
            "de": "Semi U-Boot (2 Stunden)",
            "fr": "Semi sous-marin (2 heures)",
            "zh": "半潜艇 (2小时)",
        },
        "desc": {
            "en": "2 hours. A boat with a glass keel for those who cannot swim but still want to get acquainted with the underwater world of the Red Sea; route alongside a magnificent coral reef plus snorkeling for half an hour.",
            "ar": "ساعتان (2 hours). قارب بقاع زجاجي لمن لا يجيدون السباحة ويرغبون في التعرف على عالم البحر الأحمر تحت الماء؛ مسار بمحاذاة شعب مرجانية رائعة بالإضافة إلى سنوركلينج لمدة نصف ساعة.",
            "ru": "2 часа. Судно со стеклянным дном для тех, кто не умеет плавать, но хочет познакомиться с подводным миром Красного моря; маршрут вдоль кораллового рифа плюс снорклинг полчаса.",
            "de": "2 Stunden. Ein Boot mit Glaskiel für diejenigen, die nicht schwimmen können, aber die Unterwasserwelt des Roten Meeres kennenlernen möchten; Route entlang eines Korallenriffs plus Schnorcheln für eine halbe Stunde.",
            "fr": "2 heures. Un bateau à quille en verre pour ceux qui ne savent pas nager mais souhaitent découvrir le monde sous-marin de la mer Rouge ; itinéraire le long d'un récif corallien plus snorkeling d'une demi-heure.",
            "zh": "2小时。玻璃龙骨船，适合不会游泳但想了解红海海底世界的人；路线沿着壮丽的珊瑚礁，外加半小时浮潜。",
        },
    },
    {
        "id": "horse-riding",
        "category": "safari",
        "time": "2 H",
        "highlights": ["2 H", "Arabian Cross Horses", "Beginners, Pros & Ponies"],
        "options": [],
        "title": {
            "en": "Horse Riding (2 H)",
            "ar": "ركوب الخيل — Horse Riding (2 H)",
            "ru": "Катание на лошадях (2Н)",
            "de": "Reiten (2H)",
            "fr": "Équitation (2 heures)",
            "zh": "骑马 (2小时 — 2H)",
        },
        "desc": {
            "en": "2 H. Riding Arabian Cross horses in the eastern desert scenery; horses for all levels from complete beginners to professional riders, plus child-friendly ponies.",
            "ar": "ساعتان (2 H). ركوب خيول هجين عربي وسط مناظر الصحراء الشرقية؛ خيول لجميع المستويات من المبتدئين تماماً إلى الفرسان المحترفين، بالإضافة إلى مهور مناسبة للأطفال.",
            "ru": "2Н. Катание на лошадях арабской помеси среди пейзажей Восточной пустыни; лошади для всех уровней от новичков до профессионалов, а также пони для детей.",
            "de": "2H. Reiten auf Arabian-Cross-Pferden in der Ostwüste; Pferde für alle Niveaus vom Anfänger bis zum Profi sowie kinderfreundliche Ponys.",
            "fr": "2 heures. Balade à cheval (Arabian Cross) dans les paysages du désert oriental ; chevaux pour tous niveaux des débutants aux cavaliers professionnels, plus poneys adaptés aux enfants.",
            "zh": "2小时。在东部沙漠风光中骑乘阿拉伯混血马；提供适合从初学者到专业骑手各级别的马匹，并有适合儿童的小马。",
        },
    },
    {
        "id": "luxor",
        "category": "history",
        "time": "Day Trip",
        "highlights": ["Program 1 & Program 2", "Karnak, Hatshepsut & Nile", "Lunch & Transfer"],
        "options": [
            "Program 1: Valley of the Kings, Hatshepsut, Karnak temples, Colossi of Memnon, City tour, Nile trip, Lunch, Transfer",
            "Program 2: Hatshepsut, Karnak temples, Colossi of Memnon, City tour, Nile trip, Lunch, Transfer",
        ],
        "title": {
            "en": "Luxor Trip",
            "ar": "رحلة الأقصر — Luxor Trip",
            "ru": "Луксор Поездка",
            "de": "Luxor-Reise",
            "fr": "Voyage à Louxor",
            "zh": "卢克索之旅",
        },
        "desc": {
            "en": "Program 1: Valley of the Kings, Hatshepsut, Karnak temples, Colossi of Memnon, city tour, Nile trip, lunch, transfer. Program 2: Hatshepsut, Karnak temples, Colossi of Memnon, city tour, Nile trip, lunch, transfer.",
            "ar": "البرنامج 1: وادي الملوك، حتشبسوت، معابد الكرنك، تمثالا ممنون، جولة في المدينة، رحلة النيل، الغداء، والانتقالات. البرنامج 2: حتشبسوت، معابد الكرنك، تمثالا ممنون، جولة في المدينة، رحلة النيل، الغداء، والانتقالات.",
            "ru": "Программа 1: Долина царей, Хатшепсут, храмы Карнака, колоссы Мемнона, экскурсия по городу, поездка по Нилу, обед, трансфер. Программа 2: Хатшепсут, храмы Карнака, колоссы Мемнона, экскурсия по городу, поездка по Нилу, обед, трансфер.",
            "de": "Programm 1: Tal der Könige, Hatschepsut, Karnak-Tempel, Memnonkolosse, Stadtrundfahrt, Nilfahrt, Mittagessen, Transfer. Programm 2: Hatschepsut, Karnak-Tempel, Memnonkolosse, Stadtrundfahrt, Nilfahrt, Mittagessen, Transfer.",
            "fr": "Programme 1 : Vallée des rois, Hatchepsout, temples de Karnak, colosses de Memnon, visite de la ville, excursion sur le Nil, déjeuner, transfert. Programme 2 : Hatchepsout, temples de Karnak, colosses de Memnon, visite de la ville, excursion sur le Nil, déjeuner, transfert.",
            "zh": "项目1：帝王谷、哈特谢普苏特、卡纳克神庙、门农巨像、城市游览、尼罗河之旅、午餐、接送。项目2：哈特谢普苏特、卡纳克神庙、门农巨像、城市游览、尼罗河之旅、午餐、接送。",
        },
    },
    {
        "id": "cairo",
        "category": "history",
        "time": "Day Trip",
        "highlights": ["Pyramids & Sphinx", "Egyptian Museum", "City Tour, Lunch & Transfer"],
        "options": [],
        "title": {
            "en": "Cairo Trip",
            "ar": "رحلة القاهرة — Cairo Trip",
            "ru": "Каир поездка",
            "de": "Kairo Reise",
            "fr": "Voyage au Caire",
            "zh": "开罗旅行",
        },
        "desc": {
            "en": "Visiting The Pyramids, Sphinx, The Egyptian Museum, lunch, city tour, and transfer.",
            "ar": "زيارة الأهرامات، أبو الهول، المتحف المصري، الغداء، جولة في المدينة، والانتقالات.",
            "ru": "Посещение пирамид, сфинкса, египетского музея, обед, экскурсия по городу и трансфер.",
            "de": "Besuch der Pyramiden, der Sphinx, des Ägyptischen Museums, Mittagessen, Stadtrundfahrt und Transfer.",
            "fr": "Visite des pyramides, du Sphinx, du musée égyptien, déjeuner, visite de la ville et transfert.",
            "zh": "参观金字塔、狮身人面像、埃及博物馆、午餐、城市游览及接送。",
        },
    },
]


def init_db():
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        )
    """)
    cur.execute("""
        CREATE TABLE IF NOT EXISTS trips (
            id TEXT PRIMARY KEY,
            sort_order INTEGER NOT NULL,
            category TEXT NOT NULL,
            time_label TEXT NOT NULL,
            title_json TEXT NOT NULL,
            desc_json TEXT NOT NULL,
            highlights_json TEXT NOT NULL,
            options_json TEXT NOT NULL,
            images_json TEXT NOT NULL
        )
    """)
    cur.execute("""
        CREATE TABLE IF NOT EXISTS bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            trip_id TEXT NOT NULL,
            trip_title TEXT NOT NULL,
            selected_option TEXT,
            guest_name TEXT NOT NULL,
            trip_date TEXT NOT NULL,
            adults INTEGER NOT NULL,
            children INTEGER NOT NULL,
            hotel TEXT,
            created_at TEXT NOT NULL
        )
    """)

    cur.execute("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)", ("owner_phone", "+20 100 000 0000"))

    cur.execute("SELECT COUNT(*) FROM trips")
    if cur.fetchone()[0] == 0:
        for idx, t in enumerate(SEED_TRIPS):
            imgs = detect_trip_images(t["id"])
            cur.execute(
                """
                INSERT INTO trips (id, sort_order, category, time_label, title_json, desc_json, highlights_json, options_json, images_json)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    t["id"],
                    idx,
                    t["category"],
                    t["time"],
                    json.dumps(t["title"], ensure_ascii=False),
                    json.dumps(t["desc"], ensure_ascii=False),
                    json.dumps(t["highlights"], ensure_ascii=False),
                    json.dumps(t["options"], ensure_ascii=False),
                    json.dumps(imgs, ensure_ascii=False),
                ),
            )
    conn.commit()
    conn.close()


init_db()


def require_admin(authorization: Optional[str] = Header(default=None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Unauthorized")
    token = authorization.split(" ", 1)[1].strip()
    if token not in ACTIVE_TOKENS:
        raise HTTPException(status_code=401, detail="Invalid or expired session")
    return True


class LoginPayload(BaseModel):
    password: str


class ConfigPayload(BaseModel):
    owner_phone: str


class BookingPayload(BaseModel):
    trip_id: str
    trip_title: str
    selected_option: Optional[str] = ""
    guest_name: str
    trip_date: str
    adults: int = 1
    children: int = 0
    hotel: Optional[str] = ""


@app.post("/api/admin/login")
def admin_login(payload: LoginPayload):
    if not hmac.compare_digest(payload.password, ADMIN_PASSWORD):
        raise HTTPException(status_code=401, detail="Wrong admin password")
    token = secrets.token_urlsafe(32)
    ACTIVE_TOKENS.add(token)
    return {"token": token}


@app.get("/api/config")
def get_config():
    conn = get_db()
    row = conn.execute("SELECT value FROM settings WHERE key = 'owner_phone'").fetchone()
    conn.close()
    return {"owner_phone": row["value"] if row else "+20 100 000 0000"}


@app.put("/api/config")
def update_config(payload: ConfigPayload, _: bool = Depends(require_admin)):
    phone = payload.owner_phone.strip()
    if not phone:
        raise HTTPException(status_code=400, detail="Phone cannot be empty")
    conn = get_db()
    conn.execute("INSERT OR REPLACE INTO settings (key, value) VALUES ('owner_phone', ?)", (phone,))
    conn.commit()
    conn.close()
    return {"owner_phone": phone}


@app.get("/api/trips")
def list_trips():
    conn = get_db()
    rows = conn.execute("SELECT * FROM trips ORDER BY sort_order ASC").fetchall()
    conn.close()
    result = []
    for r in rows:
        imgs = json.loads(r["images_json"])
        if not imgs:
            imgs = detect_trip_images(r["id"])
        result.append({
            "id": r["id"],
            "category": r["category"],
            "time": r["time_label"],
            "title": json.loads(r["title_json"]),
            "desc": json.loads(r["desc_json"]),
            "highlights": json.loads(r["highlights_json"]),
            "options": json.loads(r["options_json"]),
            "images": imgs,
        })
    return {"trips": result}


@app.post("/api/trips/{trip_id}/photos")
async def upload_trip_photos(
    trip_id: str,
    files: List[UploadFile] = File(...),
    _: bool = Depends(require_admin),
):
    conn = get_db()
    row = conn.execute("SELECT id FROM trips WHERE id = ?", (trip_id,)).fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Trip not found")

    trip_dir = PUBLIC_DIR / "assets" / "trips" / trip_id
    trip_dir.mkdir(parents=True, exist_ok=True)
    for existing in trip_dir.iterdir():
        if existing.is_file():
            existing.unlink()

    saved_urls = []
    for idx, upload in enumerate(files, start=1):
        ext = Path(upload.filename or "photo.jpg").suffix.lower()
        if ext not in {".jpg", ".jpeg", ".png", ".webp"}:
            ext = ".jpg"
        dest = trip_dir / f"{idx}{ext}"
        content = await upload.read()
        dest.write_bytes(content)
        saved_urls.append(f"/assets/trips/{trip_id}/{idx}{ext}")

    conn.execute("UPDATE trips SET images_json = ? WHERE id = ?", (json.dumps(saved_urls), trip_id))
    conn.commit()
    conn.close()
    return {"images": saved_urls}


@app.post("/api/bookings")
def create_booking(payload: BookingPayload):
    conn = get_db()
    now = datetime.utcnow().isoformat(timespec="seconds") + "Z"
    cur = conn.execute(
        """
        INSERT INTO bookings (trip_id, trip_title, selected_option, guest_name, trip_date, adults, children, hotel, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            payload.trip_id,
            payload.trip_title,
            payload.selected_option or "",
            payload.guest_name.strip(),
            payload.trip_date,
            payload.adults,
            payload.children,
            payload.hotel or "",
            now,
        ),
    )
    booking_id = cur.lastrowid
    conn.commit()
    conn.close()
    return {"status": "saved", "booking_id": booking_id}


@app.get("/api/bookings")
def list_bookings(_: bool = Depends(require_admin)):
    conn = get_db()
    rows = conn.execute("SELECT * FROM bookings ORDER BY id DESC LIMIT 100").fetchall()
    conn.close()
    return {"bookings": [dict(r) for r in rows]}


app.mount("/", StaticFiles(directory=str(PUBLIC_DIR), html=True), name="public")
