const SUPABASE_URL = "https://piytavosjxkpjsxztttj.supabase.co";
const SUPABASE_KEY = "sb_publishable_vP1nzciuEiJ1tV3oDdx-FQ_UFdPlg_A";
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const characters=[
{key:"kangal",name:"Kangal",img:"kangal",origin:"Sivas",power:"Her görevde +5 saniye",role:"Takım lideri ve koruyucu güç."},
{key:"pisi",name:"Pişi",img:"pisi",origin:"Karaman",power:"1 yanlış cevabı affeder",role:"Takımın kalbi ve masum enerjisi."},
{key:"firfir",name:"Fırfır",img:"firfir",origin:"Denizli",power:"+5 başlangıç puanı",role:"Disiplin, düzen ve alarm gücü."},
{key:"simit",name:"Simit",img:"simit",origin:"Ankara",power:"Yanlışta puan kaybını azaltır",role:"İnatçı, komik ve pratik çözümcü."},
{key:"kasirga",name:"Kasırga",img:"kasirga",origin:"Erzurum",power:"Doğru cevapta ekstra skor",role:"Sessiz savaşçı ve dağların avcısı."},
{key:"ustat",name:"Üstat",img:"ustat",origin:"İztuzu / Muğla",power:"Bilgelik sorularında bonus",role:"Mentor, akıl ve sabır kaynağı."},
{key:"sutlac",name:"Sütlaç",img:"sutlac",origin:"Van",power:"Şifre görevinde bonus",role:"Kilit açma ve detay uzmanı."},
{key:"cankus",name:"Cankuş",img:"cankus",origin:"Anadolu",power:"İz ve gözlem görevinde bonus",role:"Hava istihbaratı ve gizli kahraman."}
];

let characterKey="",characterName="",imageName="",score=0,time=20,timer,taskIndex=0,currentTasks=[],currentTask=null,answered=false,mistakeShield=false,finalLevel="",infoOpen=false;

function imgTag(name,cls=""){return `<img class="${cls}" src="images/${name}.png" onerror="this.style.display='none'">`}
function q(desc,correct,wrong,helper=null,msg=""){return {desc,options:[{text:correct,correct:true},...wrong.map(x=>({text:x,correct:false}))],helper,msg}}

