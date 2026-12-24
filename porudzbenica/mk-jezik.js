"use strict";
/* JEZIK KARTICE MARKICE (Vladimir 7.12.2026): padajući meni Srpski / English / Türkçe.
   Program uvek crta srpski; kad je izabran drugi jezik, prevod se radi odmah posle crtanja
   (tekst, placeholder, title) i za poruke (toast, confirm, alert).
   Izveštaji koji idu klijentu (Excel greške, mejl, spisak za brzu poštu) ostaju na srpskom.
   Novi tekst: dodati red  srpski|engleski|turski  u MK_REC (redosled nije bitan). */
const MK_JEZICI=[["sr","Srpski"],["en","English"],["tr","Türkçe"]];
const MK_REC=`Goveda – prvo obeležavanje|Cattle – first tagging|Sığır – ilk küpeleme
Ovce – prvo obeležavanje|Sheep – first tagging|Koyun – ilk küpeleme
Goveda – duplikati sa II|Cattle – duplicates with II|Sığır – II'li yedek küpe
Goveda – selekcijske (bez II)|Cattle – selection (no II)|Sığır – seleksiyon (II'siz)
Ovce – duplikati|Sheep – duplicates|Koyun – yedek küpe
Dupl. goveda II|Cattle dupl. II|Sığır yedek II
Dupl. ovce|Sheep dupl.|Koyun yedek
Odštampani fajlovi|Printed files|Basılan dosyalar
Odštampane fajlove|Printed files|Basılan dosyalar
Greške|Errors|Hatalar
Nije učitana Excel biblioteka (internet?)|Excel library not loaded (internet?)|Excel kütüphanesi yüklenmedi (internet?)
Nije učitana PDF biblioteka (internet?)|PDF library not loaded (internet?)|PDF kütüphanesi yüklenmedi (internet?)
U PDF-u nema teksta (verovatno je skeniran kao slika) – tražite od klijenta Excel.|The PDF has no text (probably scanned as an image) – ask the client for Excel.|PDF'te metin yok (muhtemelen resim olarak taranmış) – müşteriden Excel isteyin.
: ima samo slovo „|: only the letter “|: sadece harf “
“, a nema broja. Proverite spisak (možda je broj obrisan).|”, no number. Check the list (the number may have been deleted).|”, numara yok. Listeyi kontrol edin (numara silinmiş olabilir).
Ima samo slovo, a nema broja|Only a letter, no number|Sadece harf var, numara yok
Tražiti od klijenta ceo broj markice|Ask the client for the full tag number|Müşteriden tam küpe numarasını isteyin
cifara, a treba|digits, should be|hane, olması gereken
(možda je Excel obrisao nulu na početku). Ispravite spisak.|(Excel may have removed a leading zero). Correct the list.|(Excel baştaki sıfırı silmiş olabilir). Listeyi düzeltin.
Proveriti broj – verovatno fali nula na početku|Check the number – probably a leading zero is missing|Numarayı kontrol edin – muhtemelen baştaki sıfır eksik
nema slovo firme (I, F, K, H…).|has no company letter (I, F, K, H…).|firma harfi yok (I, F, K, H…).
Broj nema slovo (I, F, K, H…)|Number has no letter (I, F, K, H…)|Numarada harf yok (I, F, K, H…)
Tražiti od klijenta slovo sa markice|Ask the client for the letter on the tag|Müşteriden küpedeki harfi isteyin
brojeva se ponavlja u spisku (npr.|numbers repeat in the list (e.g.|numara listede tekrar ediyor (örn.
). Kod prvog obeležavanja svaki broj sme samo jednom.|). In first tagging each number may appear only once.|). İlk küpelemede her numara yalnızca bir kez olabilir.
Kod prvog obeležavanja broj sme samo jednom – štampa se jednom|In first tagging a number may appear only once – printed once|İlk küpelemede numara bir kez olabilir – bir kez basılır
brojeva se traži više od 2 puta (npr.|numbers are requested more than 2 times (e.g.|numara 2 kereden fazla isteniyor (örn.
). Isti broj se štampa najviše dva puta – ispravite spisak.|). The same number is printed at most twice – correct the list.|). Aynı numara en fazla iki kez basılır – listeyi düzeltin.
Broj se traži|Number requested|Numara isteniyor
Isti broj najviše 2 puta (obe markice) – izbačen iz štampe, proveriti sa klijentom|Same number at most 2 times (both tags) – removed from print, check with the client|Aynı numara en fazla 2 kez (iki küpe) – baskıdan çıkarıldı, müşteriyle kontrol edin
brojeva se štampa dva puta (obe markice).|numbers are printed twice (both tags).|numara iki kez basılır (iki küpe).
Šta piše u spisku|What the list says|Listede yazan
Greška|Error|Hata
Šta uraditi|What to do|Yapılacak
Ne mogu da zamenim „|Cannot replace “|Değiştirilemiyor: “
“ u folderu|” in the folder|” klasörde
– stari fajl je verovatno Read only (samo za čitanje). Skinite Read only (desni klik → Svojstva → odčekirajte „Samo za čitanje“) pa kliknite ponovo Za štampu.|– the old file is probably Read only. Remove Read only (right click → Properties → uncheck “Read-only”) and click To print again.|– eski dosya muhtemelen Salt okunur. Salt okunuru kaldırın (sağ tık → Özellikler → “Salt okunur” işaretini kaldırın) ve tekrar Baskıya tıklayın.
Učitavanje…|Loading…|Yükleniyor…
Učitavanje baze brojeva…|Loading the number base…|Numara tabanı yükleniyor…
Kolekcija markica nije dostupna:|Tag collection not available:|Küpe koleksiyonu kullanılamıyor:
Zaduženo|Assigned|Tahsis edilen
Na štampi|Printing|Baskıda
Odštampano|Printed|Basıldı
odštampano|printed|basıldı
fajl(ova)|file(s)|dosya
matrica još nije uneta|template not entered yet|şablon henüz girilmedi
Potvrda „Odštampano“ u Pripremljenim fajlovima automatski prebacuje fajl u odštampane.|Confirming “Printed” in Prepared files automatically moves the file to printed.|Hazır dosyalarda “Basıldı” onayı dosyayı otomatik olarak basılanlara taşır.
Kome je otišao broj?|Who got this number?|Bu numara kime gitti?
npr. RS7179651000, barkod ili broj čipa|e.g. RS7179651000, barcode or chip number|örn. RS7179651000, barkod veya çip numarası
Traži|Search|Ara
(Uprava)|(Directorate)|(Müdürlük)
(klijenti)|(clients)|(müşteriler)
Duplikati goveda sa II|Cattle duplicates with II|II'li sığır yedek küpe
Duplikati goveda|Cattle duplicates|Sığır yedek küpe
Duplikati ovce|Sheep duplicates|Koyun yedek küpe
Selekcijske goveda|Selection cattle|Seleksiyon sığır
Duplikati za goveda sa II|Duplicates for cattle with II|II'li sığır yedek küpe
Selekcijske za goveda|Selection for cattle|Sığır seleksiyon
Duplikati za ovce|Duplicates for sheep|Koyun yedek küpe
nema brojeva za „|no numbers for “|numara yok: “
grešaka – npr.|errors – e.g.|hata – örn.
grešaka (videće se u Radnom fajlu)|errors (will show in Working file)|hata (Çalışma dosyasında görünecek)
grešaka (npr.|errors (e.g.|hata (örn.
grešaka|errors|hata
upoz.|warn.|uyarı
tabela,|tables,|tablo,
tabela po|tables of|tablo, her biri
brojeva|numbers|numara
Brojeva|Numbers|Numara
broj brojeva|count of numbers|numara sayısı
markica|tags|küpe
markice|tags|küpe
Markica|Tag|Küpe
Baza brojeva nije učitana – osvežite stranicu|Number base not loaded – refresh the page|Numara tabanı yüklenmedi – sayfayı yenileyin
baza brojeva nije učitana – osvežite stranicu|number base not loaded – refresh the page|numara tabanı yüklenmedi – sayfayı yenileyin
čeka potvrdu u Bazi brojeva (ispod polja za ubacivanje)|awaiting confirmation in Number base (below the upload field)|Numara tabanında onay bekliyor (yükleme alanının altında)
(vrsta/datum ili kontrolna cifra)|(type/date or check digit)|(tür/tarih veya kontrol hanesi)
(vrsta/datum)|(type/date)|(tür/tarih)
baza brojeva|number base|numara tabanı
Baza brojeva|Number base|Numara tabanı
Bazi brojeva|Number base|Numara tabanı
Baze brojeva|Number base|Numara tabanı
); svi brojevi su već ranije pretvoreni|); all numbers were already converted earlier|); tüm numaralar daha önce dönüştürüldü
Svinje HID|Pigs HID|Domuz HID
Svinje|Pigs|Domuz
Goveda|Cattle|Sığır
Ovce|Sheep|Koyun
goveda|cattle|sığır
ovce|sheep|koyun
1. Vrsta životinje|1. Animal species|1. Hayvan türü
— izaberite —|— choose —|— seçin —
— izaberi —|— choose —|— seçin —
2. Tip štampe|2. Print type|2. Baskı türü
— prvo izaberite vrstu —|— first choose species —|— önce türü seçin —
Prvo izaberite 1. Vrsta životinje i 2. Tip štampe|First choose 1. Animal species and 2. Print type|Önce 1. Hayvan türü ve 2. Baskı türü seçin
Izabrali ste „|You chose “|Seçtiğiniz: “
“, a fajl liči na „|”, but the file looks like “|”, ama dosya şuna benziyor: “
“. Proverite pa kliknite Sačuvaj.|”. Check and click Save.|”. Kontrol edip Kaydet'e tıklayın.
Obrađujem|Processing|İşleniyor
Prvo obeležavanje|First tagging|İlk küpeleme
Ovi fajlovi NISU automatski obrađeni – proverite vrstu ili spisak:|These files were NOT processed automatically – check the type or list:|Bu dosyalar otomatik İŞLENMEDİ – türü veya listeyi kontrol edin:
ne mogu da pročitam:|cannot read:|okunamıyor:
Sačuvaj sve|Save all|Tümünü kaydet
Sačuvaj|Save|Kaydet
Ukloni|Remove|Kaldır
“ ima|” has|” içinde
Sačuvati ipak?|Save anyway?|Yine de kaydedilsin mi?
Greške će se videti i pri obradi.|Errors will also show during processing.|Hatalar işleme sırasında da görünecek.
U fajlu nema brojeva za „|The file has no numbers for “|Dosyada numara yok: “
Čuvam|Saving|Kaydediliyor
“ ne liči na „|” does not look like “|” şuna benzemiyor: “
Da li ipak da ga sačuvam kao „|Save it anyway as “|Yine de şu olarak kaydedilsin mi: “
– nije sačuvan|– not saved|– kaydedilmedi
– nema brojeva|– no numbers|– numara yok
Obradi|Process|İşle
Ubaci neobrađen fajl od Uprave|Upload an unprocessed file from the Directorate|Müdürlükten işlenmemiş dosya yükle
fajl se samo čuva – fajlove za laser pravite u|the file is only stored – make laser files in|dosya sadece saklanır – lazer dosyalarını şurada yapın:
Prevucite ovde fajl od Uprave (Excel, CSV) ili|Drag a file from the Directorate here (Excel, CSV) or|Müdürlük dosyasını buraya sürükleyin (Excel, CSV) veya
Prevucite ovde fajl (od Uprave ili tabelu klijenta – Excel, CSV) ili|Drag a file here (from the Directorate or a client table – Excel, CSV) or|Dosyayı buraya sürükleyin (Müdürlükten veya müşteri tablosu – Excel, CSV) veya
kliknite da ga izaberete gde je|click to choose where it is|nerede olduğunu seçmek için tıklayın
kliknite da izaberete|click to choose|seçmek için tıklayın
Štampaj za registrator|Print for the binder|Klasör için yazdır
Obriši|Delete|Sil
brojeva · najnoviji gore|numbers · newest on top|numara · en yeni üstte
Obrađeno|Processed|İşlendi
Nema fajlova.|No files.|Dosya yok.
Obrisati sirovi fajl „|Delete raw file “|Ham dosya silinsin mi: “
Nije sačuvano:|Not saved:|Kaydedilmedi:
Koliko brojeva u jednom fajlu?|How many numbers in one file?|Bir dosyada kaç numara?
— prvo izaberite tip —|— first choose type —|— önce türü seçin —
drugo…|other…|diğer…
(prošli put:|(last time:|(geçen sefer:
4. Markica od svakog broja|4. Tags per number|4. Numara başına küpe
kako piše u spisku|as in the list|listedeki gibi
po 1 markica|1 tag each|her birine 1 küpe
po 2 markice (obe)|2 tags each (both)|her birine 2 küpe (ikisi)
2. Tip markice|2. Tag type|2. Küpe türü
3. Veličina fajla|3. File size|3. Dosya boyutu
ceo spisak u jedan fajl|whole list in one file|tüm liste tek dosyada
c) …ili više klijenata u jedan fajl:|c) …or several clients in one file:|c) …veya birden çok müşteri tek dosyada:
Zbirni fajl|Combined file|Toplu dosya
ubacujte jedno po jedno, na kraju „Napravi fajl“|add them one by one, then “Make file”|tek tek ekleyin, sonunda “Dosya oluştur”
ime klijenta|client name|müşteri adı
narudžba iz aplikacije|order from the app|uygulamadan sipariş
Izbaci iz zbirnog|Remove from combined|Topludan çıkar
Još ništa nije ubačeno.|Nothing added yet.|Henüz bir şey eklenmedi.
+ Ubaci tabelu klijenta|+ Add client table|+ Müşteri tablosu ekle
ili narudžbu iz aplikacije:|or an order from the app:|veya uygulamadan sipariş:
Napravi fajl|Make file|Dosya oluştur
– red|– row|– satır
Pregledač je blokirao novi prozor – dozvolite iskačuće prozore|The browser blocked the new window – allow pop-ups|Tarayıcı yeni pencereyi engelledi – açılır pencerelere izin verin
Spisak po klijentima|List by client|Müşteriye göre liste
Štampaj|Print|Yazdır
klijent(a)|client(s)|müşteri
Za slanje (brza pošta)|For shipping (courier)|Gönderim için (kargo)
Markice br.|Tags no.|Küpe no.
Markica br.|Tag no.|Küpe no.
Naručio|Ordered by|Sipariş veren
Prvo desno, u okviru|First, on the right, in the box|Önce sağdaki kutuda
, izaberite vrstu životinje i tip markice. Zatim ovde izaberite neobrađeni fajl iz Baze brojeva ili ubacite tabelu klijenta.|, choose the animal species and tag type. Then choose an unprocessed file from the Number base here or add a client table.|, hayvan türünü ve küpe türünü seçin. Sonra burada Numara tabanından işlenmemiş bir dosya seçin veya müşteri tablosu ekleyin.
Desno, u okviru|On the right, in the box|Sağdaki kutuda
, izaberite još|, also choose|, ayrıca seçin:
a) Izaberite neobrađeni fajl iz Baze brojeva|a) Choose an unprocessed file from the Number base|a) Numara tabanından işlenmemiş dosya seçin
— izaberite fajl —|— choose file —|— dosya seçin —
— u Bazi brojeva nema fajlova za ovaj tip —|— no files of this type in the Number base —|— Numara tabanında bu türde dosya yok —
Učitaj|Load|Yükle
…ili ubacite fajl direktno:|…or upload a file directly:|…veya doğrudan dosya yükleyin:
Napomena – duplikati za ovce:|Note – sheep duplicates:|Not – koyun yedek küpe:
broj može biti napisan na bilo koji način, program ga uvek svodi na isti broj:|the number can be written in any way, the program always reduces it to the same number:|numara herhangi bir şekilde yazılabilir, program onu her zaman aynı numaraya indirger:
, ili broj, slovo i RS u različitim kolonama.|, or number, letter and RS in different columns.|, veya numara, harf ve RS farklı sütunlarda.
Oznaka države RS se podrazumeva|The country code RS is assumed|Ülke kodu RS varsayılır
– spisak može biti i bez nje. Isti broj se štampa najviše dva puta (ispale obe markice).|– the list can be without it. The same number is printed at most twice (both tags lost).|– liste onsuz da olabilir. Aynı numara en fazla iki kez basılır (iki küpe de düşmüş).
…ili nalepite brojeve (npr. iz mejla klijenta)|…or paste numbers (e.g. from the client's email)|…veya numaraları yapıştırın (örn. müşterinin e-postasından)
Nalepite brojeve u polje|Paste numbers into the field|Numaraları alana yapıştırın
Proveri nalepljeno|Check pasted|Yapıştırılanı kontrol et
Nalepljeno|Pasted|Yapıştırılan
Odustati od zbirnog fajla?|Cancel the combined file?|Toplu dosyadan vazgeçilsin mi?
Proveravam…|Checking…|Kontrol ediliyor…
Učitavam brojeve iz baze…|Loading numbers from the base…|Numaralar tabandan yükleniyor…
“, a tabela liči na „|”, but the table looks like “|”, ama tablo şuna benziyor: “
Ne mogu da pročitam fajl:|Cannot read file:|Dosya okunamıyor:
U spisku nije pronađen nijedan broj za „|No number found in the list for “|Listede numara bulunamadı: “
“. Da li je izabrana prava vrsta markica?|”. Was the right tag type chosen?|”. Doğru küpe türü mü seçildi?
3. Provera:|3. Check:|3. Kontrol:
Različitih brojeva|Distinct numbers|Farklı numara
⚠ Kontrola:|⚠ Check:|⚠ Kontrol:
Proverite izbor u koraku 1.|Check the choice in step 1.|1. adımdaki seçimi kontrol edin.
Ispravite spisak i ubacite ga ponovo –|Correct the list and upload it again –|Listeyi düzeltip tekrar yükleyin –
Izbaci pogrešne i napravi fajl (|Remove wrong ones and make file (|Hatalıları çıkar ve dosya oluştur (
nema ispravnih brojeva za štampu|no valid numbers to print|basılacak geçerli numara yok
Izbačeno iz štampe:|Removed from print:|Baskıdan çıkarılan:
(ostali brojevi idu u štampu):|(other numbers go to print):|(diğer numaralar baskıya gider):
Izveštaj za klijenta (|Report for the client (|Müşteri raporu (
) se preuzima sam kad kliknete „Napravi“ i čuva se u kartici|) downloads by itself when you click “Make” and is kept in the tab|) “Oluştur”a tıklayınca kendiliğinden iner ve şu sekmede saklanır:
, odakle ga šaljete klijentu.|, from where you send it to the client.|, oradan müşteriye gönderirsiniz.
Preuzmi izveštaj za klijenta|Download report for the client|Müşteri raporunu indir
brojeva je već ranije pretvoreno u tabele za „|numbers were already converted to tables for “|numara daha önce tablolara dönüştürüldü: “
Prvi red tabele za laser:|First row of the laser table:|Lazer tablosunun ilk satırı:
preskoči već napravljene|skip already made|önceden yapılanları atla
Prvi BR|First NO|İlk NO
Naziv fajla|File name|Dosya adı
u fajlu →|in file →|dosyada →
u fajlu|in file|dosyada
pogrešnih stavki iz štampe i napraviti fajl od ostalih?|wrong items from print and make the file from the rest?|hatalı kalem baskıdan çıkarılıp kalanlardan dosya yapılsın mı?
Preuzeće se Excel sa spiskom grešaka (šta je izbačeno i zašto).|An Excel with the error list will download (what was removed and why).|Hata listesiyle bir Excel inecek (neyin neden çıkarıldığı).
Spisak grešaka nije preuzet:|Error list not downloaded:|Hata listesi indirilmedi:
Da li ste sigurni da pravite „|Are you sure you are making “|Şunu yaptığınızdan emin misiniz: “
Izveštaj nije preuzet:|Report not downloaded:|Rapor indirilmedi:
Reformatiraj|Reformat|Yeniden biçimlendir
Reformatirati|Reformat|Yeniden biçimlendir
Reformatiram…|Reformatting…|Yeniden biçimlendiriliyor…
Reformatirano:|Reformatted:|Yeniden biçimlendirildi:
Nema brojeva za reformatiranje|No numbers to reformat|Yeniden biçimlendirilecek numara yok
sve neiskorišćene (|all unused (|tüm kullanılmayanlar (
fajlova, sada|files, now|dosya, şimdi
neiskorišćenih fajlova (|unused files (|kullanılmayan dosya (
fajlova ima stari naziv (npr.|files have an old name (e.g.|dosyanın eski adı var (örn.
fajlova po|files of|dosya, her biri
fajlova|files|dosya
Prvi:|First:|İlk:
Stari fajlovi se brišu.|Old files are deleted.|Eski dosyalar silinir.
Nije urađeno (ništa nije promenjeno):|Not done (nothing changed):|Yapılmadı (hiçbir şey değişmedi):
Novi fajlovi su napravljeni, ali|New files were made, but|Yeni dosyalar yapıldı, ama
starih nije obrisano – obrišite ih ručno|old ones not deleted – delete them manually|eski silinmedi – elle silin
Pravim…|Making…|Oluşturuluyor…
Svi brojevi su već ranije napravljeni – nema šta da se pravi|All numbers were already made – nothing to make|Tüm numaralar zaten yapıldı – yapılacak bir şey yok
Napravljeno|Made|Oluşturuldu
Izveštaj o greškama nije sačuvan u kartici Greške:|Error report not saved in the Errors tab:|Hata raporu Hatalar sekmesine kaydedilmedi:
Upisuje čekirani fajl pod imenom|Writes the checked file under the name|İşaretli dosyayı şu adla yazar:
koje EzCAD čita|that EzCAD reads|EzCAD'in okuduğu
Ponovo za štampu|To print again|Tekrar baskıya
Za štampu|To print|Baskıya
Odštampan|Printed|Basıldı
Preuzima fajl za laser – fajl na redu pod imenom iz matrice (|Downloads the laser file – the file in turn under the template name (|Lazer dosyasını indirir – sıradaki dosya şablon adıyla (
), ostale pod svojim imenom|), others under their own name|), diğerleri kendi adıyla
Kopiraj|Copy|Kopyala
čekirano:|checked:|işaretli:
čekirajte red|check a row|bir satır işaretleyin
na redu:|in turn:|sırada:
→ štampa se kao|→ printed as|→ şu olarak basılır
· na štampi od|· printing since|· baskıda, başlangıç
Čekaju na štampu (|Waiting to print (|Baskı bekleyenler (
štampa se po redu – beo je fajl koji je na redu|printed in order – the white one is next|sırayla basılır – beyaz olan sıradaki dosyadır
Čekiraj sve|Check all|Tümünü işaretle
(na štampi)|(printing)|(baskıda)
Nema tabela koje čekaju. Napravite ih u kartici|No tables waiting. Make them in the tab|Bekleyen tablo yok. Şu sekmede yapın:
Folder koji EzCAD čita:|Folder EzCAD reads:|EzCAD'in okuduğu klasör:
„Za štampu“ upisuje|“To print” writes|“Baskıya” şuraya yazar:
direktno ovde i prepisuje stari.|directly here and overwrites the old one.|doğrudan buraya, eskisinin üzerine.
Izaberite folder iz koga EzCAD čita tabele – inače fajl ide u Preuzimanja.|Choose the folder EzCAD reads tables from – otherwise the file goes to Downloads.|EzCAD'in tabloları okuduğu klasörü seçin – yoksa dosya İndirilenler'e gider.
Ovaj pregledač ne može da upisuje u folder – koristite Edge ili Chrome. Fajl ide u Preuzimanja.|This browser cannot write to a folder – use Edge or Chrome. The file goes to Downloads.|Bu tarayıcı klasöre yazamıyor – Edge veya Chrome kullanın. Dosya İndirilenler'e gider.
Čekirajte red ▶|Check row ▶|Satırı işaretleyin ▶
Štampa ide po redu – čekirajte samo ▶|Printing goes in order – check only ▶|Baskı sırayla gider – sadece ▶ işaretleyin
Upisano u folder|Written to folder|Klasöre yazıldı
kao „|as “|şu adla: “
“ (Excel 97-2003) – premestite ga u folder koji EzCAD čita.|” (Excel 97-2003) – move it to the folder EzCAD reads.|” (Excel 97-2003) – EzCAD'in okuduğu klasöre taşıyın.
“ (Excel 97-2003).|” (Excel 97-2003).|” (Excel 97-2003).
Preuzeto kao „|Downloaded as “|Şu adla indirildi: “
Sada postavite Read only:|Now set Read only:|Şimdi Salt okunur yapın:
desni klik na|right click on|sağ tık:
→ Svojstva → čekirajte „Samo za čitanje“ → U redu.|→ Properties → check “Read-only” → OK.|→ Özellikler → “Salt okunur” işaretleyin → Tamam.
Na redu:|In turn:|Sırada:
Da li je „|Is “|“
“ odštampan do kraja?|” printed completely?|” tamamen basıldı mı?
DA = ide u Odštampane fajlove, a sledeći fajl dolazi na red.|YES = goes to Printed files, and the next file comes in turn.|EVET = Basılan dosyalara gider, sıradaki dosya gelir.
→ odštampani|→ printed|→ basılanlar
Čekirajte red(ove)|Check row(s)|Satır(lar)ı işaretleyin
Čekirani fajl nije napravljen iz narudžbi klijenata|The checked file was not made from client orders|İşaretli dosya müşteri siparişlerinden yapılmadı
tabel(a)? Brojevi se vraćaju kao neobrađeni.|table(s)? Numbers return as unprocessed.|tablo? Numaralar işlenmemiş olarak geri döner.
Preimenovano|Renamed|Yeniden adlandırıldı
Preimenuj po novom pravilu|Rename by the new rule|Yeni kurala göre adlandır
Preimenovati|Rename|Yeniden adlandır
Radim…|Working…|Çalışıyor…
(ne znam vrstu – kolone:|(unknown type – columns:|(tür bilinmiyor – sütunlar:
(već uvezen)|(already imported)|(zaten içe aktarıldı)
· nije:|· not:|· değil:
Nije uvezeno:|Not imported:|İçe aktarılmadı:
Preuzmi|Download|İndir
Još ništa nije odštampano.|Nothing printed yet.|Henüz bir şey basılmadı.
Greške u spiskovima klijenata|Errors in client lists|Müşteri listelerindeki hatalar
izveštaj(a)|report(s)|rapor
Ispravni brojevi su otišli u štampu, a ovi su izbačeni. „📧 Pošalji“ preuzme Excel izveštaj i otvori mejl – priložite preuzeti Excel i pošaljite.|Valid numbers went to print and these were removed. “📧 Send” downloads the Excel report and opens an email – attach the downloaded Excel and send.|Geçerli numaralar baskıya gitti, bunlar çıkarıldı. “📧 Gönder” Excel raporunu indirir ve e-posta açar – inen Excel'i ekleyip gönderin.
Štampano|Printed|Basılan
Izbačeno|Removed|Çıkarılan
šta je izbačeno|what was removed|ne çıkarıldı
mejl klijenta|client email|müşteri e-postası
Mejl klijenta|Client email|Müşteri e-postası
Pošalji|Send|Gönder
Označi kao poslato|Mark as sent|Gönderildi olarak işaretle
Nema grešaka – svi spiskovi su bili ispravni.|No errors – all lists were valid.|Hata yok – tüm listeler doğruydu.
Obrisati ovaj izveštaj o greškama?|Delete this error report?|Bu hata raporu silinsin mi?
Da li je mejl poslat klijentu?|Was the email sent to the client?|E-posta müşteriye gönderildi mi?
DA = izveštaj se označava kao poslat.|YES = the report is marked as sent.|EVET = rapor gönderildi olarak işaretlenir.
tabele sa lasera po kojima se pravi svaki fajl · Excel 97-2003 · red 2 i poslednji red prazni|laser tables each file is made from · Excel 97-2003 · row 2 and last row empty|her dosyanın yapıldığı lazer tabloları · Excel 97-2003 · 2. satır ve son satır boş
Fajl koji EzCAD čita|File EzCAD reads|EzCAD'in okuduğu dosya
(par)|(pair)|(çift)
Proveri matricu sa lasera (.xls)|Check laser template (.xls)|Lazer şablonunu kontrol et (.xls)
: ne znam vrstu po imenu|: unknown type by name|: addan tür bilinmiyor
program pravi istu tabelu|program makes the same table|program aynı tabloyu yapıyor
– list „|– sheet “|– sayfa “
“, a program „|”, program “|”, program “
Zatvori|Close|Kapat
· nazad u Markice|· back to Tags|· Küpelere dön
Adresa|Address|Adres
Artikal|Item|Ürün
Broj ima|Number has|Numarada
Broj se ponavlja|Number repeats|Numara tekrarlanıyor
Broj|Number|Numara
Brojevi –|Numbers –|Numaralar –
Brojevi|Numbers|Numaralar
Datum unosa|Entry date|Giriş tarihi
Datum|Date|Tarih
Elektronske markice|Electronic tags|Elektronik küpeler
Selekcijske markice|Selection tags|Seleksiyon küpeleri
Ušne markice|Ear tags|Kulak küpeleri
Mikročipovi i čitači|Microchips and readers|Mikroçipler ve okuyucular
Aplikatori|Applicators|Aplikatörler
Fajl|File|Dosya
HITNO|URGENT|ACİL
Identifikacija|Identification|Kimlik
Izaberi…|Choose…|Seç…
Izaberi|Choose|Seç
Izbaciti|Remove|Çıkar
Klijent|Client|Müşteri
Kolone jedne markice|Columns of one tag|Bir küpenin sütunları
Komada|Pieces|Adet
Kom.|Pcs.|Adet
Kom|Pcs|Adet
Kriterijumi|Criteria|Kriterler
Matrice po vrsti markica|Templates by tag type|Küpe türüne göre şablonlar
Matrice|Templates|Şablonlar
Mesto|Place|Yer
Napravi tabele|Make tables|Tabloları oluştur
Napravi tabelu|Make table|Tablo oluştur
Napravio|Made by|Yapan
Napravi|Make|Oluştur
Nije obrisano|Not deleted|Silinmedi
Obrisati|Delete|Silinecek:
Odakle|Source|Kaynak
Odustani|Cancel|Vazgeç
Poslato|Sent|Gönderildi
nije poslato|not sent|gönderilmedi
Poslednji|Last|Son
Preostalo|Remaining|Kalan
Prepoznato kao|Recognized as|Şu olarak tanındı
Pripremljeni fajlovi|Prepared files|Hazır dosyalar
Pripremljenim fajlovima|Prepared files|Hazır dosyalar
Pripremljeno|Prepared|Hazırlanan
Promeni|Change|Değiştir
Provera|Check|Kontrol
Prvi|First|İlk
Prvo izaberite koliko brojeva u fajlu|First choose how many numbers per file|Önce dosya başına numara sayısını seçin
Prvo izaberite vrstu fajla|First choose the file type|Önce dosya türünü seçin
Radni fajl|Working file|Çalışma dosyası
Radnom fajlu|Working file|Çalışma dosyası
Radni list|Work log|İş kaydı
Raspored|Layout|Düzen
Red u spisku|Row in list|Listedeki satır
Red u tabeli|Row in table|Tablodaki satır
Redova u tabeli|Rows in table|Tablodaki satır
Red|Row|Satır
Spakovano|Packed|Paketlendi
Spisak|List|Liste
Stanje po vrsti markica|Status by tag type|Küpe türüne göre durum
Stanje|Status|Durum
broj brojeva|count of numbers|numara sayısı
Sve markice redom|All tags in order|Tüm küpeler sırayla
Telefon|Phone|Telefon
U redu|OK|Tamam
Ukupno|Total|Toplam
Uneo|Entered by|Giren
Uneto|Entered|Girilen
Uvezeno|Imported|İçe aktarıldı
Vrsta fajla|File type|Dosya türü
Vrsta|Type|Tür
Za koga su brojevi|Who the numbers are for|Numaralar kimin için
Za koga|For whom|Kimin için
bez datuma|no date|tarihsiz
brojeva u|numbers in|numara,
dato klijentu|given to client|müşteriye verildi
U rasponima je|In ranges there are|Aralıklarda
nema ga|not found|yok
nije izabran|not chosen|seçilmedi
proverava kartica Brojevi|checked by the Numbers tab|Numaralar sekmesi kontrol eder
uvoz gotove tabele|import of a ready table|hazır tablo içe aktarma
odštampane markice ·|printed tags ·|basılan küpeler ·
+ još jedan artikal|+ another item|+ bir ürün daha
Odštampano – tekući mesec|Printed – current month|Basılan – bu ay
Tekuća godina po mesecima|Current year by month|Bu yıl aylara göre
po mesecima|by month|aylara göre
Prvo izaberi svoje ime u Podešavanjima|First choose your name in Settings|Önce Ayarlar'da adınızı seçin
Izaberite za koga su brojevi pa sačuvajte.|Choose who the numbers are for, then save.|Numaraların kimin için olduğunu seçip kaydedin.
brojeva ima pogrešnu kontrolnu cifru (npr.|numbers have a wrong check digit (e.g.|numaranın kontrol hanesi yanlış (örn.
) – proverite unos|) – check the entry|) – girişi kontrol edin
Pronađeno|Found|Bulunan
… i još|… and|… ve
Nisu pronađeni brojevi markica ili čipova.|No tag or chip numbers found.|Küpe veya çip numarası bulunamadı.
Sačuvaj u bazu brojeva|Save to number base|Numara tabanına kaydet
Uneti brojevi ·|Entered numbers ·|Girilen numaralar ·
· uneo|· entered by|· giren
Još nema unetih brojeva.|No numbers entered yet.|Henüz numara girilmedi.
Tražim…|Searching…|Aranıyor…
Barkod → broj markice|Barcode → tag number|Barkod → küpe numarası
Kontrolna cifra ne odgovara – proverite da li je broj dobro prepisan.|Check digit does not match – check that the number was copied correctly.|Kontrol hanesi uyuşmuyor – numaranın doğru yazıldığını kontrol edin.
· raspon|· range|· aralık
porudžbina|order|sipariş
Otvori|Open|Aç
nije pronađen ni u jednoj pošiljci.|was not found in any shipment.|hiçbir gönderide bulunamadı.
U bazi naručenih brojeva:|In the base of ordered numbers:|Sipariş edilen numaralar tabanında:
postoji|exists|var
· uneto|· entered|· girildi
svi brojevi su u bazi brojeva|all numbers are in the number base|tüm numaralar numara tabanında
u bazi brojeva nema|not in the number base|numara tabanında yok
Od|From|Başlangıç
Do|To|Bitiş
Pripremljeni|Prepared|Hazır
Odštampani|Printed|Basılan
kartici|tab|sekmesinde
npr.|e.g.|örn.
Uprava|Directorate|Müdürlük
klijenti|clients|müşteriler
brojevi su uneti kao|numbers were entered as|numaralar şu olarak girildi:
, a artikal je za:|, but the item is for:|, ama ürün şunun için:
Uputstvo|Instructions|Kılavuz
Jezik|Language|Dil`.split("\n").map(l=>l.split("|"));

