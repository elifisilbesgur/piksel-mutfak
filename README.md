<p align="center">
  <img src="docs/afis.gif" width="100%" alt="Piksel Mutfak: malzemeler tek tek buzdolabı raflarına düşüyor, tarihi yaklaşanların üstünde ünlem zıplıyor">
</p>

<h3 align="center">Buzdolabında ne var, hangisi bozulmak üzere, bu akşam ne pişer?</h3>

<p align="center">
  <img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK%2058-2b2b3a?style=flat-square&logo=expo&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-4a80c8?style=flat-square&logo=typescript&logoColor=white">
  <img alt="Android ve iOS" src="https://img.shields.io/badge/Android%20%2B%20iOS-Expo-569d8e?style=flat-square">
  <img alt="267 piksel malzeme" src="https://img.shields.io/badge/piksel%20malzeme-267-d94a34?style=flat-square">
</p>

<p align="center">
  <a href="#telefonda-çalıştırma">Telefonda çalıştır</a> ·
  <a href="#çevrimiçi-özellikler">Çevrimiçi özellikler</a> ·
  <a href="#yeni-malzeme-ekleme">Malzeme ekle</a>
</p>

Piksel Mutfak, evdeki malzemeleri son kullanma tarihleriyle piksel bir buzdolabında tutar. Tarihi yaklaşanı hatırlatır, onunla yapılabilecek tarifleri önerir.

## Nasıl görünüyor

<table>
  <tr>
    <th width="33%">Ekle</th>
    <th width="33%">Tüket</th>
    <th width="33%">Pişir</th>
  </tr>
  <tr>
    <td><img src="docs/ekle.gif" alt="Maydanoz yazılıyor, öneriden seçiliyor, tarihi giriliyor ve sebzeliğe yerleşiyor"></td>
    <td><img src="docs/tuket.gif" alt="Domates tüketildi olarak işaretleniyor, sonra geri alınıyor"></td>
    <td><img src="docs/tarif.gif" alt="Tarifler sekmesi açılıyor, bugün bitmesi gereken maydanozla omlet tarifi genişliyor"></td>
  </tr>
  <tr>
    <td>Adını yaz, ikonunu ve tahmini raf ömrünü kendisi bulsun.</td>
    <td>Bitince tek dokunuş. Yanlış bastıysan geri al.</td>
    <td>Önce bozulmak üzere olanlar tencereye girer.</td>
  </tr>
</table>

<sub>Görüntüler uygulamanın tarayıcı önizlemesinden. "Pişir" görüntüsündeki tarifler örnek yanıttır.</sub>

## Neler yapıyor

| | |
|:-:|---|
| <img src="assets/pixel/icons/milk.png" width="48" alt=""> | **Buzdolabı.** Buzluk, raflar ve sebzelik. Son 3 güne giren üründe ünlem zıplar. |
| <img src="assets/pixel/icons/yogurt.png" width="48" alt=""> | **Etiket okuma.** Paketin tarihini telefonun içinde, internetsiz ve ücretsiz okur, onayına sunar. Üretim tarihini son kullanma tarihiyle karıştırmamaya çalışır. |
| <img src="assets/pixel/icons/parsley.png" width="48" alt=""> | **Sebze ve meyve tanıma.** Fotoğraftan türü tahmin eder, raf ömrüne göre tarih önerir. |
| <img src="assets/pixel/icons/egg.png" width="48" alt=""> | **Hatırlatma.** 3 gün kala, 1 gün kala ve son gün saat 09.00'da bildirim kurar. Ürün bitince iptal eder. |
| <img src="assets/pixel/icons/soup.png" width="48" alt=""> | **Tarifler.** Dolabındakilere göre önerir. Dolap değişmedikçe yeni istek göndermez. Bağlantı yoksa telefondaki 16 tarif çıkar. |

## 267 malzeme, hepsi piksel