const banks={
kangal:[
q("Sivas Kangalı hangi özelliğiyle bilinir?","Sürü koruma ve sadakat",["Uzun ötüş","Tiftik","Suda yaşama"],"tuana","Tuana: Kangal denince akla koruma ve sadakat gelir."),
q("Kangal’ın takım içindeki rolü nedir?","Lider ve koruyucu",["Şifre kırıcı","Komik yardımcı","Hava gözcüsü"]),
q("Tehlike görünmezse en mantıklı yöntem nedir?","İz ve ses takibi",["Rastgele koşmak","Beklemek","Bağırmak"],"akincan","Akıncan: Görünmez olan bile iz bırakır."),
q("Pişi tehlikedeyse Kangal ne yapmalı?","Planlı kurtarma yapmalı",["Tek başına saldırmalı","Beklemeli","Terlik’e inanmalı"]),
q("Sivas’ın sert iklimi Kangal’a ne kazandırır?","Dayanıklılık",["Görünmezlik","Uçuş","Şifre çözme"]),
q("Liderin en önemli gücü nedir?","Takımı birlikte tutmak",["Tek başına savaşmak","Hızlı kaçmak","Saklanmak"]),
q("Terlik sahte iz bıraktıysa ne yapılmalı?","Bilgi doğrulanmalı",["Hemen inanılmalı","İz silinmeli","Görev bırakılmalı"],"akincan","Akıncan: Kamera ve rota eşleşmiyorsa iz sahtedir."),
q("Kangal’ın en büyük zaafı nedir?","Pişi’ye olan sevgisi",["Yükseklik","Su","Karanlık"]),
q("Kamyonları durdurmak için en doğru lider hamlesi nedir?","Ekibi yollara bölmek",["Tek yolu kapatmak","Kaçmak","Beklemek"]),
q("Kangal korku anında ne yapmalı?","Sakin kalmalı",["Paniklemeli","Bağırmalı","Görevi bırakmalı"]),
q("Takım paniklediyse ilk komut ne olmalı?","Herkes görev yerine",["Herkes dağılsın","Kimse konuşmasın","Ben giderim"]),
q("Gerçek cesaret nedir?","Korkarken doğruyu yapmak",["Hiç korkmamak","Bağırmak","Yalnız kalmak"]),
q("Kangal neden güven verir?","Kararlı ve koruyucu olduğu için",["Çok konuştuğu için","Görünmez olduğu için","Şifre bildiği için"]),
q("Terlik yakalanınca ne yapılmalı?","Polise teslim edilmeli",["Bırakılmalı","Saklanmalı","Ödül istenmeli"]),
q("Kangal’ın operasyon başarısı neye bağlıdır?","Takım ruhuna",["Yalnızlığa","Tesadüfe","Kargaşaya"])
],
pisi:[
q("Pişi hangi yöreyle ilişkilidir?","Karaman",["Van","Sivas","Denizli"]),
q("Pişi’nin en belirgin özelliği nedir?","Saf ama sezgisel olması",["Kuralcı olması","Şifre kırması","Uçması"]),
q("Biri Pişi’yi kandırmaya çalışırsa ne yapılmalı?","Kangal’a haber verilmeli",["Hemen inanılmalı","Yanına gidilmeli","Şifre verilmeli"]),
q("Pişi’nin takım içindeki rolü nedir?","Takımın kalbi olmak",["Lider olmak","Hava gözcüsü olmak","Kilit açmak"]),
q("Karaman koyunu hangi yaşamla ilişkilidir?","Bozkır ve sürü yaşamı",["Denizaltı","Buzul","Yağmur ormanı"]),
q("Pişi kaybolursa en güvenli davranış nedir?","Olduğu yerde kalıp yardım istemek",["Koşmak","Saklanmak","Terlik’i aramak"]),
q("Pişi en çok kime güvenir?","Kangal’a",["Terlik’e","Turşu’ya","Kimseye"]),
q("Sahte arkadaş nasıl anlaşılır?","Davranışları sorgulanır",["Hemen inanılır","Hediye alınır","Kapı açılır"],"tuana","Tuana: İyi görünen herkes iyi değildir."),
q("Pişi’nin riski nedir?","Kolay kandırılmak",["Çok hızlı olmak","Çok yaşlı olmak","Uçmak"]),
q("Korkunca Pişi ne yapmalı?","Takımdan destek almalı",["Kaçmalı","Susmalı","Terlik’e gitmeli"]),
q("Pişi’nin sezgisi ne işe yarar?","Tehlikeyi hissetmeye",["Kapı kırmaya","Uçmaya","Tiftik üretmeye"]),
q("Pişi neden sevilir?","Masum ve iyi niyetli olduğu için",["Kurnaz olduğu için","Kötü olduğu için","Görünmez olduğu için"]),
q("Pişi parlak sahte esere kanabilir mi?","Evet, ekip kontrol etmeli",["Asla hata yapmaz","Eseri yer","Uçar"]),
q("Pişi’nin en büyük katkısı nedir?","Ekibi birleştirmesi",["Plan bozması","Uyuması","Kaçması"]),
q("Pişi için doğru karar nasıl verilir?","Sezgi + takım desteğiyle",["Rastgele","Korkuyla","Terlik’e sorarak"])
],
firfir:[
q("Denizli Horozu neyle bilinir?","Uzun ve güçlü ötüşü",["Tiftik","Suda yaşama","Sürü koruma"]),
q("Fırfır’ın takım rolü nedir?","Düzen ve alarm gücü",["Şifre kırma","Kilit açma","Gizli uçuş"]),
q("Denizli hangi doğal güzelliğiyle ünlüdür?","Pamukkale",["Nemrut","Uludağ","Erciyes"],"tuana","Tuana: Denizli deyince Pamukkale akla gelir."),
q("Fırfır göreve nasıl başlar?","Düzen kurarak",["Dağıtarak","Uyuyarak","Şaka yaparak"]),
q("Panik varsa Fırfır ne yapmalı?","Komutları net vermeli",["Bağırıp kaçmalı","Beklemeli","Kilit kırmalı"]),
q("Fırfır’ın riski nedir?","Fazla kuralcı olması",["Çok sessiz olması","Görünmez olması","Saf olması"]),
q("Fırfır’ın destek gücü kimlerdir?","Çiftlik ekibi",["Fareler","Balıklar","Robotlar"]),
q("Nöbetçi uyursa ne olur?","Plan tehlikeye girer",["Skor artar","Terlik yardım eder","Eser çoğalır"]),
q("Fırfır neden komiktir?","Her şeyi askerlik gibi ciddiye alır",["Hiç konuşmaz","Kedidir","Görünmezdir"]),
q("Sahte emir gelirse ne yapılır?","Kaynak doğrulanır",["Hemen uyulur","Alkışlanır","Saklanılır"],"akincan","Akıncan: Ses taklit edilebilir. Kaynak kontrol edilmeli."),
q("Fırfır’ın cesareti nereden gelir?","Düzen duygusundan",["Kargaşadan","Korkudan","Yalnızlıktan"]),
q("Operasyon alarmını kim verebilir?","Fırfır",["Terlik","Turşu","Pişi"]),
q("Fırfır’ın doğru hamlesi nedir?","Zamanı iyi yönetmek",["Rastgele hareket","Beklemek","Kaçmak"]),
q("Fırfır için zafer nedir?","Görevin tertemiz tamamlanması",["Dağınıklık","Kaçış","Tesadüf"]),
q("Denizli Horozu’nun sesi ekipte ne işe yarar?","Uyarı ve koordinasyon",["Şifre yazma","Tiftik yapma","Kilit açma"])
],
simit:[
q("Ankara keçisi hangi ürünüyle bilinir?","Tiftik",["Bal","İpek","Mercan"]),
q("Simit’in en belirgin özelliği nedir?","İnatçılık",["Sessizlik","Korkaklık","Uçmak"]),
q("Ankara hangi bölgededir?","İç Anadolu",["Karadeniz","Akdeniz","Ege"],"tuana","Tuana: Ankara, İç Anadolu’nun merkezindedir."),
q("Simit’in göreve katkısı nedir?","Pratik çözüm üretmek",["Hava takibi","Şifre kırmak","Sessiz kalmak"]),
q("Simit çok konuşursa ne olur?","Ekip zaman kaybedebilir",["Kapı açılır","Terlik uyur","Şifre çözülür"]),
q("Kamyonu durdurmak için ne kullanılabilir?","Traktör",["Balon","Gemi","Uçak"]),
q("Simit’in riski nedir?","Kendini fazla önemli sanması",["Çok az konuşması","Görünmez olması","Uçamaması"]),
q("Yanlış rota varsa kimden konum alınır?","Akıncan",["Turşu","Terlik","Pişi"],"akincan","Akıncan: Harita doğru rotayı gösterir."),
q("Tiftik hangi hayvanla ilişkilidir?","Ankara keçisi",["Van kedisi","Denizli horozu","Kangal"]),
q("Keçi zorlu arazide neden iyidir?","Dengeli ve inatçı olduğu için",["Görünmez olduğu için","Uçtuğu için","Suda yaşadığı için"]),
q("Simit’in doğru planı nedir?","Az konuşup doğru hareket etmek",["Çok konuşmak","Bağırmak","Görevi unutmak"]),
q("Düşmanı küçümsemek ne doğurur?","Hata",["Zafer","Şifre","Bonus"]),
q("Simit’in komik gücü nedir?","Morali yükseltmek",["Korku yaymak","Eser çalmak","Terlik olmak"]),
q("Traktör nerede işe yarar?","Yol kapamada",["Şifre çözmede","Uçmada","Yüzmede"]),
q("Simit için en iyi zafer nedir?","İnatla doğru yerde durmak",["Kaçmak","Uyumak","Eseri saklamak"])
],
kasirga:[
q("Kasırga hangi coğrafyayla ilişkilidir?","Erzurum’un dağları",["Van Gölü","Denizli Ovası","Ankara merkezi"]),
q("Anadolu parsı neyle öne çıkar?","Gizlilik ve çeviklik",["Ötüş","Tiftik","Yüzme"]),
q("Kasırga’nın riski nedir?","Yalnız hareket etmek",["Çok konuşmak","Kuralcılık","Saflık"]),
q("Karlı zeminde ne takip edilir?","Pençe izi",["Boya izi","Tabela","Şifre sesi"]),
q("Erzurum’un sert kışı ne kazandırır?","Dayanıklılık",["Görünmezlik","Şifre gücü","Tiftik"]),
q("Kasırga hedefe nasıl yaklaşır?","Sessizce",["Bağırarak","Dans ederek","Uyuyarak"]),
q("Kasırga’nın iç çatışması nedir?","Kangal’a duyduğu gizli his",["Terlik’e bağlılık","Sütlaç korkusu","Fırfır kıskançlığı"]),
q("Pusu fark edilirse ne yapılmalı?","Takıma işaret verilmeli",["Tek başına saldırılmalı","Beklenmeli","Uyulmalı"]),
q("Dağda yön bulmak için ne önemlidir?","İz ve rüzgar",["Neon tabela","Asansör","Sahil çizgisi"],"ustat","Üstat: Dağda yol, iz ve rüzgarın dilini okuyana görünür."),
q("Görünmez düşman dağda nasıl bulunur?","Bozulan kar izinden",["Renginden","Şapkasından","Hiç bulunmaz"]),
q("Kasırga’nın gücü ne zaman değerli olur?","Takımla birleşince",["Yalnız kalınca","Öfkeyle saldırınca","Planı bırakınca"]),
q("Terlik kaçarken en doğru hamle nedir?","Çıkış yolunu kesmek",["Arkadan bağırmak","Geri dönmek","Saklanmak"]),
q("Kasırga için zafer nedir?","Gücünü doğru amaçla kullanmak",["Yalnız kazanmak","Herkesi yenmek","Susmak"]),
q("Kasırga ekipte ne sağlar?","Savaşçı güç",["Şifre ekranı","Tiftik","Ötüş"]),
q("Hız ne zaman işe yarar?","Doğru anda kullanılırsa",["Her zaman koşarsa","Rastgele kaçarsa","Konuşursa"])
],
ustat:[
q("Üstat hangi canlıdır?","Caretta caretta",["Kangal","Keçi","Horoz"]),
q("İztuzu Plajı hangi ilimizdedir?","Muğla",["Sivas","Van","Denizli"],"tuana","Tuana: İztuzu, Muğla Dalyan bölgesiyle bilinir."),
q("Üstat’ın gücü nedir?","Sabır ve analiz",["Hız","Ötüş","Tiftik"]),
q("Şifreler nasıl çözülür?","Dikkatli okuyarak",["Rastgele tahminle","Kırarak","Koşarak"],"ustat","Üstat: Şifreler bağırana değil, sabredene açılır."),
q("Üstat İstanbul’da nerede çalışır?","Yerebatan Sarnıcı",["Stadyum","Çiftlik","Dağ"]),
q("Mentor ne yapar?","Yol gösterir",["Korkutur","Kaçar","Kandırır"]),
q("Acele karar ne doğurur?","Hata",["Bilgelik","Bonus","Zafer"]),
q("Üstat’ın dili nasıldır?","Özlü ve sakin",["Bağırgan","Kibirli","Sessiz"]),
q("Çözüm için önce ne gerekir?","Doğru soruyu sormak",["Kaçmak","Saklamak","Kırmak"]),
q("Caretta caretta neyle ilişkilidir?","Deniz kaplumbağası",["Dağ kedisi","Bozkır koyunu","Horoz"]),
q("Asa gücü nasıl durdurulur?","Kaynağı anlaşılırsa",["Görmezden gelinirse","Saklanırsa","Alkışlanırsa"]),
q("Üstat neden yardım eder?","Geleceğe inandığı için",["Ödül için","Korktuğu için","Terlik istediği için"]),
q("En bilge karar hangisidir?","Önce dinle, sonra hareket et",["Hemen saldır","Şifreyi atla","Rastgele seç"]),
q("Üstat’ın final öğüdü ne olur?","Takım akılla kazanır",["Güç tek başına yeter","Herkes ayrı gitsin","Terlik haklı"]),
q("Bilgelik görevde ne sağlar?","Yanlışı ayırt etmeyi",["Görünmezliği","Uçmayı","Tiftik üretmeyi"])
],
sutlac:[
q("Van Kedisi hangi özelliğiyle bilinir?","Farklı renk gözleri ve suya ilgisi",["Uzun ötüş","Tiftik","Sürü koruma"]),
q("Van denince akla gelen büyük doğal unsur nedir?","Van Gölü",["Pamukkale","Sakarya Nehri","Erciyes"]),
q("Sütlaç’ın uzmanlığı nedir?","Kilit açma ve çözüm üretme",["Ötme","Traktör sürme","Dağ pusu"]),
q("Şifre için kimden yardım alınır?","Üstat",["Terlik","Turşu","Pişi"],"ustat","Üstat: Doğru şifre 8271."),
q("Sütlaç’ın riski nedir?","Fazla risk almak",["Çok kuralcı olmak","Çok saf olmak","Uçamamak"]),
q("Sütlaç görevde nasıldır?","Odaklı ve profesyonel",["Dağınık","Korkak","Uykucu"]),
q("Kapı kilitliyse ilk hamle nedir?","Mekanizmayı incelemek",["Kırmak","Kaçmak","Bağırmak"]),
q("Terlik’in mekanına nasıl girilir?","Kapı sistemi çözülerek",["Duvar boyayarak","Şarkı söyleyerek","Uyuyarak"]),
q("Kilit üstündeki çizik ne gösterir?","Daha önce açılmış olabilir",["Yeni yapılmış","Önemsiz","Yenmiş"]),
q("Van kedisi hangi davranışla bilinir?","Suya ilgi duyması",["Dağda avlanma","Uzun ötme","Tiftik üretme"]),
q("Şifre ipucu 8271 ise doğru seçim nedir?","8271",["1234","0000","1453"],"ustat","Üstat: Doğru şifre 8271."),
q("İki kapıdan hangisi gerçek olabilir?","Üzerinde eski iz olan",["Yeni boyalı olan","Parlak olan","Işık saçan"]),
q("Sütlaç neden başarılı olur?","Detay gördüğü için",["Kaba güçle","Tesadüfle","Bağırarak"]),
q("Finalde Sütlaç’ın kritik işi nedir?","Kilidi açmak",["Saklanmak","Kamyon sürmek","Ötmek"]),
q("Sütlaç için zafer nedir?","Zekayla kapıyı açmak",["Sadece hızlı koşmak","Geri dönmek","Uyumak"])
],
cankus:[
q("Cankuş’un görevi nedir?","Havadan istihbarat",["Kilit açmak","Traktör sürmek","Şifre yazmak"]),
q("Kartalın avantajı nedir?","Keskin görüş",["Tiftik","Uzun ötüş","Suda yüzme"]),
q("Anadolu kartalı hangi coğrafyayla ilişkilidir?","Anadolu’nun dağları ve bozkırları",["Sadece deniz altı","Sadece şehir merkezi","Sadece mağara"]),
q("Terlik’in izini kim analiz eder?","Akıncan",["Turşu","Terlik","Hüsran"],"akincan","Akıncan: Kamera kayıtlarında doğru yol Orta yol."),
q("Yerden görünmeyen şey nasıl bulunur?","Yukarıdan bakarak",["Göz kapatarak","Tahminle","Kaçarak"]),
q("Cankuş neden gizli kahramandır?","Öne çıkmadan bilgi taşır",["Hiç yardım etmez","Terlik’e çalışır","Uyur"]),
q("Kamyon konumu nereden anlaşılır?","Havadan rota takibiyle",["Şarkıdan","Kokudan","Tiftikten"]),
q("Cankuş’un hızı ne sağlar?","Haberi çabuk ulaştırır",["Kapı açar","Şifre kırar","Tavuk toplar"]),
q("Cankuş kime haber taşır?","Kangal’a",["Terlik’e","Turşu’ya","Kimseye"]),
q("Gökyüzünden hangi bilgi alınır?","Rota ve kalabalık",["Şifre sesi","Kapı tadı","Tiftik kalitesi"]),
q("Sahte iz nasıl anlaşılır?","Havadan rota tutarsız görünür",["Rengi parlak olur","Ses çıkarır","Yenir"],"akincan","Akıncan: Harita ile iz uyuşmuyorsa sahte izdir."),
q("Cankuş’un bilgisi olmazsa ne olur?","Ekip kör kalır",["Her şey kolaylaşır","Terlik teslim olur","Görev biter"]),
q("Doğru yön hangisi?","Orta yol",["Sol yol","Sağ yol","Tünel"],"akincan","Akıncan: Kamera orta yolu gösteriyor."),
q("Yukarıdan izlerken acele edilirse ne olur?","Detay kaçabilir",["Skor artar","Kapı açılır","Pişi uçar"]),
q("Cankuş’un final katkısı nedir?","Kaçış rotasını bildirmek",["Kapı kırmak","Şifre yemek","Traktör saklamak"])
]
};