const mkJez=()=>{try{return localStorage.getItem("mkLang")||"sr"}catch(e){return"sr"}};
const mkJezKomp={};
function mkJezRe(l){if(mkJezKomp[l])return mkJezKomp[l];const ix=l==="en"?1:2,M=new Map();MK_REC.forEach(r=>{if(r[0]&&r[ix])M.set(r[0],r[ix])});
  // granica reči se proverava samo tamo gde ključ počinje/završava slovom ili cifrom („Da li je „“ sme da stoji tik ispred imena fajla)
  const W=/[\p{L}\p{N}_]/u,K=[...M.keys()].sort((a,b)=>b.length-a.length).map(k=>(W.test(k[0])?"(?<![\\p{L}\\p{N}_])":"")+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+(W.test(k.slice(-1))?"(?![\\p{L}\\p{N}_])":""));
  return mkJezKomp[l]={M,re:new RegExp(K.join("|"),"gu")}}
function mkPrevedi(s,l){l=l||mkJez();if(l==="sr"||!s||!/\p{L}/u.test(s))return s;const{M,re}=mkJezRe(l);return String(s).replace(re,x=>M.get(x)??x)}
// da li je sada otvorena kartica Markice (ili Radni list u njoj) sa stranim jezikom
const mkJezAkt=()=>mkJez()!=="sr"&&!!document.querySelector("#main .mk-wrap");
const MK_JEZ_ATR=["placeholder","title","aria-label"];
function mkPrevediDom(root){if(!root||!mkJezAkt())return;const l=mkJez();
  if(root.nodeType===3){const p=root.parentElement;if(p&&!p.closest("script,style,textarea,.mk-noi18n")){const n=mkPrevedi(root.nodeValue,l);if(n!==root.nodeValue)root.nodeValue=n}return}
  if(root.nodeType!==1||root.closest?.(".mk-noi18n"))return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:t=>t.parentElement?.closest("script,style,textarea,.mk-noi18n")?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const T=[];while(w.nextNode())T.push(w.currentNode);T.forEach(t=>{const n=mkPrevedi(t.nodeValue,l);if(n!==t.nodeValue)t.nodeValue=n});
  [root,...root.querySelectorAll("[placeholder],[title],[aria-label]")].forEach(e=>{if(e.closest(".mk-noi18n"))return;MK_JEZ_ATR.forEach(a=>{const v=e.getAttribute&&e.getAttribute(a);if(v){const n=mkPrevedi(v,l);if(n!==v)e.setAttribute(a,n)}})})}