<p align="center">
  <img src="docs/ikonlar.gif" alt="Katalogdaki piksel malzeme ikonları raflarda kayarak geçiyor">
</p>

"Domates salçası" salçadır, "kırmızı biber turşusu" turşudur, "çam balı" balık değildir. Sözlükte olmayan ürün, kategorisinin simgesini alır.

## Telefonda çalıştırma

Gerekenler: [Node.js](https://nodejs.org) 22.18 veya üstü. Telefon ve bilgisayar aynı Wi-Fi'da olmalı.

```bash
git clone https://github.com/elifisilbesgur/piksel-mutfak.git
cd piksel-mutfak
npm install
```

### Hızlı bakış: Expo Go

```bash
npx expo start --go
```

Çıkan QR kodunu Android'de Expo Go ile, iPhone'da Kamera ile okut. Etiketten tarih okuma burada **çalışmaz**, çünkü Expo Go'da bulunmayan bir modül kullanır. Onun için test sürümünü kur.

Expo Go "SDK sürümü uyumsuz" derse projeyi `npx expo install expo@latest` ve ardından `npx expo install --fix` ile güncelle.

### Tam sürüm: telefona kendi test sürümünü kur

| Telefon | Bilgisayar | Ücretli Apple üyeliği | Süre |
|---|---|:-:|---|
| Android | Windows, Mac veya Linux | Gerekmez | Sınırsız |
| iPhone | Mac + Xcode | Gerekmez, ücretsiz Apple hesabı yeter | 7 günde bir yeniden kurulur |
| iPhone | Mac gerekmez | Gerekir (yılda 99 dolar) | 1 yıla kadar |

<details>
<summary><b>Android</b></summary>

[Expo hesabı](https://expo.dev/signup) aç, sonra:

```bash
npm install --global eas-cli
eas login
eas build --platform android --profile development
```

Derleme Expo'nun sunucularında yapılır. Bitince çıkan QR kodunu telefonla okut ve APK'yı kur.

</details>

<details>
<summary><b>iPhone, Mac ile (ücretsiz)</b></summary>

1. App Store'dan Xcode'u kur, **Settings > Accounts** altında Apple hesabını ekle.
2. iPhone'u kabloyla bağla, **Ayarlar > Gizlilik ve Güvenlik > Geliştirici Modu**'nu aç.
3. Şunu çalıştır ve listeden telefonunu seç:

```bash
npx expo run:ios --device
```

Uygulama 7 gün sonra açılmaz olur. Aynı komut yeniden kurar.

</details>

<details>
<summary><b>iPhone, Mac olmadan (ücretli üyelikle)</b></summary>

[Apple Developer Program](https://developer.apple.com/programs/) üyeliği ve [Expo hesabı](https://expo.dev/signup) gerekir.

```bash
npm install --global eas-cli
eas login
eas device:create                                  # çıkan bağlantıyı iPhone'da aç
eas build --platform ios --profile development
```

Bitince çıkan QR kodunu iPhone ile okut. Telefonda Geliştirici Modu açık olmalı.

</details>

Kurduktan sonra her kullanımda bilgisayarda `npx expo start` çalıştır, telefonda Piksel Mutfak'ı aç ve listeden bilgisayarını seç. Bilgisayarsız açılan sürüm için derleme komutunda `development` yerine `preview` yaz; Mac'te `npx expo run:ios --device --configuration Release` kullan.

iPhone simülatöründe etiket okuma modülü bağlanmayabilir; gerçek telefonda dene.

### Çevrimiçi özellikler

Fotoğraftan ürün tanıma ve dolaba özel tarifler `backend/` üzerinden çalışır. Bunun için ücretli bir API anahtarı gerekir; anahtar yalnızca orada durur. Etiketten tarih okuma, hatırlatmalar ve telefondaki 16 tarif anahtar istemez. İkinci bir terminalde:

```bash
cd backend
npm install
cp .env.example .env      # API_KEY satırını doldur
npm run dev
```

Uygulama geliştirmede backend'i `npx expo start` çalışan bilgisayarın 8787 portunda kendiliğinden bulur. Ulaşamazsa güvenlik duvarının bu porta izin verdiğine bak ya da kök dizindeki `.env` dosyasına `EXPO_PUBLIC_API_URL=http://BILGISAYAR_IP:8787` yaz.

**Günlük haklar.** Fatura sürpriz yapmasın diye backend sayar ve hak bitince isteği dış servise göndermez:

| | Kişi başına | Herkesin toplamı |
|---|:-:|:-:|
| Fotoğraftan ürün tanıma | 20 | 500 |
| Yeni tarif isteği | 10 | 200 |

Haklar Türkiye saatiyle gece yarısı yenilenir. Sayıları `backend/.env` içinden değiştirebilirsin; 0 yazarsan özellik kapanır.

**Yayınlarken.** Backend'i `https` adresli bir sunucuya koy, adresi derlemeye ver: `eas env:create --name EXPO_PUBLIC_API_URL --value https://ADRESIN --environment preview --visibility plaintext`. `APP_TOKEN` tanımla ve API hesabında da harcama sınırı koy. Kişi hakkı uygulamanın ürettiği rastgele bir kimliğe göre sayılır ve uygulama silinip kurulunca yenilenir; harcamayı asıl tutan toplam sınırdır. `USAGE_DB` dosyası kalıcı diskte durmalı. Dakikalık hız sınırı bağlanan IP'ye göredir: ters vekil arkasında kendi sınırını ekle.

## Nasıl çalışıyor

```mermaid
flowchart LR
  A["Telefondaki uygulama"] --> B[("SQLite: ürünler ve tarif önbelleği")]
  A --> C["Yerel bildirimler"]
  A --> F["Etiketten tarih okuma: telefonda"]
  A -- ürün fotoğrafı veya malzeme listesi --> D["backend"]
  D -- API anahtarı yalnızca burada --> E["Dış servis"]
```

Ürünlerin telefonda durur. Etiket fotoğrafı da telefondan çıkmaz. Yalnızca ürün tanıtırken o fotoğraf, tarif isterken malzeme listesi backend üzerinden dış servise gider.

## Komutlar

| Komut | Ne yapar |
|---|---|
| `npm test` | Uygulama testleri |
| `npm run typecheck` / `npm run lint` | Tip ve kod denetimi |
| `npm run icons` | İkonları ve `iconRegistry.ts` dosyasını yeniden üretir |
| `npm --prefix backend test` | Backend testleri |
| `python3 scripts/readme/art.py` | Afiş ve ikon animasyonlarını yeniden üretir (Pillow gerekir) |

## Yeni malzeme ekleme

1. `assets/data/ingredient_catalog.json` içine satır ekle (`keywords` küçük harf ve Türkçe karaktersiz).
2. `scripts/icons/specs.mts` içine aynı `icon` adıyla bir çizim ekle; çoğu zaman hazır şablon ve renk yeter: `quince: s.pearShape('#e8cf45')`.
3. `npm run icons && npm test`

## Klasörler

```
app/                 ekranlar (Expo Router)
src/core             tarih ve metin yardımcıları
src/data             SQLite şeması, migration, ürün deposu
src/domain/catalog   malzeme eşleştirme, raf ömrü
src/services         vision, bildirim, tarif servisleri
src/ui               piksel bileşenleri
scripts/             ikon üretici
backend/             servis proxy'si ve günlük haklar (/vision/produce, /recipes)
```

Kurallar: tarihler `YYYY-MM-DD` metnidir. Yayınlanmış migration değiştirilmez, yeni sürüm eklenir. Eşleştirmede ürün adının sonundaki kelime önceliklidir ("kırmızı biber turşusu" turşudur), eşitlikte en uzun anahtar kelime kazanır.
