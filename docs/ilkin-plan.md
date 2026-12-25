# Usta Tap — kliklənən veb prototip

## Məqsəd və əhatə

Bakı sakinləri üçün təmir müraciətindən rəy yazmağa qədər olan əsas axını başdan sona işləyən, mobil, planşet və masaüstü ölçülərinə uyğun veb prototip qurmaq.

Bu mərhələdə yalnız sakin axınındakı beş ekran hazırlanacaq. Məhsul sənədindəki usta kabineti və admin paneli bu prototipə daxil deyil. Backend, giriş, real SMS, onlayn ödəniş, çat və xəritə olmayacaq; bütün məlumatlar nümunə məlumatlar və tətbiqin yerli vəziyyəti ilə idarə olunacaq. İnterfeys mətnləri azərbaycan dilində və sənəddə verilən sakit, hörmətli tonda olacaq.

## İstifadəçi axını və ekranlar

### 1. Müraciət yarat — `/`

- “Nə təmir lazımdır?” başlığı və qısa izahla forma göstəriləcək.
- Sahə, rayon, ən azı 10 simvolluq təsvir, 5-ə qədər əlavə və silinə bilən nümunə şəkil plitəsi, vaxt seçimi və telefon nömrəsi olacaq.
- Təsvir üçün 500 simvol sayğacı, vaxt üçün susmaya görə “Bu həftə”, telefon üçün məxfilik izahı göstəriləcək.
- Göndərmə zamanı sahə, rayon, təsvir və `+994` ilə başlayan 9 rəqəmli nömrə yoxlanılacaq. Xətalar ikon və aydın mətnlə, yalnız göndərmə cəhdindən sonra görünəcək.
- Uğurlu göndərmə müraciəti ortaq vəziyyətdə saxlayacaq, `/muracietlerim` səhifəsinə keçirəcək və “Müraciətiniz 4 ustaya göndərildi” bildirişini göstərəcək.
- Masaüstündə forma və “Necə işləyir?” paneli iki sütunda, planşet və mobilda bir sütunda yerləşəcək.

### 2. Müraciətlərim və usta cavabları — `/muracietlerim`

- Formadan gələn sahə, rayon, təsvir, şəkillər və vaxt xülasə kartında göstəriləcək; status “Açıq” olacaq.
- Əli Məmmədov, Rauf Hüseynov və Kamran Qasımov üçün sənəddə verilən qiymət, vaxt, mesaj, reytinq və nişanlarla üç cavab kartı hazırlanacaq.
- “Profilə bax” düzgün ustanın profilinə keçəcək. “Bu ustanı seç” təsdiq dialoqu açacaq; “Bəli, seç” seçimi yadda saxlayıb `/secildi/:id` səhifəsinə keçirəcək.
- Təsdiq paneli mobilda aşağıdan, masaüstündə mərkəzi modal kimi açılacaq; örtüyə klik və `Esc` ilə bağlanacaq.
- “Əvvəlki müraciətlərim” açılan bölməsində iki nümunə keçmiş müraciət göstəriləcək.
- Rəy göndərildikdən sonra geri qayıdanda cari müraciət “Tamamlandı” statusu və “Rəy yazıldı” qeydi ilə görünəcək. Ləğvdən sonra isə “Ləğv edildi” statusu göstəriləcək.
- Masaüstündə xülasə solda və sürüşmə zamanı görünən qalacaq, cavablar sağda iki sütunlu şəbəkədə olacaq.

### 3. Usta profili — `/usta/:id`

- Teal profil zolağı, geri keçidi, avatar, ad, reytinq və təsdiq və ya “Yeni usta” nişanı göstəriləcək.
- Sahələr, xidmət rayonları, iş plitələri, nümunə rəylər və ustanın cavabları yer alacaq.
- Cari müraciətə verilən qiymət aralığı, gəlmə vaxtı və mesaj ayrıca faktlar blokunda göstəriləcək.
- Seçimdən əvvəl əlaqə məlumatı kilid izahı ilə gizli qalacaq.
- “Bu ustanı seç” eyni təsdiq dialoqunu açacaq. Mobilda alt sabit hərəkət paneli, masaüstündə sağ sütunda sabit cavab kartı istifadə olunacaq.

### 4. Usta seçildi — `/secildi/:id`

- Yaşıl təsdiq bildirişi, “Usta seçildi” statusu və seçilmiş ustanın yaşıl vurğulanmış kartı göstəriləcək.
- Qiymət, vaxt, nümunə telefon nömrəsi, işləyən `tel:` zəng keçidi və WhatsApp keçidi olacaq.
- “Növbəti addımlar” vaxtın dəqiqləşdirilməsini, ödənişin birbaşa ustaya edilməsini və iş bitdikdən sonra statusun dəyişdirilməsini izah edəcək.
- “İş tamamlandı” statusu “Tamamlandı” edib `/rey/:id` səhifəsinə keçirəcək.
- “Müraciəti ləğv et” ayrıca təsdiq dialoqu açacaq; təsdiqdən sonra status “Ləğv edildi” olacaq və istifadəçi `/muracietlerim` səhifəsinə qayıdacaq.

### 5. Rəy yaz — `/rey/:id`