// padajući meni (crta ga renderMarkice desno od podkartica)
function mkJezHtml(){const j=mkJez();return '<label class="mk-jez mk-noi18n" title="Jezik / Language / Dil">🌐<select id="mkLang" aria-label="Jezik / Language / Dil">'+MK_JEZICI.map(([k,n])=>'<option value="'+k+'"'+(k===j?" selected":"")+'>'+n+'</option>').join("")+'</select></label>'}
function mkJezVezi(m){const s=m.querySelector("#mkLang");if(s)s.onchange=()=>{try{localStorage.setItem("mkLang",s.value)}catch(e){}renderMarkice()};mkPrevediDom(m)}
// posmatrač: sve što se docrta u Markicama (rezultati, poruke) prevodi se odmah
(function(){const start=()=>{const ob=new MutationObserver(L=>{if(!mkJezAkt())return;L.forEach(x=>x.addedNodes.forEach(n=>mkPrevediDom(n)))});
    ["#main","#toast"].forEach(s=>{const e=document.querySelector(s);if(e)ob.observe(e,{childList:true,subtree:true})})};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
  ["confirm","alert","prompt"].forEach(f=>{const o=window[f];if(typeof o!=="function")return;window[f]=function(msg,...a){return o.call(window,mkJezAkt()?mkPrevedi(String(msg??"")):msg,...a)}})})();

