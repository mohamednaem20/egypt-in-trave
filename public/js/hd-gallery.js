(function () {
  const U = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=2400&q=90`;

  const HD_GALLERY = {
    "quad-safari": [
      U("1547234935-80c7145ec969"),
      U("1509316975850-ff9c5deb0cd9"),
      U("1682687220742-aba13b6e50ba"),
      U("1542401886-65d6c61db217")
    ],
    "super-safari": [
      U("1509316975850-ff9c5deb0cd9"),
      U("1547234935-80c7145ec969"),
      U("1518548419970-58e3b4079ab2"),
      U("1542401886-65d6c61db217")
    ],
    "orange-bay": [
      U("1507525428034-b723cf961d3e"),
      U("1544551763-46a013bb70d5"),
      U("1519046904884-53103b34b206"),
      U("1590523277543-a94d2e4eb00b")
    ],
    "paradise-island": [
      U("1519046904884-53103b34b206"),
      U("1507525428034-b723cf961d3e"),
      U("1559128010-7c1ad6e1b6a5"),
      U("1544551763-46a013bb70d5")
    ],
    "diving-trip": [
      U("1544551763-46a013bb70d5"),
      U("1682687982501-1e58ab814714"),
      U("1583212292454-1fe6229603b7"),
      U("1546026423-cc4642628d2b")
    ],
    "dolphin-house": [
      U("1607153333859-c59884cea5a3"),
      U("1544551763-46a013bb70d5"),
      U("1583212292454-1fe6229603b7"),
      U("1507525428034-b723cf961d3e")
    ],
    "dolphin-show": [
      U("1607153333859-c59884cea5a3"),
      U("1570481662006-a3a1374699e8"),
      U("1518837695005-2083093ee35b"),
      U("1544551763-46a013bb70d5")
    ],
    "sindbad-submarine": [
      U("1583212292454-1fe6229603b7"),
      U("1546026423-cc4642628d2b"),
      U("1682687982501-1e58ab814714"),
      U("1544551763-46a013bb70d5")
    ],
    "semi-submarine": [
      U("1546026423-cc4642628d2b"),
      U("1583212292454-1fe6229603b7"),
      U("1544551763-46a013bb70d5"),
      U("1507525428034-b723cf961d3e")
    ],
    "private-boat": [
      U("1567899378494-47b22a2ae96a"),
      U("1544551763-46a013bb70d5"),
      U("1507525428034-b723cf961d3e"),
      U("1569263979104-865ab7cd8d13")
    ],
    "pirates-journey": [
      U("1534447677768-be436bb09401"),
      U("1567899378494-47b22a2ae96a"),
      U("1507525428034-b723cf961d3e"),
      U("1544551763-46a013bb70d5")
    ],
    "fishing-trip": [
      U("1544551763-77ef2d0cfc6c"),
      U("1567899378494-47b22a2ae96a"),
      U("1507525428034-b723cf961d3e"),
      U("1519046904884-53103b34b206")
    ],
    "parasailing": [
      U("1507525428034-b723cf961d3e"),
      U("1530053969600-caed2596d242"),
      U("1519046904884-53103b34b206"),
      U("1544551763-46a013bb70d5")
    ],
    "grand-aquarium": [
      U("1544551763-46a013bb70d5"),
      U("1583212292454-1fe6229603b7"),
      U("1546026423-cc4642628d2b"),
      U("1524704654690-b56c05c78a00")
    ],
    "jungle-aqua-park": [
      U("1576013551627-0cc20b96c2a7"),
      U("1507525428034-b723cf961d3e"),
      U("1519046904884-53103b34b206"),
      U("1540541338287-41700207dee6")
    ],
    "horse-riding": [
      U("1553284965-83fd3e82fa5a"),
      U("1509316975850-ff9c5deb0cd9"),
      U("1507525428034-b723cf961d3e"),
      U("1547234935-80c7145ec969")
    ],
    "luxor": [
      U("1539650116574-8efeb43e2750"),
      U("1568322445389-f64ac2515020"),
      U("1553913861-c0fddf2619ee"),
      U("1572252009286-268acec5ca0a")
    ],
    "cairo": [
      U("1503177119275-0aa32b3a9368"),
      U("1572252009286-268acec5ca0a"),
      U("1539650116574-8efeb43e2750"),
      U("1568322445389-f64ac2515020")
    ]
  };

  // اعتراض استجابة /api/trips وحقن صور 4K تلقائياً مع الحفاظ على الصور الأصلية كاحتياطي
  const origFetch = window.fetch;
  window.fetch = async function (...args) {
    const res = await origFetch.apply(this, args);
    const url = typeof args[0] === "string" ? args[0] : (args[0] && args[0].url) || "";
    if (url.includes("/api/trips") && res.ok) {
      const clone = res.clone();
      try {
        const data = await clone.json();
        if (data && Array.isArray(data.trips)) {
          data.trips.forEach((t) => {
            if (HD_GALLERY[t.id]) {
              t.localImages = t.images || [];
              t.images = HD_GALLERY[t.id];
            }
          });
          return new Response(JSON.stringify(data), {
            status: res.status,
            statusText: res.statusText,
            headers: res.headers
          });
        }
      } catch (e) {}
    }
    return res;
  };
})();