function shuffle(arr){return [...arr].sort(()=>Math.random()-0.5)}
function pickFive(arr){return shuffle(arr).slice(0,5).map(x=>({...x,options:shuffle(x.options)}))}

function go(id){
  document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  updateStatsUI();
}

function renderCharacters(){
  const grid=document.getElementById("characterGrid");
  grid.innerHTML="";
  characters.forEach(c=>{
    grid.innerHTML+=`
      <div class="card">
        <div class="face">${imgTag(c.img)}</div>
        <b>${c.name}</b>
        <small>Güç: ${c.power}</small><br>
        <button onclick="selectChar('${c.key}')">Seç</button>
      </div>`;
  });
}

function selectChar(key){
  const c=characters.find(x=>x.key===key);
  characterKey=c.key;
  characterName=c.name;
  imageName=c.img;
  localStorage.setItem("lastCharacter",characterName);
  infoOpen=false;
  renderCharacterDetail();
  go("characterDetail");
}

function renderCharacterDetail(){
  const c=characters.find(x=>x.key===characterKey);
  document.getElementById("characterDetailContent").innerHTML=`
    <div class="face">${imgTag(c.img)}</div>
    <h2>${c.name}</h2>
    <p><b>Nereli:</b> ${c.origin}</p>
    <p><b>Gücü:</b> ${c.power}</p>
    <p><b>Rolü:</b> ${c.role}</p>
    <div id="extraInfo" style="display:none">
      <p>${c.name}, Efsaneler Takımı içinde kendi doğasından gelen gücüyle görev alır. Her oyun yeniden karışan görevlerde farklı kararlar vermen gerekir.</p>
    </div>
  `;
}