/* UPUTSTVO ZA MARKICE (Vladimir 7.12.2026: „i uputstva su na izabranom jeziku“)
   Pisano posebno za svaki jezik (ne prevodi se rečnikom). Izmena: promeniti isti korak u sva tri jezika. */
const MK_UPUT={
sr:[["Dva lasera – svaki radi samo svoje",`<ul><li><b>LASER1 i LASER2 su odvojene mašine</b>, svaka sa svojim računarom. Program je isti, a prijava kaže na kom ste laseru.</li><li>Fajlove od Uprave i fajlove za štampu pravite <b>samo na računaru lasera</b> koji će ih štampati. Svaki fajl dobija oznaku tog lasera i ona se ne menja.</li><li>Ime fajla nosi oznaku lasera, na primer <b>Goveda_stampa_L2_br03_…</b>, pa se u Radnom listu i Odštampanim odmah vidi gde je rađen.</li><li>Pre čuvanja ubačenog fajla program uvek pokaže <b>PROVERITE PRE ČUVANJA</b>: vrstu, broj brojeva i raspon. Ako nešto nije tačno, kliknite <b>Otkaži</b> i ništa se ne čuva.</li><li>Na laserskom računaru MOST čuva kopije: Radni list za svaki dan (C:\GREENLAB MARKICE\RADNI LIST) i spisak brojeva svakog odštampanog fajla (ODSTAMPANO).</li><li>Laser vidi samo svoju Bazu brojeva, svoje pripremljene, štampu, odštampane i svoj Radni list.</li><li>Ako je broj već kod drugog lasera, program staje: <b>„⛔ STOP – broj … je već na LASER…“</b> i fajl se ne pravi. Duplikati i selekcijske se ne proveravaju, jer se isti broj ponovo štampa.</li><li><b>Kvar lasera:</b> njegovi brojevi čekaju popravku. Za ispravan laser naručite nove brojeve od Uprave i unesite ih na njegovom računaru.</li><li><b>Radni list</b> kod administratora sabira oba lasera: dugmad <b>SVI · LASER1 · LASER2 · RUČNO</b>.</li><li>Od <b>01.01.2027.</b> fajl može da napravi samo laserski nalog. Do tada nalog koji nije laser dobija upozorenje.</li></ul>`],
 ["Redosled rada",`<ol><li><b>Baza brojeva</b> – ubacite fajl sa brojevima od Uprave.</li><li><b>Radni fajl</b> – napravite tabele za laser (od Uprave ili od spiska klijenta).</li><li><b>Pripremljeni fajlovi</b> – fajl po fajl šaljete na laser i potvrđujete da je odštampan.</li><li><b>Radni list</b> – sam se puni dok se štampa preko <b>🖨 Štampe</b>.</li><li><b>Greške</b> – pošaljete klijentu spisak brojeva koji nisu štampani.</li></ol>`],
 ["Glavni meni i ‹ Nazad",`<ul><li>Kartica <b>Markice</b> se uvek otvara na <b>glavnom meniju</b> – pločice za sve delove (Štampa, Stanje, Baza brojeva, Radni fajl, Pripremljeni, Odštampani, Zaduživanje, Radni list, Greške, Matrice, Uputstvo). Jezik se bira samo ovde.</li><li>Kad je nešto na laseru, pločica <b>Štampa</b> je crvena: „ŠTAMPA – u toku“.</li><li>U svakom delu gore stoji samo njegov naziv. Nazad u glavni meni: crveno dugme <b>‹ Nazad</b> gore levo.</li></ul>`],
 ["Stanje",`<ul><li>Pločice gore: koliko je brojeva zaduženo, pripremljeno, na štampi, odštampano i koliko je preostalo.</li><li>Tabela <b>Stanje po vrsti markica</b> pokazuje isto za svaku vrstu.</li><li><b>🔎 Kome je otišao broj?</b> – upišite broj markice, barkod ili broj čipa i pritisnite <b>Traži</b>.</li></ul>`],
 ["Baza brojeva",`<ol><li>Prevucite fajl od Uprave (Excel, CSV) u okvir ili kliknite na okvir i izaberite fajl.</li><li>Program sam prepozna vrstu. Ako traži potvrdu, izaberite vrstu i pritisnite <b>Sačuvaj</b>.</li><li>Fajl čeka kao neobrađen dok ne pritisnete <b>Obradi</b>, a onda ide u <b>Radni fajl</b>.</li><li><b>🖨</b> štampa spisak za registrator.</li></ol>`],
 ["Radni fajl – pravljenje tabela za laser",`<ol><li>Desno izaberite <b>1. Vrsta životinje</b> i <b>2. Tip markice</b>, zatim <b>3. Veličina fajla</b> (koliko brojeva u jednom fajlu). Za duplikate i <b>4. Markica od svakog broja</b>.</li><li>Izvor brojeva: <b>a)</b> neobrađeni fajl iz Baze brojeva, <b>b)</b> tabela klijenta (Excel, CSV ili PDF) ili nalepljeni brojevi iz mejla, <b>c)</b> <b>📦 Zbirni fajl</b> – više klijenata jedan po jedan, pa <b>Napravi fajl</b>.</li><li>Program proveri brojeve. Pogrešni se sami izbacuju iz štampe, a izveštaj za klijenta ide u karticu <b>Greške</b>.</li><li>Proverite prvi red, prvi BR i naziv fajla, pa pritisnite <b>Napravi</b>. Tabele idu u <b>Pripremljene fajlove</b>.</li></ol>`],
 ["Pripremljeni fajlovi – štampa na laseru",`<ol><li>Vrstu markica birate iz <b>padajućeg menija</b> gore.</li><li>Prvi put kliknite <b>📁</b> i izaberite folder iz koga EzCAD čita tabele (Edge ili Chrome).</li><li>Štampa ide po redu: čekirajte red sa <b>▶</b> i pritisnite <b>⬇ Za štampu</b>. Fajl se upisuje pod imenom koje EzCAD čita.</li><li>Read only se više <b>ne</b> postavlja. U EzCAD-u kalup uvek stoji na redu 2 i posle štampe se <b>ne čuva</b>.</li><li>Odštampajte u EzCAD-u.</li><li>Ako štampa mora da stane (kraj dana, kvar), na ekranu <b>🖨 Štampa</b> kliknite <b>⏸ PREKID – nastavi kasnije</b>: u laser se upisuje samo ostatak fajla, a kalup zatvorite bez čuvanja. Nastavak opet kreće od reda 2.</li><li>Kad je ceo fajl odštampan, pritisnite <b>✓ Odštampan</b>. Fajl ide u Odštampane, a na red dolazi sledeći.</li><li><b>🧾 Spisak po klijentima</b> – spisak za razdvajanje i slanje brzom poštom (ime klijenta stoji kod njegove prve markice).</li></ol>`],
 ["🖨 ŠTAMPA – KRATKO (za radnika)",`<div style="font-size:1.25rem;line-height:1.4"><p style="background:#000;color:#fff;padding:3px 10px;font-weight:900">1. POKRETANJE</p><ol><li>Upali <b>laser</b>, pa <b>računar</b>.</li><li>Otvori <b>EzCAD</b>.</li><li>Otvori <b>GREENLAB MARKICE → Štampa</b>. Upiši ko štampa.</li><li>Izaberi fajl (boja = vrsta markice).</li><li>U EzCAD-u otvori <b>kalup za taj fajl</b>.</li><li>Crvena poruka <b>STOP – … odštampan do kraja</b> se gasi dugmetom <b>✕ UGASI</b> (gasi se samo ta poruka).</li><li>HID se broji sam: svaki odštampan HID kalup = +6 životinja u Radnom listu.</li><li>Brojanje (AUTO +1) radi samo, nema dugmeta. Ako piše crveno MOST ✕, brojanje ne radi – zovi Vladimira.</li></ol><p style="background:#000;color:#fff;padding:3px 10px;font-weight:900">2. RAD</p><ol><li>Stavi markice, pritisni <b>pedalu</b>.</li><li>Posle <b>prvog</b> kalupa uporedi brojeve na markicama sa slikom <b>1 NA REDU</b>.</li><li>Dalje <b>samo pedala</b>. Aplikacija sama broji.</li></ol><p style="font-size:1rem">EzCAD posle otvaranja može da pokaže stari broj – to je u redu, štampa tačan.</p><p style="background:#000;color:#fff;padding:3px 10px;font-weight:900">3. GAŠENJE</p><ol><li>U aplikaciji <b>PREKID</b> (na sredini) → OK. Obavezno pre zatvaranja!</li><li>Zatvori kalup <b>BEZ čuvanja</b> (Save → <b>No</b>).</li><li>Zatvori EzCAD i aplikaciju, ugasi laser.</li></ol><p style="background:#c8102e;color:#fff;padding:3px 10px;font-weight:900">STANI I ZOVI VLADIMIRA AKO</p><ol><li>brojevi na markicama nisu isti kao u aplikaciji,</li><li>jutarnja provera je crvena ili piše <b>MOST ✕</b>.</li></ol><p style="font-size:1rem">EzCAD nikad ne spuštaj na traku. Kalup nikad ne čuvaj. Posle probne štampe klikni VRATI NAZAD, da se proba ne broji. HID kalupi se ne broje. Za štampu na papiru: Drive → ZA LASER RACUNAR → UPUTSTVO ZA STAMPU.pdf</p></div>`],
 ["🐷 Svinje bele i žute – kese i kutije (24.12.2026)",`<ul><li><b>Kesa = 50 brojeva</b> (50 markica), <b>kutija = 20 kesa = 1000 komada</b>. Isto za bele i žute; žute se obično raspakuju. (Broj u kesi Vladimir još proverava.)</li><li>U Štampi, ispod trake fajla, piše npr. „🛍 Kesa 3 od 50 · 28 / 50 brojeva · Kutija 1 · kesa 3. od 20“.</li><li>Kalup ima 6 brojeva, a 50 nije deljivo sa 6, pa neki kalupi dele kesu. Tada piše narandžasto <b>✂ OVAJ KALUP DELI KESE</b> i tačno koji brojevi idu u koju kesu.</li><li>Kad se kesa ili kutija napuni, čuje se pištanje i otvori se labela (SVINJE BELE/ŽUTE, prvi i poslednji broj, KESA n/20 · 50 kom ili KUTIJA n · 20 KESA · 1000 kom, QR, GREENLAB i kontakt). Labela se može otvoriti i dugmetom <b>🏷 Labela kese / kutije</b>.</li></ul>`],
 ["🟣 Okrugle, okrugle farmske i C-76 – kese (24.12.2026)",`<ul><li>Ove markice se štampaju za jednog klijenta (jedan fajl = jedan klijent) i <b>ne zadužuju se</b> u bazi Uprave.</li><li><b>Okrugle i okrugle farmske:</b> laser štampa samo muške, 9 po kalupu; ženske idu <b>blanko</b> u kesu. Kesa = <b>100 pari</b> (100 odštampanih muških + 100 ženskih blanko; pakuje se po 20 na crnom kalupu, 5 kalupa).</li><li><b>C-76:</b> laser štampa 3 para po kalupu (muška i ženska). Kesa = <b>50 pari</b> (pakuje se po 10 pari na kalupu).</li><li><b>Kutija:</b> ako porudžbina ima više kesa, sve kese idu u jednu kutiju. Kod poslednje kese u prozoru labele piše „📦 OVO JE POSLEDNJA KESA“ i dugme <b>🖨 Kesa + kutija</b> štampa obe labele. Labela kutije: vrsta, boja, farma, raspon cele porudžbine, KUTIJA · n KESE · broj pari. Dugme <b>🏷 Labela kutije</b> je i u zelenom okviru.</li><li>Ako je samo jedna kesa, kutije nema. U Štampi piše „🛍 Kesa 2 od 5 · 37 / 100 pari“. Kalup koji deli kese: narandžasto <b>✂ OVAJ KALUP DELI KESE</b>.</li><li>Kad se kesa napuni: pištanje i labela – vrsta, farma/tekst, raspon brojeva od – do, KESA n/ukupno · broj pari, GREENLAB i kontakt.</li><li><b>🎨 Boja:</b> u zelenom okviru Štampe izaberite boju markica (CRVENA, ZELENA, PLAVA, BELA, NARANDŽASTA, ROZE) – jednom za ceo fajl. Boja ide na labelu i u QR. Dok boja nije izabrana, polje je crveno, na labeli piše „BOJA ?“ i labela neće da se štampa.</li><li>Selekcijske goveda (duplikati bez II) i dalje se pakuju ručno, bez labele.</li></ul>`],
 ["👤 Goveda duplikati – labela za svakog klijenta (24.12.2026)",`<ul><li>Duplikati goveda štampaju se iz baze, a u jednom fajlu ima više klijenata. Svaki klijent ide u <b>svoju kesu</b>.</li><li>U Štampi, u plavom okviru, piše koji je klijent na redu, npr. „👤 Klijent 2 od 4 · PETAR PETROVIĆ · 1 / 2 kom“.</li><li>Kad se odštampaju sve markice jednog klijenta, čuje se pištanje i otvori se labela: GOVEDA DUPLIKATI, naziv klijenta, KOMADA n, 1 KESA, GREENLAB i kontakt. Ako dva klijenta završe u istom kalupu, nudi se <b>Štampaj labele za sve</b>.</li><li>Kalup ima 2 broja; kad kalup deli dva klijenta, piše narandžasto <b>✂ OVAJ KALUP DELI KLIJENTE</b> i koji broj ide kome.</li><li>Dugme <b>🏷 Sve labele</b> štampa labele za sve klijente iz fajla odjednom; <b>🏷 Labela klijenta</b> – jednu, uz izbor klijenta, a naziv i broj komada mogu se ispraviti.</li></ul>`],
 ["🛍 Ovce duplikati – jedna kesa (24.12.2026)",`<ul><li>Za svaku porudžbinu pravi se <b>poseban fajl</b>, a u imenu fajla stoji kupac (npr. OVCE DUPLIKATI VS SID.xls).</li><li>Cela porudžbina ide u <b>jednu kesu</b>. Bitan je samo ukupan broj odštampanih markica, ne da li je neki broj odštampan dva puta.</li><li>Kad je fajl odštampan, čuje se pištanje i otvori se labela: OVCE DUPLIKATI, ime klijenta, KOMADA n, 1 KESA, GREENLAB i kontakt. Ime klijenta se može ispraviti pre štampe.</li><li>Dugme <b>📄 Spisak za kesu (A4)</b> štampa spisak svih brojeva koji se stavlja u kesu.</li><li>Duplikati ovaca se <b>ne zadužuju</b> u bazi Uprave (ovce prvo obeležavanje se zadužuju).</li></ul>`],
 ["🐑 Ovce – kese i kutije (24.12.2026)",`<ul><li><b>Kesa = 60 brojeva</b> (120 markica, Double ID) = tačno <b>15 kalupa</b>, pa kalup nikad ne deli kesu. <b>Kutija = 8 kesa = 480 brojeva</b> (960 markica).</li><li>U Štampi, ispod trake fajla, piše npr. „🛍 Kesa 3 od 146 · 28 / 60 brojeva · Kutija 1 · kesa 3. od 8“.</li><li>Kad se kesa napuni, čuje se pištanje i sama se otvori <b>labela kese</b> sa rasponom (OD – DO, 60 br. · 120 mark., QR). Svaka kesa ima svoj raspon i svoju labelu, jer neko može da naruči i jednu kesu. Posle 8 kesa otvori se <b>labela kutije</b>.</li><li>Dugmad <b>🏷 Labela kese</b> i <b>🏷 Labela kutije</b>: ponovna štampa ili labela za ranije kese – upišite broj kese.</li><li>Kese se broje od početka fajla; poslednja kesa fajla može biti nepuna (labela pokazuje tačan broj).</li></ul>`],
 ["🐷 HID – evidencija štampe (24.12.2026)",`<ul><li><b>Kako se štampa HID:</b> u Štampi, u ružičastom okviru <b>🐷 HID ŠTAMPA</b>, iz padajućeg menija izaberite HID (farma · broj). U EzCAD-u otvorite isti kalup i štampajte. Ako je u EzCAD-u otvoren drugi HID, izađe crveno upozorenje.</li><li>U okviru se vidi: <b>Danas</b>, <b>Kesa</b> (do 200) i <b>Kutija</b> (do 1000). Kad se kesa napuni, čuje se pištanje i poruka <b>KESA PUNA</b>: 200 muških u jednu kesu, 200 ženskih u drugu. <b>Na kese se labela ne lepi</b> (providne su i stoje u kutiji). Kad se napuni kutija (5 + 5 kesa = 1000 kom), sama se otvori <b>labela kutije</b>.</li><li><b>🏷 Labela kutije</b> štampa labelu i za nepunu kutiju (kraj porudžbine). Na HID kese se labela ne štampa. <b>Kad kesa (ili manja količina) ide sama</b>: kliknite 🏷 Labela kutije i u polje <b>Komada</b> upišite traženu količinu (npr. 200, 300) – štampa se ista labela kao za kutiju, sa tom količinom. Broj, komade i datum možete promeniti pre štampe. Sve labele su na istoj rolni 60×40 mm. Labela kutije ima logo i QR kod (farma, HID, kutija, komada, datum).</li><li><b>✎ Ručni upis / ispravka</b>: za štampu koja nije zabeležena (npr. HID odštampan pre ove izmene) upišite komade; za ispravku naniže upišite minus (npr. -6).</li><li>Dok ne stigne Zebra ZD220d, labele se probno štampaju na običnom štampaču.</li><li>HID markice se sada <b>same upisuju u Radni list</b>: kad je u EzCAD-u otvoren HID kalup i laser ga odštampa, program upiše <b>+6 životinja</b> (1 kalup = 12 markica = 6 muških + 6 ženskih = 6 pari = 6 životinja).</li><li>Ne treba ništa klikati i ne mora biti izabran fajl u Štampi. Posle svakog kalupa dole izađe poruka, npr. „HID CARNEX BECEJ 801003006112: +6 kom · danas 18 kom (18 muških + 18 ženskih)“.</li><li>1 komad = 1 životinja = 1 par (muška + ženska). Kutija 1000 kom = 1000 muških + 1000 ženskih.</li><li>Farma i HID broj se čitaju iz <b>imena kalupa</b> (npr. CARNEX BECEJ_HID_801003006112). Zato svaki HID kalup mora u imenu da ima HID broj od 12 cifara. Kalup bez broja (HID MATRICA, HID RADNI) se ne upisuje: čuje se pištanje i izađe STOP.</li><li>U Radnom listu HID stoji kao „MARKICA SVINJE HID“, sa farmom i HID brojem u napomeni.</li><li>Za zaduženje u Upravi (tip farme ZATVOREN, HID, broj markica) i za pakovanje (kesa 200, kutija 1000) broj se uzima iz Radnog lista.</li></ul>`],
 ["✅ AUTO +1 uvek uključen (24.12.2026)",`<ul><li>AUTO +1 je na laserima <b>uvek uključen</b>; oznaka se više ne prikazuje, jer nema šta da se bira.</li><li>+1 se upisuje samo kad je u EzCAD-u otvoren kalup iste vrste kao izabrani fajl (svinje, goveda, ovce). Pogrešan kalup: zvuk i STOP, ništa se ne upisuje.</li><li>HID kalupi se ne broje (samo poruka).</li><li>Posle probne štampe klikni <b>VRATI NAZAD</b>, da se proba ne računa.</li><li>Zaštita ne razlikuje bele od žutih svinja ni štampu od duplikata – izbor fajla mora da odgovara kalupu.</li></ul>`],
 ["🌍 Duplikati goveda – strane oznake zemlje (24.12.2026)",`<ul><li>Za duplikate goveda (sa II i bez II) umesto RS može i oznaka druge zemlje: DE, AT, HU, CZ, DK i druge.</li><li>U spisku: <b>DE 12 345 6789012</b> u jednom polju, ili oznaka u jednoj koloni, a broj u drugoj. RS radi kao do sada.</li><li>Na markici je najviše poslednjih 10 cifara (6 gore, 4 dole); ako ih ima manje, štampa se koliko ima.</li><li>Nepoznata oznaka (npr. XX): upozorenje, ne štampa se. Program upozorava i ako dva strana broja posle skraćivanja izgledaju isto.</li><li>Vrstu fajla (sa II ili bez II) kod stranih brojeva izabrati ručno.</li><li>Bar kod za strane brojeve: 0 + broj zemlje + ceo broj + 02 (sa II) ili 07 (bez II). Proveriti na prvoj štampi za svaku novu zemlju.</li></ul>`],
 ["🖨 Štampa – izbor fajla (23.12.2026)",`<ul><li>Boje u „Šta se štampa?“ i u traci „Štampa se“: svinje bele = bela, svinje žute = žuta, goveda = narandžasta, duplikati goveda = plava, selekcijske goveda = tamnoplava, ovce = zelena, C-76 = crvena, okrugle = ljubičasta.</li><li>Dole su tri slike u jednom redu: <b>1 NA REDU</b> (zeleno, šta aplikacija očekuje), <b>2 KALUP</b> (plavo, slika iz EzCAD-a), <b>3 KAMERA</b> (narandžasto). Štampa se samo pedalom; dugme „ODŠTAMPANO (+1)“ se ne vidi dok AUTO +1 radi (pojavi se samo kao rezerva kad AUTO ne radi). Na kraju rada uvek PREKID. Posle otvaranja kalupa EzCAD pokazuje stari broj, a prvi Mark štampa tačan broj iz tabele.</li><li>Na Štampi je crtež kalupa manji, a ispod njega je <b>slika kalupa iz EzCAD-a uživo</b> (MOST je slika na 2 s). Uporedite brojeve: crtež = šta aplikacija očekuje, slika = šta je u EzCAD-u. EzCAD ne sme biti spušten na traku. Treba MOST 1.3.</li><li>Na računaru lasera (prijava nalogom lasera) svaka adresa programa otvara odmah Markice, bez prijemnice. Prvi put posle izmene može još jednom da trepne.</li><li>Markice se otvaraju bez dugmadi prijemnice (Unos porudžbine, Novi klijent…): ta dugmad su samo u Kretanju robe.</li><li>Štampa se otvara <b>prazna</b>: „Šta se štampa?“. Za svaki fajl na štampi piše sledeći broj i koliko je ostalo.</li><li>Kad izaberete fajl, aplikacija pita da proverite <b>poslednju odštampanu markicu</b>. OK = tačno, nastavljamo. Otkaži = otvara se Ispravka (✎ ISPRAVKA BROJA).</li><li>Posle izbora vidi se <b>samo taj fajl</b>. „⇄ Promeni fajl“ vraća na izbor.</li><li><b>PREKID</b> (kraj dana): u laser ide samo ostatak, a Štampa se vraća na izbor. Sledeći put isti fajl nastavlja tačno odatle.</li><li>Kad je fajl odštampan do kraja, ide u Odštampane, a sledeći fajl iste vrste je spreman.</li><li>AUTO +1 i dijagnostika rade samo za izabrani fajl. Ako ništa nije izabrano, a laser štampa, aplikacija javlja STOP.</li><li>Neraspoređene svinje se ne vide u Štampi i ne šalju se u laser; svinje se štampaju samo kao ŽUTE ili BELE. U Raspodeli svinja boja mora da se izabere.</li></ul>`],
 ["🔐 Prijava na računaru lasera (23.12.2026)",`<ul><li>Ikonica GREENLAB MARKICE na računaru lasera otvara aplikaciju sa oznakom lasera. Mejl za prijavu je već upisan i ne može da se menja – upisuje se samo lozinka.</li><li>Iznad piše crveno „OVAJ RAČUNAR JE LASER1/LASER2 – prijava samo ovim nalogom“.</li><li>Ako je na tom računaru prijavljen neki drugi nalog, aplikacija ga odjavi uz poruku.</li><li>Ako Chrome i dalje nudi druge mejlove: Chrome → Podešavanja → Lozinke, obrisati sačuvane druge naloge.</li><li>Kad se aplikacija otvori normalno (bez ikonice lasera), sve je kao i ranije.</li></ul>`],
 ["🏷 C-76 i okrugle za farme – dva reda teksta (23.12.2026)",`<ul><li><b>C-76:</b> gornje polje do 10 znakova (upisuje se samo ako treba, može ostati prazno), ime farme do 15 znakova i broj. Tabela za laser je <b>C76_stampa.xls</b> (18 kolona S#_10, S#_15, S#_4); kalup na laseru je <b>C76 STAMPA.ezd</b>.</li><li><b>Okrugle za farme:</b> gornje polje do 5 znakova (ponuđeno FARMA, može da se obriše), ime do 10 znakova i broj. Tabela je <b>Okrugle_stampa_ za farme.xls</b> (sa razmakom posle donje crte – tako je čita kalup), 27 kolona.</li><li>U jednom fajlu gornje polje je isto za sve brojeve.</li><li>Ako je gornje polje prazno: pre novog fajla u EzCAD-u kalup otvoriti ponovo, a posle štampe ga <b>ne čuvati</b> (EzCAD ume da pomeri prazno polje).</li><li>C-76 i okrugle farmske fajlove napravljene pre 23.12.2026 treba napraviti ponovo, jer su imali drugačije kolone.</li><li>Na kartici Štampa markica se prikazuje u redovima kao na laseru, a raspon čitljivo (npr. GREENLAB · FARMA PUSIN · 3704).</li></ul>`],
 ["🖨 Štampa – novi izgled (22.12.2026)",`<ul><li><b>MOST (23.12.2026):</b> aplikacija čeka odgovor MOST-a do 3 sekunde, a „MOST ✕“ pokazuje tek posle tri uzastopna neodgovora – jedan sporiji odgovor više ne prekida rad.</li><li><b>Gore:</b> laser, ko štampa, koliko je danas odštampano i alati (veličina, glas, kamera, ceo ekran).</li><li><b>Crna traka:</b> vrsta i broj fajla, levo, i raspon brojeva celog fajla, desno.</li><li>Ispod su tri polja: <b>Sada na kalupu</b> (brojevi koji su sada u laseru i koji je kalup po redu), <b>Odštampano</b> i <b>Ostalo za štampu</b>.</li><li>U sredini su <b>markice kakve izlaze sa lasera</b>, a pored njih <b>kamera</b>. Uporedite ih. Dugmad <b>◂ veći kalup / veća kamera ▸</b> menjaju odnos veličine.</li><li>Dole su dugmad: <b>✓ ŠTAMPA</b> (kalup gotov, +1), <b>↩ VRATI NAZAD</b> (kalup ponovo), <b>⚠ GREŠKA</b>, <b>⏸ PREKID</b> (štampa staje, u laser ide samo ostatak) i crno <b>✓ CEO FAJL JE GOTOV</b> (klikni samo na kraju fajla). <b>✎ ISPRAVKA BROJA</b> otvara ispravku broja, spisak i ponovni upis.</li><li><b>MOST:</b> ako je na računaru pokrenut program <b>Greenlab MOST</b>, gore piše 🔗 EzCAD · Mark i tabele idu u folder za laser same, uz rezervnu kopiju. Uz <b>AUTO +1: UKLJ.</b> svaki Mark u EzCAD-u (papučica ili F2) sam upisuje kalup. Za probe i crveno svetlo AUTO +1 isključite. Ako laser štampa, a fajl je završen, program zvoni i javlja ⛔ STOP.</li><li><b>🩺 Dijagnostika:</b> svako jutro, pri prvom otvaranju Štampe, sama proverava kalupe (da li su isti kao zapamćeni ispravni i zaštićeni), tabele (format, da ih niko nije menjao), EzCAD (pokrenut, brojač, otvoren pravi kalup) i disk. Kad ima grešaka, štampa ne počinje dok se ne poprave. <b>Popravi</b> vraća ispravan kalup, a <b>Izveštaj za Claude-a</b> šalje opis problema Claude-u na laseru. Prvi put, posle probne štampe, kliknite <b>Zapamti kalupe kao ispravne</b>.</li></ul>`],
 ["🖨 Štampa – rad na laseru",`<ol><li>Gore upišite <b>Ko štampa</b> (ime radnika).</li><li>Posle svakog odštampanog kalupa kliknite <b>✓ KALUP ODŠTAMPAN (+1)</b> (ili recite „ŠTAMPA“). Program sam pamti poslednji broj i upisuje u <b>Radni list</b>; gore se vidi <b>Danas odštampano</b>.</li><li>Kad je ceo fajl gotov: <b>✓ ODŠTAMPANO – pošalji sledeći</b> – sledeći fajl sam ide u laser.</li><li>Levo je crtež kalupa koji je sledeći na laseru, desno kamera sa lasera – uporedite ih.</li><li><b>Važno:</b> ako se ne klikne +1 / Odštampano, ništa se ne upisuje i brojač ostaje 0.</li></ol>`],
 ["⚠ Greška u štampi",`<ol><li>Ako laser nešto ne odštampa kako treba, kliknite crveno <b>⚠ GREŠKA U ŠTAMPI</b>.</li><li>Izaberite grešku: <b>Nije odštampan deo markice</b> (npr. RS), <b>Pomeren kalup</b>, <b>Bled ili slab otisak</b>, <b>Pogrešan broj</b>, <b>Laser stao usred kalupa</b> ili <b>Nešto drugo</b> (upišete šta).</li><li><b>Označite markicu</b> (jednu ili više) na kojoj je greška – kod goveda D1 je ženska, D2 muška; ili „Sve“.</li><li>Izaberite:<ul><li><b>↩ Ponavljamo štampu</b> – u laser idu brojevi <b>samo za označene markice</b>. Dobre izvadite iz kalupa, praznu markicu stavite na označeno mesto i odštampajte; zatim „Odštampano – nastavi“ vraća ostatak fajla.</li><li><b>💾 Snimi i idi dalje</b> – greška se zapisuje, štampa ide dalje.</li><li><b>Idi dalje</b> – samo zatvara prozor.</li></ul></li><li>Svaka zapisana greška pamti: koja greška, kalup, markice, ko, laser i vreme.</li><li>U istom prozoru je i <b>↻ Ceo fajl ponovo u laser</b>.</li><li>Kasnije će kamera sama otvarati ovaj prozor kad primeti grešku.</li></ol>`],
 ["Odštampani fajlovi",`<p>Svi odštampani fajlovi, najnoviji gore. <b>⬇ Preuzmi</b> vraća fajl, a <b>🧾</b> otvara spisak po klijentima.</p>`],
 ["Radni list",`<ol><li>Popunjava se <b>sam</b> iz Štampe (dan po kalendaru, laser, ko je štampao, fajl, brojevi od–do).</li><li>Gore: <b>Mesec</b> i <b>Godina</b> – LASER1, LASER2 i UKUPNO.</li><li>Na ekranu je <b>jedan dan</b>. Dan birate iz padajućih menija <b>godina · mesec · dan</b>.</li><li>U danu: ista vrsta markica je zajedno, zbir te vrste stoji ispred naziva; u plavom zaglavlju LASER1, LASER2 i UKUPNO za taj dan.</li><li><b>🖨 Štampa</b> pita šta štampate: <b>Dan</b>, <b>Mesec</b> ili <b>Godinu</b>. Mali 🖨 u zaglavlju dana štampa samo taj dan.</li></ol>`],
 ["Greške – izveštaj klijentu",`<ol><li>Za svaki spisak sa greškama postoji red: koliko je štampano i šta je izbačeno.</li><li>Upišite mejl klijenta i pritisnite <b>📧 Pošalji</b>. Preuzme se Excel i otvori se mejl. Priložite preuzeti Excel i pošaljite.</li><li>Kad je poslato, pritisnite <b>✓</b>.</li><li>Izveštaj i mejl klijentu su uvek na srpskom.</li></ol>`],
 ["Matrice",`<p>Ovde su tabele sa lasera po kojima se pravi svaki fajl. <b>Proveri matricu sa lasera</b> poredi tabelu iz EzCAD-a sa onom koju pravi program.</p>`]],
en:[["Order of work",`<ol><li><b>Number base</b> – upload the file with numbers from the Directorate.</li><li><b>Working file</b> – make tables for the laser (from the Directorate or from a client list).</li><li><b>Prepared files</b> – send the files to the laser one by one and confirm that each is printed.</li><li><b>Work log</b> – fills by itself while printing through <b>🖨 Print</b>.</li><li><b>Errors</b> – send the client the list of numbers that were not printed.</li></ol>`],
 ["Main menu and ‹ Back",`<ul><li>The <b>Tags</b> card always opens on the <b>main menu</b> – tiles for every part (Print, Status, Number base, Working file, Prepared, Printed, Assignment, Work log, Errors, Templates, Instructions). The language is chosen only here.</li><li>When something is on the laser, the <b>Print</b> tile is red: “PRINTING – in progress”.</li><li>Each part shows only its name on top. Back to the main menu: the red <b>‹ Back</b> button top left.</li></ul>`],
 ["Status",`<ul><li>Tiles on top: how many numbers are assigned, prepared, printing, printed and remaining.</li><li>The <b>Status by tag type</b> table shows the same for each type.</li><li><b>🔎 Who got this number?</b> – enter a tag number, barcode or chip number and press <b>Search</b>.</li></ul>`],
 ["Number base",`<ol><li>Drag the Directorate file (Excel, CSV) into the box, or click the box and choose the file.</li><li>The program recognizes the type. If it asks for confirmation, choose the type and press <b>Save</b>.</li><li>The file waits as unprocessed until you press <b>Process</b>; then it goes to <b>Working file</b>.</li><li><b>🖨</b> prints the list for the binder.</li></ol>`],
 ["Working file – making laser tables",`<ol><li>On the right choose <b>1. Animal species</b> and <b>2. Tag type</b>, then <b>3. File size</b> (numbers per file). For duplicates also <b>4. Tags per number</b>.</li><li>Source of numbers: <b>a)</b> an unprocessed file from the Number base, <b>b)</b> a client table (Excel, CSV or PDF) or numbers pasted from an email, <b>c)</b> <b>📦 Combined file</b> – several clients one by one, then <b>Make file</b>.</li><li>The program checks the numbers. Wrong ones are removed from print automatically, and a report for the client goes to the <b>Errors</b> tab.</li><li>Check the first row, first NO and file name, then press <b>Make</b>. The tables go to <b>Prepared files</b>.</li></ol>`],
 ["Prepared files – printing on the laser",`<ol><li>Choose the tag type from the <b>drop-down menu</b> on top.</li><li>The first time, click <b>📁</b> and choose the folder EzCAD reads tables from (Edge or Chrome).</li><li>Printing goes in order: check the row with <b>▶</b> and press <b>⬇ To print</b>. The file is written under the name EzCAD reads.</li><li>Set the file to <b>Read only</b> (right click → Properties → “Read-only”). Remove Read only before the next file.</li><li>Print in EzCAD.</li><li>When the whole file is printed, press <b>✓ Printed</b>. The file moves to Printed files and the next one comes in turn.</li><li><b>🧾 List by client</b> – list for splitting and sending by courier (the client's name is next to their first tag).</li></ol>`],
 ["🖨 Print – working on the laser",`<ol><li>On top enter <b>Who prints</b> (worker's name).</li><li>After each printed mould click <b>✓ MOULD PRINTED (+1)</b> (or say “PRINT”). The program remembers the last number and writes it to the <b>Work log</b>; <b>Printed today</b> is shown on top.</li><li>When the whole file is done: <b>✓ PRINTED – send next</b> – the next file goes to the laser by itself.</li><li>On the left is a drawing of the mould that is next on the laser, on the right the laser camera – compare them.</li><li><b>Important:</b> if +1 / Printed is not clicked, nothing is recorded and the counter stays 0.</li></ol>`],
 ["⚠ Print error",`<ol><li>If the laser does not print something correctly, click the red <b>⚠ PRINT ERROR</b>.</li><li>Choose the error: <b>Part of the tag not printed</b> (e.g. RS), <b>Mould shifted</b>, <b>Faint print</b>, <b>Wrong number</b>, <b>Laser stopped mid-mould</b> or <b>Something else</b> (type what).</li><li><b>Mark the tag</b> (one or more) with the error – for cattle D1 is female, D2 male; or “All”.</li><li>Choose:<ul><li><b>↩ Reprint</b> – only the <b>marked tags'</b> numbers go to the laser. Take the good tags out, put a blank tag in the marked place and print; then “Printed – continue” returns the rest of the file.</li><li><b>💾 Save and continue</b> – the error is recorded, printing goes on.</li><li><b>Continue</b> – just closes the window.</li></ul></li><li>Each recorded error keeps: the error, mould, tags, who, laser and time.</li><li>The same window has <b>↻ Whole file to the laser again</b>.</li><li>Later the camera will open this window by itself when it sees an error.</li></ol>`],
 ["Printed files",`<p>All printed files, newest on top. <b>⬇ Download</b> gets the file again, <b>🧾</b> opens the list by client.</p>`],
 ["Work log",`<ol><li>It fills <b>by itself</b> from Print (calendar day, laser, who printed, file, numbers from–to).</li><li>On top: <b>Month</b> and <b>Year</b> – LASER1, LASER2 and TOTAL.</li><li>One <b>day</b> is shown. Choose it from the drop-downs <b>year · month · day</b>.</li><li>Within a day the same tag type is together, its total stands before the name; the blue header shows LASER1, LASER2 and TOTAL for that day.</li><li><b>🖨 Print</b> asks what to print: <b>Day</b>, <b>Month</b> or <b>Year</b>. The small 🖨 in the day header prints only that day.</li></ol>`],
 ["Errors – report to the client",`<ol><li>Each list with errors has a row: how many were printed and what was removed.</li><li>Enter the client's email and press <b>📧 Send</b>. An Excel file downloads and an email opens. Attach the downloaded Excel and send.</li><li>When it is sent, press <b>✓</b>.</li><li>The report and email to the client are always in Serbian.</li></ol>`],
 ["Templates",`<p>Here are the laser tables each file is made from. <b>Check laser template</b> compares the EzCAD table with the one the program makes.</p>`]],
tr:[["Çalışma sırası",`<ol><li><b>Numara tabanı</b> – Müdürlükten gelen numara dosyasını yükleyin.</li><li><b>Çalışma dosyası</b> – lazer için tabloları yapın (Müdürlükten veya müşteri listesinden).</li><li><b>Hazır dosyalar</b> – dosyaları tek tek lazere gönderin ve basıldığını onaylayın.</li><li><b>İş kaydı</b> – <b>🖨 Baskı</b> üzerinden basılırken kendiliğinden dolar.</li><li><b>Hatalar</b> – basılmayan numaraların listesini müşteriye gönderin.</li></ol>`],
 ["Ana menü ve ‹ Geri",`<ul><li><b>Küpeler</b> kartı her zaman <b>ana menüde</b> açılır – her bölüm için kutular (Baskı, Durum, Numara tabanı, Çalışma dosyası, Hazır, Basılan, Tahsis, İş kaydı, Hatalar, Şablonlar, Kılavuz). Dil yalnızca burada seçilir.</li><li>Lazerde bir şey varken <b>Baskı</b> kutusu kırmızıdır: “BASKI – devam ediyor”.</li><li>Her bölümde üstte sadece adı yazar. Ana menüye dönüş: sol üstteki kırmızı <b>‹ Geri</b> düğmesi.</li></ul>`],
 ["Durum",`<ul><li>Üstteki kutular: kaç numaranın tahsis edildiği, hazırlandığı, baskıda olduğu, basıldığı ve kaç tane kaldığı.</li><li><b>Küpe türüne göre durum</b> tablosu aynısını her tür için gösterir.</li><li><b>🔎 Bu numara kime gitti?</b> – küpe numarası, barkod veya çip numarası girin ve <b>Ara</b>'ya basın.</li></ul>`],
 ["Numara tabanı",`<ol><li>Müdürlük dosyasını (Excel, CSV) kutuya sürükleyin veya kutuya tıklayıp dosyayı seçin.</li><li>Program türü kendisi tanır. Onay isterse türü seçip <b>Kaydet</b>'e basın.</li><li>Dosya, <b>İşle</b>'ye basana kadar işlenmemiş olarak bekler; sonra <b>Çalışma dosyası</b>'na gider.</li><li><b>🖨</b> klasör için listeyi yazdırır.</li></ol>`],
 ["Çalışma dosyası – lazer tablolarını yapmak",`<ol><li>Sağda <b>1. Hayvan türü</b> ve <b>2. Küpe türü</b>, sonra <b>3. Dosya boyutu</b> (bir dosyada kaç numara) seçin. Yedek küpeler için ayrıca <b>4. Numara başına küpe</b>.</li><li>Numara kaynağı: <b>a)</b> Numara tabanından işlenmemiş dosya, <b>b)</b> müşteri tablosu (Excel, CSV veya PDF) ya da e-postadan yapıştırılan numaralar, <b>c)</b> <b>📦 Toplu dosya</b> – birden çok müşteri tek tek, sonra <b>Dosya oluştur</b>.</li><li>Program numaraları kontrol eder. Hatalı olanlar baskıdan otomatik çıkarılır, müşteri raporu <b>Hatalar</b> sekmesine gider.</li><li>İlk satırı, ilk NO'yu ve dosya adını kontrol edip <b>Oluştur</b>'a basın. Tablolar <b>Hazır dosyalar</b>'a gider.</li></ol>`],
 ["Hazır dosyalar – lazerde baskı",`<ol><li>Küpe türünü üstteki <b>açılır menüden</b> seçin.</li><li>İlk seferde <b>📁</b>'ye tıklayıp EzCAD'in tabloları okuduğu klasörü seçin (Edge veya Chrome).</li><li>Baskı sırayla gider: <b>▶</b> olan satırı işaretleyip <b>⬇ Baskıya</b>'ya basın. Dosya EzCAD'in okuduğu adla yazılır.</li><li>Dosyayı <b>Salt okunur</b> yapın (sağ tık → Özellikler → “Salt okunur”). Sonraki dosyadan önce Salt okunuru kaldırın.</li><li>EzCAD'de basın.</li><li>Dosyanın tamamı basılınca <b>✓ Basıldı</b>'ya basın. Dosya Basılan dosyalara gider ve sıradaki gelir.</li><li><b>🧾 Müşteriye göre liste</b> – ayırmak ve kargoyla göndermek için liste (müşteri adı ilk küpesinin yanında).</li></ol>`],
 ["🖨 Baskı – lazerde çalışma",`<ol><li>Üstte <b>Kim basıyor</b> alanına işçinin adını yazın.</li><li>Basılan her kalıptan sonra <b>✓ KALIP BASILDI (+1)</b>'e tıklayın (veya “BASKI” deyin). Program son numarayı hatırlar ve <b>İş kaydına</b> yazar; üstte <b>Bugün basılan</b> görünür.</li><li>Tüm dosya bitince: <b>✓ BASILDI – sonrakini gönder</b> – sonraki dosya lazere kendisi gider.</li><li>Solda lazerde sıradaki kalıbın çizimi, sağda lazer kamerası var – karşılaştırın.</li><li><b>Önemli:</b> +1 / Basıldı tıklanmazsa hiçbir şey kaydedilmez ve sayaç 0 kalır.</li></ol>`],
 ["⚠ Baskı hatası",`<ol><li>Lazer bir şeyi doğru basmazsa kırmızı <b>⚠ BASKI HATASI</b>'na tıklayın.</li><li>Hatayı seçin: <b>Küpenin bir kısmı basılmadı</b> (ör. RS), <b>Kalıp kaydı</b>, <b>Soluk baskı</b>, <b>Yanlış numara</b>, <b>Lazer kalıbın ortasında durdu</b> veya <b>Başka bir şey</b> (ne olduğunu yazın).</li><li>Hatalı <b>küpeyi işaretleyin</b> (bir veya daha fazla) – sığırda D1 dişi, D2 erkek; veya “Hepsi”.</li><li>Seçin:<ul><li><b>↩ Tekrar basıyoruz</b> – lazere <b>yalnızca işaretli küpelerin</b> numaraları gider. İyi küpeleri çıkarın, işaretli yere boş küpe koyun ve basın; sonra “Basıldı – devam” dosyanın kalanını geri gönderir.</li><li><b>💾 Kaydet ve devam et</b> – hata kaydedilir, baskı devam eder.</li><li><b>Devam et</b> – sadece pencereyi kapatır.</li></ul></li><li>Kaydedilen her hata şunları tutar: hata, kalıp, küpeler, kim, lazer ve zaman.</li><li>Aynı pencerede <b>↻ Tüm dosya tekrar lazere</b> de var.</li><li>İleride kamera bir hata görünce bu pencereyi kendisi açacak.</li></ol>`],
 ["Basılan dosyalar",`<p>Tüm basılan dosyalar, en yenisi üstte. <b>⬇ İndir</b> dosyayı tekrar verir, <b>🧾</b> müşteriye göre listeyi açar.</p>`],
 ["İş kaydı",`<ol><li>Baskı bölümünden <b>kendiliğinden</b> dolar (takvim günü, lazer, kim bastı, dosya, numaralar –den –e).</li><li>Üstte: <b>Ay</b> ve <b>Yıl</b> – LASER1, LASER2 ve TOPLAM.</li><li>Ekranda <b>bir gün</b> görünür. Günü <b>yıl · ay · gün</b> açılır menülerinden seçin.</li><li>Gün içinde aynı küpe türü birliktedir, türün toplamı adın önündedir; mavi başlıkta o günün LASER1, LASER2 ve TOPLAM'ı var.</li><li><b>🖨 Baskı</b> ne basılacağını sorar: <b>Gün</b>, <b>Ay</b> veya <b>Yıl</b>. Gün başlığındaki küçük 🖨 yalnızca o günü basar.</li></ol>`],
 ["Hatalar – müşteriye rapor",`<ol><li>Hatalı her liste için bir satır var: kaç tane basıldı ve ne çıkarıldı.</li><li>Müşterinin e-postasını girip <b>📧 Gönder</b>'e basın. Excel iner ve e-posta açılır. İnen Excel'i ekleyip gönderin.</li><li>Gönderilince <b>✓</b>'ye basın.</li><li>Müşteriye giden rapor ve e-posta her zaman Sırpçadır.</li></ol>`],
 ["Şablonlar",`<p>Burada her dosyanın yapıldığı lazer tabloları var. <b>Lazer şablonunu kontrol et</b> EzCAD tablosunu programın yaptığı tabloyla karşılaştırır.</p>`]]};
function mkUputstvo(el){const L=MK_UPUT[mkJez()]||MK_UPUT.sr,nas={sr:"📖 Uputstvo za Markice",en:"📖 Instructions for Tags",tr:"📖 Küpeler için kullanım kılavuzu"}[mkJez()]||"📖 Uputstvo za Markice";
  el.innerHTML='<div class="sec guide mk-noi18n"><h3>'+nas+'</h3>'+L.map((x,i)=>'<details'+(i?'':' open')+'><summary>'+x[0]+'</summary><div class="up-t">'+x[1]+'</div></details>').join("")+'</div>'}
