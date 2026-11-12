# Kullanım Rehberi yazım kılavuzu

Rehberin bütün konuları aynı sesle konuşmalı. Bir kullanıcı tedarikçi kaydından teklif onaylamaya geçtiğinde yazarın değiştiğini fark etmemeli. Bu kılavuz o sesin kurallarını toplar. İşaretli (✓) kurallar `npm run test:guide` tarafından denetlenir; bu kurallara uymayan bir konu yayına çıkamaz.

## Ses ve hitap

- Okura **siz** diye hitap edin. Cümleler kısa olsun, eylemle başlasın: "Formu doldurup kaydedin."
- Bir paragraf tek bir iş anlatır. İkinci bir iş varsa yeni bir adım ya da madde açın.
- Arayüzde ne yazıyorsa onu yazın: büyük-küçük harf dahil (**Profil bilgilerini kaydet**, **Teklif Gönderildi**).
- Varsayım yapmayın. Canlı sistemde görmediğiniz bir davranışı ("otomatik yenilenir", "24 saatte onaylanır") yazmayın; önce ekiple doğrulayın.
- "Bölüm" kelimesini kullanmayın; okurun gözünde rehber sayfası bölümlerden oluşmaz. ✓

## Eylem fiilleri ✓

| Ne yapılıyor | Yazın | Yazmayın |
|---|---|---|
| Düğme, bağlantı, sekme, menü | **tıklayın** | basın |
| Klavye tuşu | **basın** (Enter'a basın) | tıklayın |
| Dokunmatik ekran | **dokunun** | tıklayın |
| Alan doldurma | **yazın / girin** | doldurunuz |
| Listeden seçim | **seçin** | işaretleyiniz |

## Sabit ifadeler ✓

- Spam klasörü: **istenmeyen e-posta (spam)** klasörü.
- Doğrulama kodu gelmezse: "**Kodu yeniden gönder** bağlantısını kullanın ya da **Yöntemi değiştir** ile başka bir doğrulama yöntemi seçin."
- Hazırlık bölümü: eşyalar ve bilgiler için **Başlamadan önce hazırlayın**, kavramlar için **Başlamadan önce bilin**.
- Kapanış bölümü: "**<Kazanım>. Sırada ne var?**" ya da yalnızca "**Sırada ne var?**".

## Biçimlendirme

- `[[Düğme adı]]` yalnızca adım metinlerinde, okurun tıklayacağı düğme ve bağlantılar için kullanılır.
- SSS yanıtlarında düğme adları `**kalın**` yazılır, `[[ ]]` kullanılmaz. ✓
- `**kalın**` ekrandaki alan, sayfa ve durum adları için kullanılır: **Aktif profil**, **Onaylandı**.
- Başka bir rehbere bağlantı: `[ürün yükleme rehberinde](topic:urun-yukleme)`. Site sayfasına bağlantı: `[Paketler sayfasında](/paket-secimi)`.

## Özet kartları ✓

Her konuda üç kart vardır. Etiketler yalnızca şunlar olabilir: **Süre · Nerede · Gerekenler · Ücret · Gizlilik · Sonuç**. Son kart her zaman **Sonuç**'tur.

## Akış ✓

- Akış başlığı adım sayısını söyler: "Kayıt 5 adımda tamamlanır".
- Sonuç adımı bir kazanımdır ("Profiliniz doğrulandı"), "Sırada ne var?" değildir.
- Metinde adım sayısı geçiyorsa akıştaki sayıyla aynı olmalıdır.

## Terimler

| Terim | Anlamı | Not |
|---|---|---|
| Tedarikçi | Ürün satan firma | Kayıttan sonra hesapta **Satıcı** profili açılır; panel ve profil bağlamında "Satıcı" deyin. |
| Alıcı | Ürün almak isteyen firma | Ana sayfadaki kartta "Kurumsal alıcı" yazar. |
| Bayilik veren | Bayilik ya da franchise veren marka | Franchise markaları da aynı **Bayilik veren** profilini kullanır. |
| Girişimci | Kendi girişimini tanıtan kullanıcı | Bayilik alandan ayrı bir roldür. |
| Bayilik alan | Bayilik ya da franchise başvurusu yapan aday | Girişimciden ayrı bir roldür. |
| Teklif talebi | Alıcının ürün sayfasından gönderdiği istek | Düğmenin adı "Teklif ver ve iletişimi başlat"tır. |
| Karşı teklif | Bir tarafın yeni miktar ya da fiyat önerisi | Son teklifi gönderen taraf onaylayamaz. |
| Teklif Verin / Teklif Alın | Teklif türleri | Verin: alıcı kendi fiyatını önerir. Alın: alıcı tedarikçiden fiyat ister. |
| Sipariş | Onaylanmış teklif | Platform ödeme almaz, kargo takip etmez. |
| Pazar ilanı | Ürünün bir pazardaki yayın kaydı | Ürün, pazar ilanı yayına çıkınca alıcılara görünür. |
| Komisyonsuz | Platform satıştan pay almaz | Tedarikçi ve bayilik veren yalnızca abonelik öder. |

## Fiyat, süre ve sayılar

- Paket fiyatlarını metne yazmayın; [Paketler sayfasına](/paket-secimi) bağlantı verin. Ekran görüntüsünde görünmeleri yeterlidir.
- Dosya sınırı, karakter sayısı gibi değerleri arayüzde gördüğünüz gibi yazın ve konunun `updatedAt` tarihini güncelleyin.

## Ekran görüntüleri

- 1600 piksel genişlik, `webp` biçimi, dosya adı `adim-<n>-<konu>.webp`.
- Numaralı rozetler, yeşil vurgu çerçevesi, karartılmış arka plan; kişisel veriler bulanıklaştırılır.
- Her görselin `alt` metni, görselde neyin işaretli olduğunu söyler.
- Arayüz değiştiğinde görseli yenileyin ve `topics.json` içindeki `updatedAt` tarihini güncelleyin.