function toggleCharacterInfo(){
  const el=document.getElementById("extraInfo");
  el.style.display=el.style.display==="none"?"block":"none";
}

function startGame(){
  score=0;
  taskIndex=0;
  answered=false;
  mistakeShield=characterKey==="pisi";
  if(characterKey==="firfir") score+=5;
  currentTasks=pickFive(banks[characterKey]);
  loadTask();
  go("game");
}

function powerText(){
  const c=characters.find(x=>x.key===characterKey);
  return "Özel güç aktif: "+c.power;
}

function loadTask(){
  clearInterval(timer);
  answered=false;
  time=20;
  currentTask=currentTasks[taskIndex];

  document.getElementById("powerText").innerText=powerText();
  document.getElementById("taskTitle").innerText=(taskIndex+1)+". Görev";
  document.getElementById("taskDesc").innerText=currentTask.desc;

  renderHelp();
  renderOptions();
  updateUI();

  timer=setInterval(()=>{
    time--;
    updateUI();
    if(time<=0 && !answered){
      showFeedback("Süre doldu!");
      flash("wrong");
      nextTask();
    }
  },1000);
}

function renderHelp(){
  const h=document.getElementById("helpArea");
  h.innerHTML="";
  if(!currentTask.helper) return;

  const labels={
    ustat:"Üstat’tan yardım iste",
    akincan:"Akıncan’dan yardım iste",
    tuana:"Tuana’dan yardım iste"
  };

  const b=document.createElement("button");
  b.className="help-btn";
  b.innerText=labels[currentTask.helper];
  b.onclick=()=>showHelper(currentTask.helper,currentTask.msg);
  h.appendChild(b);
}

