# Sahne önce oynatıcıyı, sonra hakları düzeltmeli

**Pilot yapılabilir, ama bugünkü sürümle başlamamalı; mağaza yayını ise dizi replikleri için yazılı izin alınmadan yapılmamalı.** Pilotun önündeki en acil sorun telif değil, uygulamanın kendi oynatıcısıdır: video durduğunda üstüne opak bir katman konuyor ve YouTube altyazısı kapatılıyor, YouTube kuralları ikisini de yasaklıyor. İkinci sorun belgelerdir: katılımcı metni, evde geçen 10 günü ve dosya teslimini anlatmıyor. Resmî videoyu gömmek YouTube kurallarına uygun yapılabilir, ancak Türk hukukunda durumu belirsizdir. En büyük açık telif riski videoda değil, uygulamanın kendi içinde sakladığı repliklerdedir. 3–5 öğrenci kullanım sorunlarını gösterir, Türkçe öğrettiğini kanıtlayamaz. Bu pilot Google Play'in 12 kişi ve 14 gün şartını da karşılamaz. Bu rapor hukuki görüş değildir.

**Kanıt işaretleri.** [TM] tam metin veya ilgili bölümü okundu. [Ö] yalnızca özet görüldü. [İ] ikincil kaynak ya da arama özeti, asıl metin doğrulanmadı. [Yerel] 22 Aralık 2026'da proje dosyalarında görüldü, çalışan uygulamada denenmedi. İşaretsiz kural bilgileri notlarda okunan resmî sayfalara dayanır. "Çıkarım" denen yerler bu raporun yorumudur.

## Karar tablosu: pilot ve yayının şartları farklı

### Pilottan önce şart

| Yapılacak | Neden |
|---|---|
| Oynatıcı üstündeki katmanı kaldır, YouTube altyazısını zorla kapatma | YouTube kurallarına doğrudan aykırı görünüyor |
| WebView kimliğini uygulama kimliğinden üret | Şu an `https://sahne.app`; paket kimliği `app.sahne` |
| YouTube Şartları bağlantısını ve gizlilik politikası onayını ekle | YouTube her API istemcisinden istiyor; uygulama kodunda bağlantı bulunmadı [Yerel] |
| Replikleri kartların gerektirdiği satırlarla sınırla; tam metin ekleme | En büyük açık telif riski |
| "Lisans görüşmesi sürüyor" yazısını doğrula ya da kaldır | Projedeki yanıt takip tablosu boş |
| Aydınlatma metni ile ayrı açık rızayı 10 günlük akışa göre yeniden yaz | Mevcut metin 30 dakikalık oturumu anlatıyor |
| Araştırma mı, ürün denemesi mi, yazılı olarak seç | Araştırmaysa etik kurul onayı veri toplamadan önce gerekir |
| Kontrol sözcüklerini ve karar kurallarını önceden yaz | Sonradan eklenemez |
| İmza anahtarını yedekle, APK'yı her pilot telefonunda dene | Kurulum ve veri kaybı riski |

### Mağaza yayınından önce şart

| Yapılacak | Neden |
|---|---|
| Hak sahibinden replik, çeviri, uygulama içi gösterim ve ücretli kullanım için yazılı izin | FSEK istisnaları bu modeli açıkça korumuyor; Apple kanıt isteyebilir |
| Avukat görüşü | Türkiye'de gömme konusu çözülmüş değil |
| Android: en az 12 kişi, 14 kesintisiz gün kapalı test | Yeni bireysel hesaplarda üretim erişimi şartı |
| API 36 hedefi ve 16 KB uyumunu ölç | Yükleme engeli |
| Gizlilik politikası, Veri güvenliği formu, Apple gizlilik soruları ve bildirimi | Beyan ile gerçek davranış aynı olmalı |
| Her klibi ücretsiz bırakan gelir modeli | Gömülü videoyu izletmek için ücret alınamaz |
| Mağaza metninden izinsiz dizi adı, afiş, oyuncu, logo ve repliği çıkar | Apple 5.2 ret riski |

