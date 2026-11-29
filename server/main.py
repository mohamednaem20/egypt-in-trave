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
        "id": "orange-bay",
        "category": "sea",
        "time": "9 am - 4:30 pm",
        "highlights": ["$30 Adult • $15 Child", "9 am - 4:30 pm", "Red Sea Islands • Lunch & Snorkeling"],
        "options": ["Adult ($30) / Child 50% ($15) — Red Sea Islands Cruise"],
        "title": {
            "en": "Red Sea Islands — Orange Bay ($30)",
            "ar": "رحلات البحر والجزر — أورانج باي ($30)",
            "ru": "Острова Красного моря — Оранж Бэй ($30)",
            "de": "Rotes Meer Inseln — Orange Bay ($30)",
            "fr": "Îles de la Mer Rouge — Orange Bay ($30)",
            "zh": "红海岛屿 — 橙湾 ($30)",
        },
        "desc": {
            "en": "Full-day Red Sea Islands excursion (9 am - 4:30 pm). Sail to crystal-clear turquoise waters, enjoy white sandy beaches, two snorkeling stops among vibrant coral reefs, open buffet lunch & soft drinks on board. Adult: $30 | Child (50%): $15.",
            "ar": "رحلة بحرية متكاملة لجزر البحر الأحمر (9 ص - 4:30 م). استمتع بالمياه الفيروزية الصافية والشواطئ الرملية البيضاء، وقفتين سنوركلينج وسط الشعاب المرجانية، وبوفيه غداء ومشروبات على المركب. سعر الفرد: 30$ | الطفل بنص فرد: 15$.",
            "ru": "Морская прогулка на острова Красного моря (9:00 - 16:30). Бирюзовая вода, белый пляж, две остановки для снорклинга, обед «шведский стол» и напитки. Взрослый: 30$ | Ребенок (50%): 15$.",
            "de": "Ganztägiger Ausflug zu den Inseln des Roten Meeres (9:00 - 16:30). Türkisfarbenes Wasser, weißer Sandstrand, zwei Schnorchelstopps, Mittagsbuffet & Getränke. Erwachsene: 30$ | Kind (50%): 15$.",
            "fr": "Excursion d'une journée aux îles de la mer Rouge (9h - 16h30). Eau turquoise, plage de sable blanc, deux arrêts snorkeling, déjeuner buffet et boissons. Adulte : 30$ | Enfant (50%) : 15$.",
            "zh": "红海岛屿全日游（9:00 - 16:30）。畅游清澈碧海、白沙滩、两次浮潜及船上自助午餐与饮品。成人：$30 | 儿童半价：$15。",
        },
    },
    {
        "id": "paradise-island",
        "category": "sea",
        "time": "9 am - 4:30 pm",
        "highlights": ["$40 Adult • $20 Child", "9 am - 4:30 pm", "Giftun Island • Buffet Lunch"],
        "options": ["Adult ($40) / Child 50% ($20) — Paradise Island VIP"],
        "title": {
            "en": "Paradise Island ($40)",
            "ar": "جزيرة بارادايس — Paradise Island ($40)",
            "ru": "Райский остров — Paradise Island ($40)",
            "de": "Paradise Island ($40)",
            "fr": "Île Paradisiaque — Paradise Island ($40)",
            "zh": "天堂岛 — Paradise Island ($40)",
        },
        "desc": {
            "en": "9 am - 4:30 pm. Part of Giftun Island off the Hurghada coast; virgin blue water, white sand beach, music, snorkeling in crystal-clear reefs, and buffet lunch. Adult: $40 | Child (50%): $20.",
            "ar": "9 ص - 4:30 م. جزء من جزيرة الجفتون قبالة ساحل الغردقة؛ مياه زرقاء نقية وشاطئ رملي أبيض وموسيقى وسنوركلينج وبوفيه غداء فاخر. سعر الفرد: 40$ | الطفل بنص فرد: 20$.",
            "ru": "9:00 - 16:30. Часть острова Гифтун у побережья Хургады; чистая голубая вода, белый пляж, снорклинг и обед «шведский стол». Взрослый: 40$ | Ребенок (50%): 20$.",
            "de": "9:00 - 16:30. Teil der Giftun-Insel vor Hurghada; kristallklares Wasser, weißer Strand, Schnorcheln und Mittagsbuffet. Erwachsene: 40$ | Kind (50%): 20$.",
            "fr": "9h - 16h30. Partie de l'île Giftoun au large d'Hurghada ; eau cristalline, plage de sable blanc, snorkeling et déjeuner buffet. Adulte : 40$ | Enfant (50%) : 20$.",
            "zh": "9:00 - 16:30。赫尔格达吉夫顿岛秘境；原始蓝海、白沙滩、浮潜及自助午餐。成人：$40 | 儿童半价：$20。",
        },
    },
    {
        "id": "super-safari",
        "category": "safari",
        "time": "11:30 am - 7 pm",
        "highlights": ["$30 Adult • $15 Child", "11:30 am - 7 pm", "Quad + Spider + Jeep + Bedouin Dinner"],
        "options": ["Adult ($30) / Child 50% ($15) — Full Super Safari"],
        "title": {
            "en": "Desert Safari — Super Safari ($30)",
            "ar": "رحلة السفاري الكاملة — Super Safari ($30)",
            "ru": "Супер сафари ($30)",
            "de": "Super Safari ($30)",
            "fr": "Super Safari Désert ($30)",
            "zh": "超级沙漠越野 ($30)",
        },
        "desc": {
            "en": "11:30 am - 7 pm. 40 min quad bike + 20 min spider car + 4x4 jeep to the Bedouin village, camel ride, desert sunset, BBQ dinner, oriental show & stargazing. Adult: $30 | Child (50%): $15.",
            "ar": "11:30 ص - 7 م. 40 دقيقة بيتش باجي + 20 دقيقة سبايدر كار + جيب للقرية البدوية وركوب الجمال والغروب وعشاء بدوي وعرض شرقي وتلسكوب. سعر الفرد: 30$ | الطفل بنص فرد: 15$.",
            "ru": "11:30 - 19:00. 40 мин на квадроцикле, 20 мин на багги, джип в деревню бедуинов, верблюды, закат, ужин, шоу и телескоп. Взрослый: 30$ | Ребенок (50%): 15$.",
            "de": "11:30 - 19:00. 40 Min. Quad, 20 Min. Spider-Buggy, Jeep zum Beduinendorf, Kamelreiten, Sonnenuntergang, Abendessen & Show. Erwachsene: 30$ | Kind (50%): 15$.",
            "fr": "11h30 - 19h. 40 min de quad, 20 min de buggy Spider, jeep vers le village bédouin, chameau, coucher de soleil, dîner et spectacle. Adulte : 30$ | Enfant (50%) : 15$.",
            "zh": "11:30 - 19:00。40分钟四轮车+20分钟蜘蛛车+吉普车前往贝都因村、骑骆驼、沙漠日落、晚餐及表演。成人：$30 | 儿童半价：$15。",
        },
    },
    {
        "id": "quad-safari",
        "category": "safari",
        "time": "9 am - 12 pm",
        "highlights": ["$25 Adult • $12.5 Child", "9 am - 12 pm", "2 Hours Quad Bike Action"],
        "options": ["Adult ($25) / Child 50% ($12.5) — Quad Bike Tour"],
        "title": {
            "en": "Quad Bike Safari ($25)",
            "ar": "سفاري الكواد — Quad Safari ($25)",
            "ru": "Мото сафари на квадроциклах ($25)",
            "de": "Quad-Safari ($25)",
            "fr": "Quad Safari ($25)",
            "zh": "四轮摩托沙漠游猎 ($25)",
        },
        "desc": {
            "en": "9 am - 12 pm. An unforgettable 2-hour extreme ride through the vast sandy expanses of the Eastern Desert at the wheel of a quad bike. Adult: $25 | Child (50%): $12.5.",
            "ar": "9 ص - 12 م. مغامرة لمدة ساعتين وسط جبال ورمال الصحراء الشرقية على متن دراجة رباعية (Quad Bike). سعر الفرد: 25$ | الطفل بنص فرد: 12.5$.",
            "ru": "9:00 - 12:00. Незабываемая двухчасовая поездка по пустыне за рулем квадроцикла. Взрослый: 25$ | Ребенок (50%): 12.5$.",
            "de": "9:00 - 12:00. Unvergessliche zweistündige Fahrt mit dem Quad durch die Wüste. Erwachsene: 25$ | Kind (50%): 12.5$.",
            "fr": "9h - 12h. Deux heures de sensations fortes à travers le désert au volant d'un quad. Adulte : 25$ | Enfant (50%) : 12.5$.",
            "zh": "9:00 - 12:00。驾驶四轮摩托穿越沙漠两小时极限体验。成人：$25 | 儿童半价：$12.5。",
        },
    },
    {
        "id": "cairo-new-museum",
        "category": "history",
        "time": "Full Day • By Bus",
        "highlights": ["$125 Adult • $62.5 Child", "New Grand Egyptian Museum (GEM)", "Pyramids, Sphinx & Lunch • By Bus"],
        "options": ["Adult ($125) / Child 50% ($62.5) — New Museum (GEM) by Bus"],
        "title": {
            "en": "Cairo — New Museum (GEM) by Bus ($125)",
            "ar": "القاهرة — المتحف الجديد (GEM) بالباص ($125)",
            "ru": "Каир — Новый Большой музей на автобусе ($125)",
            "de": "Kairo — Neues Großes Museum (GEM) per Bus ($125)",
            "fr": "Le Caire — Nouveau Grand Musée (GEM) en bus ($125)",
            "zh": "开罗 — 大埃及博物馆（新馆）巴士游 ($125)",
        },
        "desc": {
            "en": "Full-day Cairo excursion by comfortable A/C bus. Visit the Giza Pyramids, Great Sphinx, and the brand-new Grand Egyptian Museum (GEM), including lunch and transfers. Adult: $125 | Child (50%): $62.5.",
            "ar": "رحلة القاهرة بالباص المكيف لزيارة المتحف المصري الكبير (المتحف الجديد GEM) وأهرامات الجيزة وأبو الهول شاملة الغداء والانتقالات. سعر الفرد: 125$ | الطفل بنص فرد: 62.5$.",
            "ru": "Поездка в Каир на автобусе: Пирамиды Гизы, Сфинкс и Новый Большой Египетский музей, обед и трансфер включены. Взрослый: 125$ | Ребенок (50%): 62.5$.",
            "de": "Tagesausflug nach Kairo im klimatisierten Bus: Pyramiden von Gizeh, Sphinx und das Neue Große Ägyptische Museum inkl. Mittagessen. Erwachsene: 125$ | Kind (50%): 62.5$.",
            "fr": "Excursion au Caire en bus climatisé : Pyramides de Gizeh, Sphinx et le Nouveau Grand Musée Égyptien, déjeuner et transferts inclus. Adulte : 125$ | Enfant (50%) : 62.5$.",
            "zh": "开罗空调巴士一日游：参观吉萨金字塔、狮身人面像及全新大埃及博物馆（GEM），含午餐与接送。成人：$125 | 儿童半价：$62.5。",
        },
    },
    {
        "id": "cairo-old-museum",
        "category": "history",
        "time": "Full Day • By Bus",
        "highlights": ["$100 Adult • $50 Child", "Old Egyptian Museum (Tahrir)", "Pyramids, Sphinx & Lunch • By Bus"],
        "options": ["Adult ($100) / Child 50% ($50) — Old Museum by Bus"],
        "title": {
            "en": "Cairo — Old Egyptian Museum by Bus ($100)",
            "ar": "القاهرة — المتحف القديم بالباص ($100)",
            "ru": "Каир — Старый Египетский музей на автобусе ($100)",
            "de": "Kairo — Altes Ägyptisches Museum per Bus ($100)",
            "fr": "Le Caire — Ancien Musée Égyptien en bus ($100)",
            "zh": "开罗 — 埃及博物馆（老馆）巴士游 ($100)",
        },
        "desc": {
            "en": "Full-day Cairo excursion by A/C bus. Visit the Giza Pyramids, Great Sphinx, and the classic Egyptian Museum in Tahrir, including lunch, city tour, and transfers. Adult: $100 | Child (50%): $50.",
            "ar": "رحلة القاهرة بالباص المكيف لزيارة المتحف المصري القديم بالتحرير وأهرامات الجيزة وأبو الهول شاملة الغداء وجولة بالمدينة والانتقالات. سعر الفرد: 100$ | الطفل بنص فرد: 50$.",
            "ru": "Поездка в Каир на автобусе: Пирамиды Гизы, Сфинкс и классический Египетский музей, обед и трансфер. Взрослый: 100$ | Ребенок (50%): 50$.",
            "de": "Tagesausflug nach Kairo im Bus: Pyramiden von Gizeh, Sphinx und das klassische Ägyptische Museum inkl. Mittagessen. Erwachsene: 100$ | Kind (50%): 50$.",
            "fr": "Excursion au Caire en bus : Pyramides de Gizeh, Sphinx et l'Ancien Musée Égyptien, déjeuner et transferts inclus. Adulte : 100$ | Enfant (50%) : 50$.",
            "zh": "开罗巴士一日游：参观吉萨金字塔、狮身人面像及解放广场埃及博物馆（老馆），含午餐与接送。成人：$100 | 儿童半价：$50。",
        },
    },
    {
        "id": "luxor",
        "category": "history",
        "time": "Full Day • By Bus",
        "highlights": ["$90 Adult • $45 Child", "Valley of the Kings & Karnak", "Hatshepsut Temple & Lunch"],
        "options": ["Adult ($90) / Child 50% ($45) — Luxor Full-Day Trip"],
        "title": {
            "en": "Luxor Historical Excursion ($90)",
            "ar": "رحلة الأقصر التاريخية ($90)",
            "ru": "Историческая поездка в Луксор ($90)",
            "de": "Luxor Historischer Ausflug ($90)",
            "fr": "Excursion Historique à Louxor ($90)",
            "zh": "卢克索历史文化一日游 ($90)",
        },
        "desc": {
            "en": "Full-day historical journey to Luxor: Valley of the Kings, Temple of Queen Hatshepsut, Karnak Temples, Colossi of Memnon, lunch, and hotel transfers. Adult: $90 | Child (50%): $45.",
            "ar": "رحلة الأقصر التاريخية الشاملة: وادي الملوك، معبد الملكة حتشبسوت، معابد الكرنك، تمثالا ممنون، شاملة الغداء والانتقالات. سعر الفرد: 90$ | الطفل بنص فرد: 45$.",
            "ru": "Экскурсия в Луксор: Долина царей, храм Хатшепсут, Карнакский храм, колоссы Мемнона, обед и трансфер. Взрослый: 90$ | Ребенок (50%): 45$.",
            "de": "Tagesausflug nach Luxor: Tal der Könige, Hatschepsut-Tempel, Karnak-Tempel, Memnonkolosse, Mittagessen & Transfer. Erwachsene: 90$ | Kind (50%): 45$.",
            "fr": "Excursion à Louxor : Vallée des Rois, temple d'Hatchepsout, temples de Karnak, colosses de Memnon, déjeuner et transferts. Adulte : 90$ | Enfant (50%) : 45$.",
            "zh": "卢克索全日游：帝王谷、哈特谢普苏特女王神庙、卡纳克神庙、门农巨像，含午餐与接送。成人：$90 | 儿童半价：$45。",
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