function renderOptions(){
  const box=document.getElementById("options");
  box.innerHTML="";
  currentTask.options.forEach(o=>{
    const b=document.createElement("button");
    b.innerText=o.text;
    b.dataset.correct=o.correct;
    b.onclick=()=>answer(o.correct,b);
    box.appendChild(b);
  });
}

function showHelper(type,msg){
  const img={ustat:"ustat",akincan:"akincan",tuana:"tuana"}[type];
  const name={ustat:"Üstat",akincan:"Akıncan",tuana:"Tuana"}[type];
  document.getElementById("helperFace").innerHTML=imgTag(img);
  document.getElementById("helperName").innerText=name;
  document.getElementById("helperMessage").innerText=msg || "Dikkatli bak. Doğru cevap ipucunun içinde.";
  document.getElementById("helperOverlay").style.display="flex";
}

function closeHelper(){
  document.getElementById("helperOverlay").style.display="none";
}

function answer(correct,btn){
  if(answered) return;
  answered=true;
  clearInterval(timer);

  document.querySelectorAll("#options button").forEach(b=>{
    b.disabled=true;
    if(b.dataset.correct==="true") b.classList.add("correct-btn");
  });

  if(correct){
    let point=10;
    if(characterKey==="kasirga") point=15;
    if(characterKey==="sutlac" && currentTask.desc.includes("şifre")) point=20;
    if(characterKey==="ustat" && currentTask.helper==="ustat") point+=5;
    if(characterKey==="cankus" && currentTask.helper==="akincan") point+=5;
    score+=point;
    flash("correct");
    showFeedback("Doğru seçim!");
  }else{
    btn.classList.add("wrong-btn");
    if(characterKey==="pisi" && mistakeShield){
      mistakeShield=false;
      score+=5;
      flash("correct");
      showFeedback("Pişi gücü: yanlış affedildi!");
    }else{
      if(characterKey==="simit") score=Math.max(0,score-2);
      flash("wrong");
      showFeedback("Yanlış seçim!");
    }
  }

  updateUI();
  setTimeout(nextTask,1100);
}