## YouTube gömmeye izin veriyor, bugünkü oynatıcıya vermiyor

YouTube, başkasının videosunu resmî oynatıcıyla göstermeye izin veriyor; uygulamanın satılmasını da yasaklamıyor ([Geliştirici Politikaları](https://developers.google.com/youtube/terms/developer-policies)). Belirli bir aralığı oynatmak belgelenmiş bir işlev. `seekTo()` sonrasında bitiş noktası geçerliliğini yitirdiği için her tekrarda yeniden uygulanmalı ([IFrame API](https://developers.google.com/youtube/iframe_api_reference)). Sabit kesitlerin ücretli öğrenme uygulamasında kullanımına dair resmî bir açıklama ise bulunamadı.

**Kod bu izne uymuyor.** `Oynatici.tsx`, video oynamıyorken YouTube başlığını ve önerilen videoları gizlemek için oynatıcının tamamını kaplıyor [Yerel]. YouTube, oynatıcının herhangi bir parçasının önüne katman konmasını yasaklıyor ([Asgari İşlevler](https://developers.google.com/youtube/terms/required-minimum-functionality)). Rehber, önerilen videoların engellenmesini de yapılmayacaklar arasında sayıyor; başlığın görünür kalmasını ve altyazı gibi standart özelliklerin azaltılmamasını istiyor ([Politika rehberi](https://developers.google.com/youtube/terms/developer-policies-guide)). Rehber oynat ve duraklat düğmeleri için katmana izin verse de tam kaplayan, başlığı gizleyen bir katman bu istisnaya sığmaz (çıkarım). `oynaticiHtml.ts` ayrıca YouTube altyazı modülünü kapatıyor [Yerel].

**Kimlik adresi de ters görünüyor.** Google, adresin alan adının uygulama kimliği olmasını istiyor ([Asgari İşlevler](https://developers.google.com/youtube/terms/required-minimum-functionality)). Paket kimliği `app.sahne`, kodun gönderdiği adres ise `https://sahne.app` [Yerel]. Beklenen değer `https://app.sahne` olur (çıkarım); gerçek telefonda sınanmalı.

**Boyut ve akış.** Oynatıcı en az 200 × 200 piksel olmalı. Dikey ekranda tam genişlik kullanılıyor [Yerel]; 16:9 oranında 200 piksel yükseklik için yaklaşık 356 piksel genişlik gerekir, dar telefonlar sınırın altına düşer. Video, oynat düğmesi dışında bir eyleme bağlanamaz ve izlemeye ödül verilemez ([III.F.3](https://developers.google.com/youtube/terms/developer-policies)). Puan, izlemeye değil cevaba verilmeli.

**Replik metninin kaynağı ayrı bir soru.** Kod yorumları, metin ve zamanların YouTube'un otomatik altyazısından alındığını söylüyor [Yerel]. YouTube veri kazımayı yasaklıyor ([III.E.6](https://developers.google.com/youtube/terms/developer-policies)). Hangi yöntemle alındığı dosyalardan anlaşılmıyor. Öğretmenin videoyu dinleyerek metni doğrulaması içerik kalitesini düzeltir, ama geçmişteki alma yöntemini ya da telifi çözmez.

## Asıl telif riski videoda değil, saklanan replikte

FSEK m. 33 yalnızca eğitim kurumlarında, kâr amaçsız ve yüz yüze eğitimi kapsıyor; uzaktan kullanılan uygulamaya uymuyor. M. 34 sinema eserlerini saymıyor. M. 35/1 kısa cümleler için tek makul dayanak, ama sonucu belirsiz. Diyalog yazarı eser sahipleri arasında; metnin kısmen çoğaltılması da hak sahibine ait ([FSEK](https://www.mevzuat.gov.tr/mevzuatmetin/1.3.5846.pdf)). Güvenli saniye ya da kelime sınırı bulunamadı.

**İçtihat uygulamanın aleyhine.** Yargıtay 11. Hukuk Dairesi'nin 2018 kararının, sinema eserini alıntı yapılabilecek eserler arasında görmediği aktarılıyor. İstanbul BAM'ın 2022 kararı da benzer yönde. İkisi de karar metninden değil, hukuk bürosu makalesinden okundu [İ] ([Gün + Partners](https://gun.av.tr/tr/goruslerimiz/makaleler/sinema-eserlerinde-iktibas-serbestisi)). Bu kararlar film sahnesiyle ilgili; dil uygulamasındaki repliğe uygulanan bir karar bulunamadı.

**Gömme için tablo daha olumlu, ama kesin değil.** AB Adalet Divanı, hak sahibinin teknik engelini aşan gömmeyi izne bağlıyor ([basın bülteni 36/21](https://curia.europa.eu/jcms/upload/docs/application/pdf/2021-03/cp210036en.pdf)). Serbest erişimli içeriğe bağlantı veya çerçeveleme ise genel olarak yeni bir iletim sayılmıyor [İ] ([Telif Akademi](https://telifakademi.ktb.gov.tr/TR-307692/hyperlinks.html)). Bu kararlar Türkiye'de bağlayıcı değil. Resmî kanal ve açık gömme en güçlü savunmadır, yazılı lisans değildir.

> **DOĞRULANMADI:** Bir hukuk bürosu, Yargıtay Ceza Genel Kurulu'nun yabancı sitelerden gömme kodu sunan bir siteyi FSEK m. 71'e aykırı bulduğunu yazıyor. Karar numarası vermiyor; iki hedefli arama kararı bulamadı ([Proaktif Hukuk](https://www.proaktifhukuk.com/dizi-ve-filmlerin-hak-sahibinin-izni-olmaksizin-internette-yayinlanmasi.html)). Var sayılarak karar verilmemeli, yok da sayılmamalı.

İzinsiz kullanımın sonucu hafif değil: hukuk davasında bedelin üç katına kadar talep, m. 71'de bir yıldan beş yıla kadar hapis veya adli para cezası öngörülüyor ([FSEK](https://www.mevzuat.gov.tr/mevzuatmetin/1.3.5846.pdf)). Bu, pilotun böyle bir sonuç doğuracağı anlamına gelmez.

**Pilot için önerim** sınırlı ve geri alınabilir kullanımdır: davetli 3–5 kişi, ücretsiz, yalnızca resmî gömme, kart için gereken satırlar, kaynak gösterimi ve hak sahibi itiraz ederse hemen kaldırma. Bu, riski azaltır; hak yaratmaz. Pilot beklerken yayıncının dijital lisans birimine küçük, süreli bir izin için yazılmalı. İzin; bölüm ve zaman kodlarını, metni saklama ve göstermeyi, çeviriyi, ülke ve süreyi, ücretli kullanımı ve diğer hak sahiplerine ilişkin güvenceyi ayrı ayrı saymalı. FSEK m. 52 yazılı şekil ve hakların tek tek gösterilmesini istiyor.

## Mağazada darboğaz 12 kişi, 16 KB ve içerik hakkı

**Google Play.** 13 Kasım 2023'ten sonra açılan bireysel hesapta en az 12 test kullanıcısı 14 gün kesintisiz kayıtlı kalmalı; inceleme genelde 7 gün veya daha kısa ([Play Yardım](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en)). APK pilotunun günleri sayılmaz (çıkarım). Kapalı test başladıktan sonra **en az üç hafta** ayır ve 15–20 kişi topla. Hesap ücreti tek seferlik 25 USD ([Play Yardım](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en)).

Yeni uygulamalar API 36 hedeflemeli ([hedef API](https://developer.android.com/google/play/requirements/target-sdk)). 1 Şubat 2027'den itibaren 16 KB sayfa boyutunu desteklemeyen güncellemeler yayımlanamayacak ([16 KB rehberi](https://developer.android.com/guide/practices/page-sizes)). Proje NDK 27.1 kullanıyor [Yerel]; bu uyumsuzluk kanıtı değil, ölçüm gereğidir. Android geliştirici doğrulaması doğrudan APK kurulumunu henüz etkilemiyor, 2027'de genişleyecek; Türkiye için ay açıklanmadı ([SSS](https://developer.android.com/developer-verification/guides/faq)).

**Apple.** iPhone pilotu için yıllık 99 USD üyelik gerekir ([Apple](https://developer.apple.com/programs/enroll/)). Öğrenciler harici test kullanıcısı olur; ilk derleme beta incelemesine gider ve derleme 90 gün yaşar ([TestFlight](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview/)). Bu yüzden ilk pilot Android'de yapılmalı. Kılavuzun 5.2 maddesi üçüncü taraf içerik için hak ya da açık izin arıyor ve kanıt isteyebiliyor ([App Review](https://developer.apple.com/app-store/review/guidelines/)). `app.json` açıklaması uygulamayı doğrudan Türk dizileriyle tanıtıyor [Yerel]. Google Play'in fikrî mülkiyet politikası incelenmedi.

**Gizlilik beyanı.** Play'de veri toplamayan uygulama da formu doldurmalı; SDK'ların gönderdiği veri hesaba katılır ([Veri güvenliği](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en)). Konuşma tanımada cihaz içi mod kodda zorunlu tutuluyor [Yerel]; gerçek telefonda ağ trafiğiyle doğrulanmadı. Taslak politikadaki "veri toplanmıyor" cevabı, YouTube oynatıcısının IP adresi ve izleme verisi işlemesi netleşmeden gönderilmemeli.

## Kodlu öğrenci verisi anonim değildir

**KVKK.** 3–5 kişilik grupta ana dil, düzey ve kod birlikte kişiyi belli edebilir; belgelerde "anonim" yerine "takma adlı" denmeli (çıkarım). Kanun, belirlenebilir kişiye ait her bilgiyi kişisel veri sayıyor ve veri alınırken bilgilendirme istiyor ([6698](https://www.mevzuat.gov.tr/MevzuatMetin/1.5.6698.doc)). Bilimsel amaç istisnası var, ama ürün denemesini kapsayacağı kesin değil.

Mevcut belgeler birbiriyle çelişiyor [Yerel]. Katılımcı metni yaklaşık 30 dakikalık bir oturumu anlatıyor, verinin test telefonunda kalacağını ve oturum sonunda silineceğini söylüyor. Pilot rehberi ise öğrencinin kendi telefonunda 10 gün kullanım, iki görüşme, ön ve son test ve dışa aktarılan dosyanın teslimini öngörüyor. **Bu metinle alınan onay, planlanan pilotu kapsamaz.** Çeviriler de insan tarafından doğrulanmamış. Dosyayı kabloyla ya da yüz yüze almak, WhatsApp ve e-postanın doğuracağı yurt dışı aktarım sorusunu ortadan kaldırır.

**Etik kurul.** Yalnızca ürünü düzelten bir deneme için genel bir etik kurul zorunluluğu bulunamadı. Tez, makale, TÖMER adına yürütme veya TÜBİTAK başvurusu varsa durum değişir. Örnek bir üniversite yönergesi onayı veri toplamadan önce şart koşuyor ve geriye dönük izin vermiyor ([OMÜ](https://www.omu.edu.tr/sites/default/files/yonergeler/omusosyalvebeseribilimlerarastirmalarietikkuruluyonergesi.pdf)). Senin kurumunun kuralı ayrıca sorulmalı. Onaysız pilot verisini sonradan makalede kullanmayı planlama.

## Beş kişi sorunu gösterir, etkiyi kanıtlamaz

Bir benzetim çalışmasında 5 kullanıcı sorunların ortalama %85'ini buldu; en kötü grupta oran %55'te kaldı [İ] ([Faulkner](https://doi.org/10.3758/BF03195514)). Hesapla: kullanıcıların %20'sinde görülen bir sorunu 3 kişide en az bir kez görme olasılığı %49, 5 kişide %67. 5 kişiden 5'i tamamlarsa bile gerçek oran için %95 aralık %48–100. Pilotlar hipotez testi için değil, uygulanabilirlik için yapılır [İ] ([Leon ve ark.](https://pmc.ncbi.nlm.nih.gov/articles/PMC3081994)).

| Pilot gösterebilir | Pilot gösteremez |
|---|---|
| Nerede takıldılar, hangi kart yanlış anlaşıldı | Uygulama Türkçe öğretiyor |
| 10 günlük akış ve kayıtlar çalışıyor mu | Bir altyazı ayarı diğerinden iyi |
| Kişi bazında çalışılan ve çalışılmayan sözcük farkı | Ana diller arasında fark var |
| Öğretmen kartları uygun buluyor mu | Mağazadaki 30 günlük tutunma |

Mevcut ölçütlerdeki "%60 tamamlama", "%40 dönüş" ve "ortalama +5 kelime" [Yerel] bu büyüklükte başarı kanıtı olmaz. Yerine "5 kişiden 4'ü" yaz ve karar kuralını sorunlara bağla: çekirdek akışı iki veya daha fazla kişi yardımsız bitiremezse genişletme durur. Bu eşik literatürden değil, yargıdan geliyor.

**Sözcük testini değiştir.** Aynı 26 sözcüğün önce ve sonra sorulması, artışın uygulamadan geldiğini göstermez. 13 kart sözcüğünü, zorluk ve tür bakımından eşlenmiş ve uygulamada geçmeyen 13 sözcükle karşılaştır. Son testi 10. günde, gecikmeli testi son maruziyetten en az 7 gün sonra yap. O arada bu sözcükler tekrar kuyruğuna girmemeli.

## Altyazıyı ilk izlemede aç, ikinci izlemeyi koru

**Altyazı.** Hedef dilde altyazının yararı iyi destekleniyor. 2013 meta-analizi dinleme ve sözcükte büyük etki bildiriyor [İ, özet] ([Montero Perez ve ark.](https://doi.org/10.1016/j.system.2013.07.013)). Sözcük üzerine başka bir meta-analiz aynı dilde altyazı için olumlu sonuç verdi, fakat çalışmalar arası farklılık çok yüksekti [TM] ([Systems](https://www.mdpi.com/2079-8954/10/5/133/htm)). Buna karşılık uygulamanın A2'de izledikten, B1'de cevaptan sonra altyazı açma kuralını sınayan çalışma bulunamadı. Tek sıra deneyi ilk izlemede altyazıya kısmi destek veriyor; sonuç dile göre değişti [Ö/İ] ([Winke ve ark. kaydı](https://www.lltjournal.org/item/68/)).

**Tekrar.** 122 öğrenenli çalışmada iki kez izleme, bir kez izlemeye göre anlamayı ve kalıp ifade öğrenmeyi artırdı [Ö] ([SSLA](https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/incidental-acquisition-of-multiword-expressions-through-audiovisualmaterials/EEC567ABD10F4BE6A440B963920C59C4)). Bu, üç ya da beş izlemenin daha iyi olduğunu göstermez. Yavaşlatmanın yararı tutarsız [İ] ([DTIC derlemesi](https://apps.dtic.mil/sti/pdfs/ADA550176.pdf)); 0.75 hız yardım düğmesi olarak kalmalı.

**Öneri:** A2'de ilk izleme Türkçe altyazılı, ikincisi altyazısız olsun. B1'de altyazı tek dokunuşla açılabilsin. Ek dinleme kartı altyazısız sorulsun, yoksa dinleme değil okuma ölçer. Kısa Türkçe sahneler üzerine doğrudan kanıt bulunamadığı için bunlar pilot varsayımıdır. Metin videonun üstünde değil, dışında gösterilmeli.

## Codex sonuçta aynı yerde, kanıtta daha dar

| Konu | Codex | Diğer notlar | Daha iyi kanıt |
|---|---|---|---|
| Gömme, ücret, 12 kişi/14 gün, pilotun sınırı | Aynı sonuç | Aynı sonuç | Eşit; resmî sayfalar ortak |
| Replik ve çeviri | Yüksek risk | En yüksek açık risk | Diğer notlar: içtihat ve m. 80 ekliyor |
| Gömmenin riski | "Düşük" | YouTube'da izinli, Türk hukukunda belirsiz | Diğer notlar: sözleşme ile telifi ayırıyor |
| Ücretli tekrar sistemi | "Daha güvenli" | Klibi ödeme arkasına koyma | Diğer notlar: Sahne'de tekrar kartı da klip oynatıyor [Yerel] |
| B1 ilk izleme | Altyazısız | Açık ya da tek dokunuşla | Hiçbiri kesin değil; diğer notlar sıra deneyine dayanıyor |
| Öğrenme ölçümü | 48 saat ve 7 gün hatırlama | Kontrol sözcüğü ve gecikmeli test | Diğer notlar: ara tekrarların etkisini ayırmaya çalışıyor |
| KVKK, etik kurul, Apple 5.2, 16 KB | Yok | Var | Diğer notlar |

Codex'in iki katkısı değerli. FSEK'te güvenli bir alıntı uzunluğu bulunmadığını açıkça yazıyor. Ayrıca dizi izleyen orta düzey öğrenenlerde hedef dil altyazısının dinlemede üstün çıktığı bir deneyi ekliyor ([PLOS ONE](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0158409)); bu deney İngilizce ve yaklaşık bir saatlik içerik üzerineydi, okuma düzeyi belirtilmediği için burada doğrulanmış sayılmıyor. Genel olarak diğer notlar daha güçlü, çünkü neyin tam metinden, neyin özetten geldiğini gösteriyor. Oynatıcı katmanı bulgusu iki taraftan da gelmiyor; bu rapor için yapılan kod okumasından geliyor.

## Avukata sorulacaklar

1. Resmî kanaldan, gömmesi açık videoyu uygulamada göstermek FSEK m. 25 kapsamında izin gerektirir mi? Açık gömme, m. 52'deki yazılı şekil olmadan geçerli rıza sayılır mı?
2. Ceza Genel Kurulu'na atfedilen gömme kararı var mı? Varsa numarası nedir ve resmî kanal videolarını kapsar mı?
3. Kartlardaki kısa replikler m. 35/1'e dayanabilir mi? 2018 tarihli karar buna engel mi?
4. Repliğin anlamını başka dilde veren doğru şık, çeviri veya işleme sayılır mı?
5. Replikler ve zamanlar otomatik altyazıdan alındıysa bunun sözleşme ve telif sonucu nedir? Metin yeniden mi üretilmeli?
6. Ücretsiz, davetli pilot ile ücretli mağaza sürümünün riski nasıl ayrılır? M. 80'deki eğitim istisnası ücretsiz sürüme yardım eder mi?
7. İzni kim verebilir: yayıncı, yapımcı, dağıtımcı? Senarist, oyuncu ve müzik hakları için hangi güvence istenmeli?
8. Dizi adını yalnızca kaynak göstermek için kullanmak marka veya telif sorunu doğurur mu?
9. Pilot KVKK m. 28 istisnasına girer mi? YouTube oynatıcısı ve dışa aktarım için hangi aydınlatma, rıza ve yurt dışı aktarım düzeni gerekir?
10. Türkiye dışındaki kullanıcılar için hangi ülkelerin telif ve veri koruma kuralları ayrıca incelenmeli?

## Sonuç

Sıra önemli: önce oynatıcı ve onam metni, sonra Android pilotu, onunla paralel izin yazışması ve Play hesabı. Böylece pilot, izin beklerken ucuz bir öğrenme aracı olur; ama pilotun iyi geçmesi izin sorununu küçültmez.

İzin gelmezse ürün tamamen ölmez. Özgün cümleler, özgün sorular ve resmî videoya yalın gömme ya da bağlantı ile daha dar bir sürüm denenebilir. Bu yüzden pilotta ayrıca şunu sor: öğrenciyi geri getiren şey dizinin kendisi mi, yoksa kart ve tekrar düzeni mi? Cevap, lisansa ne kadar bağımlı olduğunu gösterir.