- Seçilmiş ustanın adı ilə başlıq, beş böyük toxunula bilən ulduz və seçimə uyğun “Pis”–“Əla” mətni göstəriləcək.
- İstəyə bağlı, 500 simvolla məhdud rəy mətni sahəsi olacaq.
- Ən azı bir ulduz seçilməyənədək “Rəyi göndər” qeyri-aktiv qalacaq.
- Göndərildikdən sonra eyni kartda uğur vəziyyəti göstəriləcək.
- “Yeni müraciət yarat” formanı və cari axını sıfırlayıb `/` səhifəsinə, “Müraciətlərimə qayıt” isə tamamlanmış müraciəti göstərmək üçün `/muracietlerim` səhifəsinə keçirəcək.

## Ortaq interfeys və dizayn

- Hər ekranda “Addım X / 5” və nazik teal irəliləyiş xətti olacaq.
- Yuxarı zolaqda sənəddəki ev və təsdiq işarəli loqo, “Müraciət yarat”, “Müraciətlərim” və “Ustayam” elementləri yerləşəcək. Mobilda naviqasiya açılan menyuya keçəcək; “Ustayam” bu mərhələnin yalnız sakin axınını əhatə etdiyini bildirən kiçik məlumat dialoqu açacaq.
- Masaüstündə qısa təsvir və “© 2026 Usta Tap” olan altlıq, bütün ekranlarda isə “Prototip · ad, reytinq və qiymətlər nümunədir.” qeydi göstəriləcək.
- Başlıqlar DM Sans 600/700, əsas mətn Inter 400/500/600 olacaq; Azərbaycan hərfləri dəstəklənəcək.
- Brandbook-dakı rənglər dəyişmədən semantik tema tokenlərinə köçürüləcək: teal yalnız əsas hərəkətlər və aktiv seçimlər, kəhrəba diqqət və ulduzlar, yaşıl uğur, qırmızı forma xətaları üçün istifadə olunacaq.
- Düymələr 44px, sahələr 44px, kartlar 16px radius və zəif kölgə ilə hazırlanacaq. Bütün toxunma sahələri ən azı 44px olacaq.
- Fokus halqası 3px kəhrəba, sahə fokusu teal, xəta vəziyyəti qırmızı ikon və mətnlə göstəriləcək.
- Məzmun maksimum 1200px enində mərkəzləşəcək; yan boşluqlar mobil 16px, planşet 24px, masaüstü 32px olacaq. 360px enində də üfüqi sürüşmə yaranmayacaq.
- Bildirişlər dörd saniyə sonra yoxa çıxacaq. Keçid animasiyaları minimumda saxlanılacaq və `prefers-reduced-motion` nəzərə alınacaq.
- Yalnız Lucide xətli ikonları və sənəddəki xüsusi loqo SVG-si istifadə olunacaq. Şəkil plitələri tələb olunduğu kimi teal-tint nümunə zolaqları olacaq; əlavə foto və ya dekorativ qradient yaradılmayacaq.

## Vəziyyət və nümunə məlumatlar

- Ortaq kontekstdə cari müraciət, seçilmiş usta, status, rəy və bildiriş vəziyyəti saxlanacaq.
- Müraciət statusları `Açıq → Usta seçildi → Tamamlandı` axınını, ayrıca `Ləğv edildi` vəziyyətini dəstəkləyəcək.
- Ustalar, cavablar və keçmiş müraciətlər vahid nümunə məlumat modulundan gələcək; profil və seçim ekranları eyni identifikator üzrə eyni ustanı göstərəcək.
- Məlumatlar yalnız cari brauzer sessiyasının tətbiq vəziyyətində qalacaq; yeni müraciət axını sıfırlayacaq, “Müraciətlərimə qayıt” isə tamamlanmış statusu qoruyacaq.

## Texniki detallar

- Yeni TanStack Start veb tətbiqi React və TypeScript ilə qurulacaq; tələb olunan URL-lər eyni saxlanılacaq.
- Tailwind CSS v4 və `src/styles.css` daxilində semantik rəng, şrift, radius və kölgə tokenləri tətbiq olunacaq.
- Forma sahələri, düymələr, status nişanları, usta kartı, addım göstəricisi, dialoq və bildiriş təkrar istifadə olunan elementlər kimi yaradılacaq.
- Usta seçimi, ləğv, tamamlama və rəy vəziyyət keçidləri kiçik, ayrıca yoxlanıla bilən funksiyalarda mərkəzləşəcək.
- Lovable Cloud və ya başqa xarici xidmət qoşulmayacaq.

## Yoxlama

- Forma validasiyası, telefon formatı, usta seçimi, ləğv, tamamlama və ulduz seçilmədən rəy göndərməyin bloklanması üçün kiçik avtomatik testlər yazılacaq və işə salınacaq.
- Brauzerdə tam axın yoxlanılacaq: boş forma xətaları → uğurlu müraciət → profil → usta seçimi → əlaqə → iş tamamlandı → rəy → tamamlanmış status və yeni müraciətin sıfırlanması.
- Təsdiq və ləğv dialoqları, geri keçidləri, mobil menyu, zəng və WhatsApp keçidləri, bildiriş və açılan əvvəlki müraciətlər ayrıca yoxlanılacaq.
- 375px, 768px və 1440px ölçülərində, əlavə olaraq 360px enində üfüqi sürüşmə, mətn kəsilməsi və toxunma sahələri yoxlanılacaq.
- Klaviatura fokusu, `Esc` ilə dialoqun bağlanması, etiketlərin sahələrlə əlaqəsi, xəta mesajları və azaldılmış hərəkət rejimi nəzərdən keçiriləcək.