function nextTask(){
  clearInterval(timer);
  taskIndex++;
  if(taskIndex>=currentTasks.length) finish();
  else loadTask();
}

function updateUI(){
  document.getElementById("time").innerText=time;
  document.getElementById("score").innerText=score;
}

function flash(type){
  document.body.classList.add(type==="correct"?"flash-correct":"flash-wrong");
  setTimeout(()=>document.body.classList.remove("flash-correct","flash-wrong"),220);
}

function showFeedback(text){
  const f=document.getElementById("feedback");
  f.innerText=text;
  f.classList.add("show");
  setTimeout(()=>f.classList.remove("show"),900);
}

async function finish() {
  saveStats();

  let badge = "⚠️", title = "Daha yolun var!", level = "ÇAYLAK SEVİYE";
  finalLevel = "Çaylak";

  if (score >= 65) {
    badge = "👑"; title = "Gerçek bir Efsanesin!"; level = "EFSANE SEVİYE"; finalLevel = "Efsane";
  } else if (score >= 40) {
    badge = "🔥"; title = "Takımın liderisin!"; level = "LİDER SEVİYE"; finalLevel = "Lider";
  }

  const c = characters.find(x => x.key === characterKey);

  document.getElementById("badge").innerText = badge;
  document.getElementById("resultText").innerText = title;
  document.getElementById("charText").innerHTML = `${imgTag(imageName, "result-img")}<br><b>${characterName}</b>`;
  document.getElementById("levelText").innerText = level;
  document.getElementById("powerResult").innerText = "Özel güç: " + c.power;
  document.getElementById("finalScore").innerText = "Skor: " + score;

  go("result");
  await renderLeaderboard();
}

function saveStats(){
  let playCount=parseInt(localStorage.getItem("playCount")||"0")+1;
  let bestScore=parseInt(localStorage.getItem("bestScore")||"0");
  if(score>bestScore) bestScore=score;
  localStorage.setItem("playCount",playCount);
  localStorage.setItem("bestScore",bestScore);
  localStorage.setItem("lastCharacter",characterName);
}

async function savePlayerScore() {
  const btn = document.querySelector("#result .result-card button");
  const nameInput = document.getElementById("playerName");
  const name = nameInput.value.trim() || "İsimsiz Kahraman";

  // Butonu devre dışı bırak
  document.querySelectorAll("#result button").forEach(b => b.disabled = true);

  const { error } = await db
    .from("scores")
    .insert([{
      display_name: name,
      character_key: characterKey,
      character_name: characterName,
      score: score
    }]);

  if (error) {
    showFeedback("Kayıt hatası!");
    document.querySelectorAll("#result button").forEach(b => b.disabled = false);
    console.error(error);
    return;
  }

  showFeedback("Skor kaydedildi! 🏆");
  setTimeout(() => restart(), 1500);
}

async function renderLeaderboard() {
  const { data, error } = await db
    .from("global_leaderboard")
    .select("*");

  if (error) {
    console.error(error);
    return;
  }

  let html = "<h3>🏆 Global Sıralama</h3>";

  if (!data.length) {
    html += "<p>Henüz skor kaydı yok.</p>";
  }

  data.forEach((x, i) => {
    const medal = i === 0 ? "👑" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}.`;
    html += `
      <div class="leader-row">
        <span>${medal} ${x.display_name} (${x.character_name})</span>
        <b>${x.score}</b>
      </div>`;
  });

  document.getElementById("leaderboard").innerHTML = html;
}

function showLeaderboardOnly(){
  document.getElementById("badge").innerText="🎁";
  document.getElementById("resultText").innerText="Ödül ve Sıralama";
  document.getElementById("charText").innerHTML="";
  document.getElementById("levelText").innerText="En yüksek puanı yapanlar ödül kazanır.";
  document.getElementById("powerResult").innerText="";
  document.getElementById("finalScore").innerText="";
  renderLeaderboard();
  go("result");
}

function updateStatsUI(){
  const pc=localStorage.getItem("playCount")||"0";
  const bs=localStorage.getItem("bestScore")||"0";
  const lc=localStorage.getItem("lastCharacter")||"-";

  document.getElementById("playCountLanding").innerText=pc;
  document.getElementById("bestScoreLanding").innerText=bs;

  if(document.getElementById("playCountResult")){
    document.getElementById("playCountResult").innerText=pc;
    document.getElementById("bestScoreResult").innerText=bs;
    document.getElementById("lastCharacterResult").innerText=lc;
  }
}

function restart(){
  clearInterval(timer);
  go("landing");
}

function share(){
  const text="Ben Efsaneler Takımı’nda "+characterName+" oldum 🔥 Seviyem: "+finalLevel+" | Skorum: "+score+". Sen hangisisin?";
  const url=window.location.href;
  if(navigator.share){
    navigator.share({title:"Efsaneler Takımı",text,url});
  }else{
    window.open("https://wa.me/?text="+encodeURIComponent(text+" "+url),"_blank");
  }
}

function applyCampaignMode(){
  const params=new URLSearchParams(window.location.search);
  const mode=params.get("mode") || "social";

  if(mode==="poster"){
    document.getElementById("landingWarning").innerText="ACİL OPERASYON";
    document.getElementById("landingTitle").innerText="İSTANBUL ESERLERİ ÇALINDI";
    document.getElementById("landingText").innerHTML="Görev seni bekliyor.<br>QR sistemi aktive edildi.<br>Efsaneler Takımı hemen harekete geçmeli.";
  }

  if(mode==="sinema"){
    document.getElementById("landingWarning").innerText="SİNEMA OPERASYONU";
    document.getElementById("landingTitle").innerText="PROJEKSİYON ODASI KİLİTLENDİ";
    document.getElementById("landingText").innerHTML="Film başlamadan görevi tamamla.<br>Gizli mesaj sinema sistemine sızdı.";
  }

  if(mode==="billboard"){
    document.getElementById("landingWarning").innerText="ŞEHİR ALARMI";
    document.getElementById("landingTitle").innerText="ŞEHİR SENİ BEKLİYOR";
    document.getElementById("landingText").innerHTML="Billboard sinyalleri aktive edildi.<br>İstanbul genelinde görev başladı.";
  }
}

renderCharacters();
applyCampaignMode();
updateStatsUI();