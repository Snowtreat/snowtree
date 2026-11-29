/* ===== ЯЗЫКИ ИГРЫ =====
   Русский — основной язык: в коде игры все тексты написаны по-русски.
   Здесь словарь: русская фраза → переводы в порядке [английский, украинский, испанский, португальский, индонезийский].
   {0}, {1}, {2} — места, куда игра подставляет числа или названия.
   Чтобы добавить новую фразу: в игре пишем tl('Русский текст'), а сюда — строку с переводами. */
const LANGS=[['ru','Русский'],['en','English'],['uk','Українська'],['es','Español'],['pt','Português'],['id','Bahasa Indonesia']];
const LANG_IDX={en:0,uk:1,es:2,pt:3,id:4};
const I18N={
/* --- площадь, верхняя панель, меню --- */
"Снежный шар":["Snow Globe","Сніжна куля","Bola de nieve","Globo de neve","Bola Salju"],
"Магазин":["Shop","Крамниця","Tienda","Loja","Toko"],
"Дуэль":["Duel","Дуель","Duelo","Duelo","Duel"],
"Турнир":["Tournament","Турнір","Torneo","Torneio","Turnamen"],
"Друзья":["Friends","Друзі","Amigos","Amigos","Teman"],
"Коллекции":["Collections","Колекції","Colecciones","Coleções","Koleksi"],
"Награды":["Rewards","Нагороди","Premios","Prêmios","Hadiah"],
"Ёлка":["Tree","Ялинка","Árbol","Árvore","Pohon"],
"Ёлка. Нажми, чтобы стряхнуть снег":["Tree. Tap to shake off the snow","Ялинка. Натисни, щоб струсити сніг","Árbol. Toca para sacudir la nieve","Árvore. Toque para sacudir a neve","Pohon. Ketuk untuk mengguncang salju"],
"Твой герой":["Your hero","Твій герой","Tu héroe","Seu herói","Pahlawanmu"],
"Сундук":["Chest","Скриня","Cofre","Baú","Peti"],
"Сменить героя":["Change hero","Змінити героя","Cambiar héroe","Trocar herói","Ganti pahlawan"],
"Монеты":["Coins","Монети","Monedas","Moedas","Koin"],
"Кристаллы":["Crystals","Кристали","Cristales","Cristais","Kristal"],
"Звук":["Sound","Звук","Sonido","Som","Suara"],
"Язык":["Language","Мова","Idioma","Idioma","Bahasa"],
"Закрыть":["Close","Закрити","Cerrar","Fechar","Tutup"],
"Нажми на ёлку, куда повесить":["Tap the tree where to hang it","Натисни на ялинку, куди повісити","Toca el árbol donde colgarlo","Toque na árvore onde pendurar","Ketuk pohon tempat menggantungnya"],
"Отмена":["Cancel","Скасувати","Cancelar","Cancelar","Batal"],
"Открыть!":["Open!","Відкрити!","¡Abrir!","Abrir!","Buka!"],
"Этап {0}":["Stage {0}","Етап {0}","Etapa {0}","Etapa {0}","Tahap {0}"],
"Этап {0} из 5":["Stage {0} of 5","Етап {0} з 5","Etapa {0} de 5","Etapa {0} de 5","Tahap {0} dari 5"],
"ещё {0} до этапа {1}":["{0} more to stage {1}","ще {0} до етапу {1}","faltan {0} para la etapa {1}","faltam {0} para a etapa {1}","{0} lagi ke tahap {1}"],
"максимальный рост":["max growth","максимальний ріст","crecimiento máximo","crescimento máximo","pertumbuhan maksimal"],
"Сияние {0}":["Glow {0}","Сяйво {0}","Brillo {0}","Brilho {0}","Kilau {0}"],

/* --- выбор героя --- */
"Выбери своего героя":["Choose your hero","Обери свого героя","Elige tu héroe","Escolha seu herói","Pilih pahlawanmu"],
"Он будет встречать тебя на площади и в дуэлях. Поменять можно потом, нажав на аватар.":["Your hero will greet you in the square and in duels. You can change it later by tapping your avatar.","Він зустрічатиме тебе на площі та в дуелях. Змінити можна потім, натиснувши на аватар.","Te recibirá en la plaza y en los duelos. Puedes cambiarlo luego tocando tu avatar.","Ele vai te receber na praça e nos duelos. Dá para trocar depois tocando no avatar.","Dia akan menyambutmu di alun-alun dan saat duel. Bisa diganti nanti dengan mengetuk avatar."],
"Добрый странник":["Kind Wanderer","Добрий мандрівник","Viajero Amable","Viajante Bondoso","Pengembara Baik"],
"Снежная хозяюшка":["Snow Hostess","Сніжна господиня","Anfitriona de Nieve","Anfitriã da Neve","Nona Salju"],
"Добро пожаловать, Добрый странник!":["Welcome, Kind Wanderer!","Ласкаво просимо, Добрий мандрівнику!","¡Bienvenido, Viajero Amable!","Bem-vindo, Viajante Bondoso!","Selamat datang, Pengembara Baik!"],
"Добро пожаловать, Снежная хозяюшка!":["Welcome, Snow Hostess!","Ласкаво просимо, Сніжна господине!","¡Bienvenida, Anfitriona de Nieve!","Bem-vinda, Anfitriã da Neve!","Selamat datang, Nona Salju!"],

/* --- диалоги героя (обучение) --- */
"Далее":["Next","Далі","Siguiente","Próximo","Lanjut"],
"Пропустить":["Skip","Пропустити","Saltar","Pular","Lewati"],
"Начать!":["Let's go!","Почнімо!","¡Empezar!","Começar!","Mulai!"],
"Понятно":["Got it","Зрозуміло","Entendido","Entendi","Mengerti"],
"Привет! Я {0}. Добро пожаловать в нашу снежную деревню! Давай покажу, что здесь есть.":["Hi! I'm the {0}. Welcome to our snowy village! Let me show you around.","Привіт! Я {0}. Ласкаво просимо до нашого сніжного селища! Давай покажу, що тут є.","¡Hola! Soy {0}. ¡Bienvenido a nuestra aldea nevada! Te enseño lo que hay aquí.","Oi! Eu sou {0}. Bem-vindo à nossa vila nevada! Vou te mostrar o que tem aqui.","Halo! Aku {0}. Selamat datang di desa salju kami! Ayo kutunjukkan isinya."],
"Это наша ёлка. Чем больше на ней игрушек, тем больше Сияния — и тем выше она растёт. Всего 5 этапов роста!":["This is our tree. The more ornaments on it, the more Glow — and the taller it grows. There are 5 growth stages!","Це наша ялинка. Що більше на ній іграшок, то більше Сяйва — і то вища вона росте. Усього 5 етапів росту!","Este es nuestro árbol. Cuantos más adornos tenga, más Brillo — y más crece. ¡Hay 5 etapas de crecimiento!","Esta é a nossa árvore. Quanto mais enfeites, mais Brilho — e mais ela cresce. São 5 etapas de crescimento!","Ini pohon kita. Makin banyak hiasan, makin banyak Kilau — dan makin tinggi pohonnya. Ada 5 tahap pertumbuhan!"],
"Нажми «Ёлка» внизу и выбери игрушку — она сразу повиснет на ветках. Каждый новый вид игрушки даёт Сияние.":["Tap “Tree” below and pick an ornament — it'll hang on the branches right away. Every new kind of ornament gives Glow.","Натисни «Ялинка» внизу й обери іграшку — вона одразу повисне на гілках. Кожен новий вид іграшки дає Сяйво.","Toca «Árbol» abajo y elige un adorno: se colgará en las ramas al momento. Cada tipo nuevo de adorno da Brillo.","Toque em “Árvore” embaixo e escolha um enfeite: ele vai direto para os galhos. Cada tipo novo de enfeite dá Brilho.","Ketuk “Pohon” di bawah dan pilih hiasan — langsung tergantung di dahan. Setiap jenis hiasan baru memberi Kilau."],
"Монеты дают дуэли, бесплатный сундук у ёлки (раз в 2 часа) и подарки под ёлкой. Заглядывай почаще!":["You get coins from duels, the free chest by the tree (every 2 hours) and the gifts under the tree. Drop by often!","Монети дають дуелі, безкоштовна скриня біля ялинки (раз на 2 години) і подарунки під ялинкою. Заглядай частіше!","Las monedas salen de los duelos, del cofre gratis junto al árbol (cada 2 horas) y de los regalos bajo el árbol. ¡Pásate a menudo!","Moedas vêm dos duelos, do baú grátis perto da árvore (a cada 2 horas) e dos presentes sob a árvore. Passe aqui sempre!","Koin didapat dari duel, peti gratis di dekat pohon (tiap 2 jam), dan hadiah di bawah pohon. Sering-seringlah mampir!"],
"В «Дуэли» сбивай снежками игрушки с ёлки соперника. За победы — монеты и Сияние, а задания дня дают ещё больше.":["In “Duel”, knock the ornaments off your rival's tree with snowballs. Wins give coins and Glow, and daily tasks give even more.","У «Дуелі» збивай сніжками іграшки з ялинки суперника. За перемоги — монети та Сяйво, а завдання дня дають ще більше.","En «Duelo», derriba con bolas de nieve los adornos del árbol rival. Las victorias dan monedas y Brillo, y las tareas del día, aún más.","No “Duelo”, derrube com bolas de neve os enfeites da árvore do rival. Vitórias dão moedas e Brilho, e as tarefas do dia dão ainda mais.","Di “Duel”, jatuhkan hiasan di pohon lawan dengan bola salju. Menang memberi koin dan Kilau, dan tugas harian memberi lebih banyak lagi."],
"В магазине есть игрушки, верхушки, гирлянды и сундуки с сюрпризами.":["The shop has ornaments, toppers, lights and surprise chests.","У крамниці є іграшки, верхівки, гірлянди та скрині із сюрпризами.","En la tienda hay adornos, puntas, luces y cofres sorpresa.","Na loja há enfeites, ponteiras, luzes e baús surpresa.","Di toko ada hiasan, puncak, lampu, dan peti kejutan."],
"Собери все 5 игрушек одной коллекции — получишь кристаллы и много Сияния.":["Collect all 5 ornaments of one collection to get crystals and lots of Glow.","Збери всі 5 іграшок однієї колекції — отримаєш кристали й багато Сяйва.","Reúne los 5 adornos de una colección y conseguirás cristales y mucho Brillo.","Junte os 5 enfeites de uma coleção e ganhe cristais e muito Brilho.","Kumpulkan 5 hiasan dari satu koleksi untuk dapat kristal dan banyak Kilau."],
"А в «Наградах» каждый день ждут подарок за вход и окошко адвент-календаря. Не пропускай!":["And in “Rewards”, a login gift and an advent calendar door wait for you every day. Don't miss them!","А в «Нагородах» щодня чекають подарунок за вхід і віконце адвент-календаря. Не пропускай!","Y en «Premios» te esperan cada día un regalo por entrar y una ventanita del calendario de Adviento. ¡No te los pierdas!","E em “Prêmios” todo dia te esperam um presente por entrar e uma janelinha do calendário do Advento. Não perca!","Dan di “Hadiah”, setiap hari ada hadiah login dan jendela kalender Advent. Jangan sampai terlewat!"],
"Вот и всё! Повесь первые игрушки на ёлку. Если что — нажми на меня, подскажу.":["That's it! Hang your first ornaments on the tree. If you need help, tap me and I'll give you a tip.","Ось і все! Повісь перші іграшки на ялинку. Якщо що — натисни на мене, підкажу.","¡Eso es todo! Cuelga tus primeros adornos en el árbol. Si necesitas ayuda, tócame y te daré una pista.","É isso! Pendure seus primeiros enfeites na árvore. Se precisar, toque em mim que eu te dou uma dica.","Sudah! Gantung hiasan pertamamu di pohon. Kalau perlu bantuan, ketuk aku untuk tips."],

/* --- этапы ёлки --- */
"Росток":["Sprout","Паросток","Brote","Broto","Tunas"],
"Маленькая ёлочка":["Little tree","Маленька ялинка","Arbolito","Arvorezinha","Pohon kecil"],
"Пушистая":["Fluffy","Пухнаста","Frondoso","Frondosa","Rimbun"],
"Большая":["Big","Велика","Grande","Grande","Besar"],
"Сказочная":["Fairytale","Казкова","De cuento","Encantada","Dongeng"],
"3 места для игрушек":["3 ornament spots","3 місця для іграшок","3 huecos para adornos","3 lugares para enfeites","3 tempat hiasan"],
"+3 места и новый снежок для дуэлей":["+3 spots and a new snowball for duels","+3 місця і нова сніжка для дуелей","+3 huecos y una bola nueva para duelos","+3 lugares e uma bola nova para duelos","+3 tempat dan bola salju baru untuk duel"],
"гирлянды в магазине и сундук получше":["lights in the shop and a better chest","гірлянди в крамниці та краща скриня","luces en la tienda y un cofre mejor","luzes na loja e um baú melhor","lampu di toko dan peti yang lebih baik"],
"звезда-верхушка и новая арена":["a top star and a new arena","зірка-верхівка і нова арена","una estrella de punta y una arena nueva","uma estrela no topo e uma arena nova","bintang puncak dan arena baru"],
"свечение и золотая рамка":["a glow and a golden frame","сяйво і золота рамка","un resplandor y un marco dorado","um brilho e uma moldura dourada","cahaya dan bingkai emas"],
"Ёлка выросла: {0}! Открыто: {1}":["The tree grew: {0}! Unlocked: {1}","Ялинка виросла: {0}! Відкрито: {1}","¡El árbol creció: {0}! Desbloqueado: {1}","A árvore cresceu: {0}! Desbloqueado: {1}","Pohon tumbuh: {0}! Terbuka: {1}"],

/* --- верхушки --- */
"Золотая звезда":["Gold star","Золота зірка","Estrella dorada","Estrela dourada","Bintang emas"],
"Серебряная снежинка":["Silver snowflake","Срібна сніжинка","Copo de nieve plateado","Floco de neve prateado","Kepingan salju perak"],
"Хрустальная звезда":["Crystal star","Кришталева зірка","Estrella de cristal","Estrela de cristal","Bintang kristal"],
"Золотой ангел":["Gold angel","Золотий ангел","Ángel dorado","Anjo dourado","Malaikat emas"],
"Волшебный шпиль":["Magic spire","Чарівний шпиль","Aguja mágica","Ponteira mágica","Puncak ajaib"],

/* --- гирлянды и режимы --- */
"Ровный":["Steady","Рівний","Fijo","Fixo","Tetap"],
"Мерцание":["Twinkle","Мерехтіння","Parpadeo","Cintilar","Berkelip"],
"Бегущие огни":["Chasing lights","Біжучі вогні","Luces corredizas","Luzes corridas","Lampu berjalan"],
"Волна":["Wave","Хвиля","Ola","Onda","Gelombang"],
"Радуга":["Rainbow","Веселка","Arcoíris","Arco-íris","Pelangi"],
"Звездопад":["Starfall","Зорепад","Lluvia de estrellas","Chuva de estrelas","Hujan bintang"],
"Тёплая золотая":["Warm gold","Тепла золота","Dorada cálida","Dourada quente","Emas hangat"],
"Разноцветная":["Multicolor","Різнобарвна","Multicolor","Colorida","Warna-warni"],
"Ледяная":["Icy","Крижана","Helada","Gelada","Es"],
"Конфетная":["Candy","Цукеркова","Caramelo","Doce","Permen"],
"Волшебная":["Magic","Чарівна","Mágica","Mágica","Ajaib"],

/* --- редкость --- */
"обычная":["common","звичайна","común","comum","biasa"],
"редкая":["rare","рідкісна","rara","rara","langka"],
"волшебная":["magic","чарівна","mágica","mágica","ajaib"],
"простая":["simple","проста","sencilla","simples","sederhana"],

/* --- коллекции и игрушки --- */
"Простые":["Simple","Прості","Sencillos","Simples","Sederhana"],
"Снежинки":["Snowflakes","Сніжинки","Copos de nieve","Flocos de neve","Kepingan salju"],
"Хрустальные":["Crystal","Кришталеві","Cristal","Cristal","Kristal"],
"Фигурки Рождества":["Christmas figures","Різдвяні фігурки","Figuras navideñas","Figuras de Natal","Figur Natal"],
"Волшебная ночь":["Magic night","Чарівна ніч","Noche mágica","Noite mágica","Malam ajaib"],
"Красный шар":["Red ball","Червона куля","Bola roja","Bola vermelha","Bola merah"],
"Золотой шар":["Gold ball","Золота куля","Bola dorada","Bola dourada","Bola emas"],
"Зелёный шар":["Green ball","Зелена куля","Bola verde","Bola verde","Bola hijau"],
"Синий шар":["Blue ball","Синя куля","Bola azul","Bola azul","Bola biru"],
"Серебряный шар":["Silver ball","Срібна куля","Bola plateada","Bola prateada","Bola perak"],
"Белая снежинка":["White snowflake","Біла сніжинка","Copo blanco","Floco branco","Kepingan putih"],
"Голубая снежинка":["Sky-blue snowflake","Блакитна сніжинка","Copo celeste","Floco celeste","Kepingan biru muda"],
"Мятная снежинка":["Mint snowflake","М'ятна сніжинка","Copo de menta","Floco de menta","Kepingan mint"],
"Золотая снежинка":["Golden snowflake","Золота сніжинка","Copo dorado","Floco dourado","Kepingan emas"],
"Сапфировая снежинка":["Sapphire snowflake","Сапфірова сніжинка","Copo de zafiro","Floco de safira","Kepingan safir"],
"Хрустальный шар":["Crystal ball","Кришталева куля","Bola de cristal","Bola de cristal","Bola kristal"],
"Хрустальная сосулька":["Crystal icicle","Кришталева бурулька","Carámbano de cristal","Pingente de cristal","Es gantung kristal"],
"Хрустальная снежинка":["Crystal snowflake","Кришталева сніжинка","Copo de cristal","Floco de cristal","Kepingan kristal"],
"Хрустальный колокольчик":["Crystal bell","Кришталевий дзвіночок","Campana de cristal","Sino de cristal","Lonceng kristal"],
"Снеговик":["Snowman","Сніговик","Muñeco de nieve","Boneco de neve","Manusia salju"],
"Пряничный человечек":["Gingerbread man","Пряниковий чоловічок","Hombre de jengibre","Boneco de gengibre","Manusia jahe"],
"Оленёнок":["Fawn","Оленятко","Cervatillo","Renazinha","Rusa kecil"],
"Ангелочек":["Little angel","Янголятко","Angelito","Anjinho","Malaikat kecil"],
"Щелкунчик":["Nutcracker","Лускунчик","Cascanueces","Quebra-nozes","Pemecah kenari"],
"Сонный месяц":["Sleepy moon","Сонний місяць","Luna dormilona","Lua sonolenta","Bulan mengantuk"],
"Падающая звезда":["Shooting star","Падаюча зірка","Estrella fugaz","Estrela cadente","Bintang jatuh"],
"Фонарик":["Lantern","Ліхтарик","Farolillo","Lanterna","Lentera"],
"Золотая шишка":["Golden pinecone","Золота шишка","Piña dorada","Pinha dourada","Pinus emas"],
"Звёздный шар":["Starry ball","Зоряна куля","Bola estrellada","Bola estrelada","Bola berbintang"],
"Сладости":["Sweets","Солодощі","Dulces","Doces","Manisan"],
"Лесные зверята":["Forest friends","Лісові звірята","Animalitos del bosque","Bichinhos da floresta","Hewan hutan"],
"Карамельная трость":["Candy cane","Карамельна паличка","Bastón de caramelo","Bengala de doce","Permen tongkat"],
"Трость":["Cane","Паличка","Bastón","Bengala","Tongkat"],
"Леденец":["Lollipop","Льодяник","Piruleta","Pirulito","Lolipop"],
"Капкейк":["Cupcake","Капкейк","Magdalena","Cupcake","Kue mangkuk"],
"Макарон":["Macaron","Макарон","Macaron","Macaron","Makaron"],
"Мятная конфета":["Peppermint candy","М'ятна цукерка","Caramelo de menta","Bala de hortelã","Permen mint"],
"Конфета":["Candy","Цукерка","Caramelo","Bala","Permen"],
"Лисичка":["Little fox","Лисичка","Zorrito","Raposinha","Rubah kecil"],
"Совушка":["Little owl","Совеня","Buhito","Corujinha","Burung hantu"],
"Зайчик":["Bunny","Зайчик","Conejito","Coelhinho","Kelinci"],
"Пингвин":["Penguin","Пінгвін","Pingüino","Pinguim","Penguin"],
"Медвежонок":["Bear cub","Ведмежа","Osito","Ursinho","Anak beruang"],
/* короткие подписи игрушек под картинками */
"Красный":["Red","Червона","Roja","Vermelha","Merah"],
"Золотой":["Gold","Золота","Dorada","Dourada","Emas"],
"Зелёный":["Green","Зелена","Verde","Verde","Hijau"],
"Синий":["Blue","Синя","Azul","Azul","Biru"],
"Серебряный":["Silver","Срібна","Plateada","Prateada","Perak"],
"Белая":["White","Біла","Blanco","Branco","Putih"],
"Голубая":["Sky blue","Блакитна","Celeste","Celeste","Biru muda"],
"Мятная":["Mint","М'ятна","Menta","Menta","Mint"],
"Золотая":["Golden","Золота","Dorado","Dourado","Emas"],
"Сапфировая":["Sapphire","Сапфірова","Zafiro","Safira","Safir"],
"шар":["ball","куля","bola","bola","bola"],
"сосулька":["icicle","бурулька","carámbano","pingente","es gantung"],
"звезда":["star","зірка","estrella","estrela","bintang"],
"снежинка":["snowflake","сніжинка","copo","floco","kepingan"],
"колокольчик":["bell","дзвіночок","campana","sino","lonceng"],
"Пряничный":["Gingerbread","Пряник","Jengibre","Gengibre","Jahe"],
"Сонный":["Sleepy","Сонний","Dormilona","Sonolenta","Mengantuk"],
"Падающая":["Shooting","Падаюча","Fugaz","Cadente","Jatuh"],
"Звёздный":["Starry","Зоряна","Estrellada","Estrelada","Berbintang"],

/* --- игрушки на ёлке --- */
"Места нет — вырасти ёлку, чтобы вешать больше":["No room — grow the tree to hang more","Місця немає — вирости ялинку, щоб вішати більше","No hay sitio: haz crecer el árbol para colgar más","Sem espaço: faça a árvore crescer para pendurar mais","Tidak ada tempat — tumbuhkan pohon untuk menggantung lebih banyak"],
"{0} на ёлке: +{1} Сияния. Перетащи её, куда нравится":["{0} is on the tree: +{1} Glow. Drag it wherever you like","{0} на ялинці: +{1} Сяйва. Перетягни її, куди хочеш","{0} en el árbol: +{1} de Brillo. Arrástralo donde quieras","{0} na árvore: +{1} de Brilho. Arraste para onde quiser","{0} di pohon: +{1} Kilau. Geser ke mana saja"],
"Перетащи игрушку, куда нравится":["Drag the ornament wherever you like","Перетягни іграшку, куди хочеш","Arrastra el adorno donde quieras","Arraste o enfeite para onde quiser","Geser hiasan ke mana saja"],
"Игрушка вернулась в коробку":["The ornament went back to the box","Іграшка повернулася в коробку","El adorno volvió a la caja","O enfeite voltou para a caixa","Hiasan kembali ke kotak"],
"Повесь игрушку на ветки. Чтобы убрать — утащи её подальше от ёлки":["Hang it on the branches. To remove it, drag it far from the tree","Повісь іграшку на гілки. Щоб прибрати — відтягни її подалі від ялинки","Cuélgalo en las ramas. Para quitarlo, arrástralo lejos del árbol","Pendure nos galhos. Para tirar, arraste para longe da árvore","Gantung di dahan. Untuk melepas, geser jauh dari pohon"],

/* --- подарки, сундук, награды --- */
"Маленький подарок":["Small gift","Маленький подарунок","Regalo pequeño","Presente pequeno","Hadiah kecil"],
"Снежный подарок":["Snow gift","Сніжний подарунок","Regalo de nieve","Presente de neve","Hadiah salju"],
"Алмазный подарок":["Diamond gift","Діамантовий подарунок","Regalo de diamante","Presente de diamante","Hadiah berlian"],
"+{0} монет":["+{0} coins","+{0} монет","+{0} monedas","+{0} moedas","+{0} koin"],
"+{0} кристаллов":["+{0} crystals","+{0} кристалів","+{0} cristales","+{0} cristais","+{0} kristal"],
"{0}: +{1} монет, +{2} Сияния":["{0}: +{1} coins, +{2} Glow","{0}: +{1} монет, +{2} Сяйва","{0}: +{1} monedas, +{2} de Brillo","{0}: +{1} moedas, +{2} de Brilho","{0}: +{1} koin, +{2} Kilau"],
"{0}: +{1} кристаллов, +{2} Сияния":["{0}: +{1} crystals, +{2} Glow","{0}: +{1} кристалів, +{2} Сяйва","{0}: +{1} cristales, +{2} de Brillo","{0}: +{1} cristais, +{2} de Brilho","{0}: +{1} kristal, +{2} Kilau"],
", игрушка «{0}»":[", ornament “{0}”",", іграшка «{0}»",", adorno «{0}»",", enfeite “{0}”",", hiasan “{0}”"],
"Сундук: +{0} монет, +{1} Сияния":["Chest: +{0} coins, +{1} Glow","Скриня: +{0} монет, +{1} Сяйва","Cofre: +{0} monedas, +{1} de Brillo","Baú: +{0} moedas, +{1} de Brilho","Peti: +{0} koin, +{1} Kilau"],
", +1 кристалл":[", +1 crystal",", +1 кристал",", +1 cristal",", +1 cristal",", +1 kristal"],
"{0} кристалла":["{0} crystals","{0} кристали","{0} cristales","{0} cristais","{0} kristal"],

/* --- подарки адвент-календаря --- */
"Подарочная коробка":["Gift box","Подарункова коробка","Caja de regalo","Caixa de presente","Kotak hadiah"],
"Пряничный домик":["Gingerbread house","Пряниковий будиночок","Casita de jengibre","Casinha de gengibre","Rumah jahe"],
"Конфета-хлопушка":["Christmas cracker","Цукерка-хлопавка","Caramelo sorpresa","Bala surpresa","Permen kejutan"],
"Каждый день открывается одно окошко: подарочная коробка, пряничный домик или конфета-хлопушка. ★ — особый день: верхушка или кристаллы. Пропущенное окошко можно открыть позже за 3 кристалла. 31-е — Ледяной сундук!":["One door opens each day: a gift box, a gingerbread house or a Christmas cracker. ★ marks a special day: a topper or crystals. A missed door can be opened later for 3 crystals. The 31st is an Ice chest!","Щодня відкривається одне віконце: подарункова коробка, пряниковий будиночок або цукерка-хлопавка. ★ — особливий день: верхівка або кристали. Пропущене віконце можна відкрити пізніше за 3 кристали. 31-ше — Крижана скриня!","Cada día se abre una ventanita: una caja de regalo, una casita de jengibre o un caramelo sorpresa. ★ es un día especial: una punta o cristales. Una ventanita perdida se puede abrir luego por 3 cristales. ¡El 31 es un Cofre de hielo!","Todo dia abre uma janelinha: caixa de presente, casinha de gengibre ou bala surpresa. ★ é um dia especial: ponteira ou cristais. Uma janelinha perdida pode ser aberta depois por 3 cristais. O dia 31 é um Baú de gelo!","Setiap hari satu jendela terbuka: kotak hadiah, rumah jahe, atau permen kejutan. ★ menandai hari spesial: puncak atau kristal. Jendela yang terlewat bisa dibuka nanti dengan 3 kristal. Tanggal 31 adalah Peti es!"],

/* --- сундуки из магазина --- */
"Сундуки":["Chests","Скрині","Cofres","Baús","Peti"],

/* --- премиум --- */
"Премиум":["Premium","Преміум","Premium","Premium","Premium"],
"легендарная":["legendary","легендарна","legendario","lendário","legendaris"],
"Королевская сокровищница":["Royal Treasury","Королівська скарбниця","Tesoro real","Tesouro real","Harta kerajaan"],
"Королевская корона":["Royal crown","Королівська корона","Corona real","Coroa real","Mahkota kerajaan"],
"Корона":["Crown","Корона","Corona","Coroa","Mahkota"],
"Рубиновое сердце":["Ruby heart","Рубінове серце","Corazón de rubí","Coração de rubi","Hati rubi"],
"Сердце":["Heart","Серце","Corazón","Coração","Hati"],
"Бриллиантовая звезда":["Diamond star","Діамантова зірка","Estrella de diamante","Estrela de diamante","Bintang berlian"],
"Звезда":["Star","Зірка","Estrella","Estrela","Bintang"],
"Золотая карета":["Golden carriage","Золота карета","Carroza dorada","Carruagem dourada","Kereta emas"],
"Карета":["Carriage","Карета","Carroza","Carruagem","Kereta"],
"Жар-птица":["Firebird","Жар-птиця","Pájaro de fuego","Pássaro de fogo","Burung api"],
"Королевские самоцветы":["Royal gems","Королівські самоцвіти","Gemas reales","Joias reais","Permata kerajaan"],
"Особые товары только за кристаллы — их не найти в сундуках и подарках.":["Special items for crystals only — you won't find them in chests or gifts.","Особливі товари лише за кристали — їх не знайти в скринях і подарунках.","Artículos especiales solo por cristales: no los encontrarás en cofres ni regalos.","Itens especiais só por cristais: você não os encontra em baús nem presentes.","Barang spesial khusus kristal — tidak ada di peti atau hadiah."],
"Легендарные игрушки":["Legendary ornaments","Легендарні іграшки","Adornos legendarios","Enfeites lendários","Hiasan legendaris"],
"Есть ✓":["Owned ✓","Є ✓","Tuyo ✓","Seu ✓","Dimiliki ✓"],
"Ёлка и гирлянда":["Tree and lights","Ялинка і гірлянда","Árbol y luces","Árvore e luzes","Pohon dan lampu"],
"Ледяная хрустальная ёлка":["Ice crystal tree","Крижана кришталева ялинка","Árbol de cristal de hielo","Árvore de cristal de gelo","Pohon kristal es"],
"Скин для всех этапов роста":["Skin for every growth stage","Скін для всіх етапів росту","Aspecto para todas las etapas","Visual para todas as etapas","Skin untuk semua tahap"],
"Все 6 режимов сразу · на любой этап ёлки":["All 6 modes at once · any tree stage","Усі 6 режимів одразу · на будь-який етап","Los 6 modos ya · en cualquier etapa","Os 6 modos já · em qualquer etapa","Semua 6 mode · tahap pohon mana pun"],
"Гирлянды — с этапа 3":["Lights from stage 3","Гірлянди — з етапу 3","Luces desde la etapa 3","Luzes a partir da etapa 3","Lampu mulai tahap 3"],
"Ледяная ёлка твоя! Снять или надеть — во вкладке «Премиум»":["The ice tree is yours! Put it on or off in the “Premium” tab","Крижана ялинка твоя! Зняти чи надіти — у вкладці «Преміум»","¡El árbol de hielo es tuyo! Póntelo o quítalo en la pestaña «Premium»","A árvore de gelo é sua! Coloque ou tire na aba “Premium”","Pohon es milikmu! Pasang atau lepas di tab “Premium”"],
"Скин надет":["Skin on","Скін надіто","Aspecto puesto","Visual ativado","Skin dipasang"],
"Скин снят":["Skin off","Скін знято","Aspecto quitado","Visual desativado","Skin dilepas"],
"Гирлянда «{0}» твоя!":["The “{0}” lights are yours!","Гірлянда «{0}» твоя!","¡Las luces «{0}» son tuyas!","As luzes “{0}” são suas!","Lampu “{0}” milikmu!"],
"Легендарная коллекция — только в магазине, вкладка «Премиум».":["Legendary collection — only in the shop, “Premium” tab.","Легендарна колекція — лише в крамниці, вкладка «Преміум».","Colección legendaria: solo en la tienda, pestaña «Premium».","Coleção lendária: só na loja, aba “Premium”.","Koleksi legendaris — hanya di toko, tab “Premium”."],
"Джекпот!":["Jackpot!","Джекпот!","¡Premio gordo!","Jackpot!","Jackpot!"],
"Шанс джекпота: {0} кристаллов":["Jackpot chance: {0} crystals","Шанс джекпоту: {0} кристалів","Opción de premio gordo: {0} cristales","Chance de jackpot: {0} cristais","Peluang jackpot: {0} kristal"],
"Календарь работает с 1 по 31 декабря. Возвращайся в декабре!":["The calendar runs from December 1 to 31. Come back in December!","Календар працює з 1 по 31 грудня. Повертайся в грудні!","El calendario funciona del 1 al 31 de diciembre. ¡Vuelve en diciembre!","O calendário vai de 1 a 31 de dezembro. Volte em dezembro!","Kalender berjalan 1–31 Desember. Kembali lagi di bulan Desember!"],
"Сегодня награды за бои уменьшены. Полные вернутся завтра!":["Duel rewards are reduced for today. Full rewards return tomorrow!","Сьогодні нагороди за бої зменшено. Повні повернуться завтра!","Hoy los premios de los duelos son menores. ¡Mañana vuelven los completos!","Hoje as recompensas dos duelos estão reduzidas. Amanhã voltam as completas!","Hadiah duel hari ini dikurangi. Hadiah penuh kembali besok!"],
"Боёв с полной наградой сегодня: {0} из {1}":["Full-reward duels left today: {0} of {1}","Боїв з повною нагородою сьогодні: {0} з {1}","Duelos con premio completo hoy: {0} de {1}","Duelos com recompensa completa hoje: {0} de {1}","Duel dengan hadiah penuh hari ini: {0} dari {1}"],
"Награда за вход":["Daily login reward","Нагорода за вхід","Premio por entrar","Prêmio por entrar","Hadiah login"],
"Награда за вход · день {0}":["Login reward · day {0}","Нагорода за вхід · день {0}","Premio por entrar · día {0}","Prêmio por entrar · dia {0}","Hadiah login · hari {0}"],
"Заходи каждый день подряд — награды растут. Пропустишь день — начнёшь сначала.":["Log in every day in a row — rewards grow. Miss a day and you start over.","Заходь щодня поспіль — нагороди ростуть. Пропустиш день — почнеш спочатку.","Entra cada día seguido: los premios crecen. Si te saltas un día, empiezas de nuevo.","Entre todos os dias seguidos: os prêmios aumentam. Se pular um dia, recomeça.","Masuk setiap hari berturut-turut — hadiah makin besar. Lewat sehari, mulai dari awal."],
"День {0}":["Day {0}","День {0}","Día {0}","Dia {0}","Hari {0}"],
"Забрать награду дня {0}":["Claim day {0} reward","Забрати нагороду дня {0}","Recoger premio del día {0}","Pegar prêmio do dia {0}","Ambil hadiah hari {0}"],
"Получено! Завтра — день {0}":["Claimed! Tomorrow is day {0}","Отримано! Завтра — день {0}","¡Recogido! Mañana: día {0}","Recebido! Amanhã: dia {0}","Sudah diambil! Besok hari {0}"],
"Серебряный сундук":["Silver chest","Срібна скриня","Cofre de plata","Baú de prata","Peti perak"],
"Золотой сундук":["Gold chest","Золота скриня","Cofre de oro","Baú de ouro","Peti emas"],
"Волшебный сундук":["Magic chest","Чарівна скриня","Cofre mágico","Baú mágico","Peti ajaib"],
"Ледяной сундук":["Ice chest","Крижана скриня","Cofre de hielo","Baú de gelo","Peti es"],
"{0}–{1} монет · игрушка · +{2} Сияния":["{0}–{1} coins · ornament · +{2} Glow","{0}–{1} монет · іграшка · +{2} Сяйва","{0}–{1} monedas · adorno · +{2} de Brillo","{0}–{1} moedas · enfeite · +{2} de Brilho","{0}–{1} koin · hiasan · +{2} Kilau"],
"{0}–{1} монет · 2 игрушки, одна редкая · +{2} Сияния":["{0}–{1} coins · 2 ornaments, one rare · +{2} Glow","{0}–{1} монет · 2 іграшки, одна рідкісна · +{2} Сяйва","{0}–{1} monedas · 2 adornos, uno raro · +{2} de Brillo","{0}–{1} moedas · 2 enfeites, um raro · +{2} de Brilho","{0}–{1} koin · 2 hiasan, satu langka · +{2} Kilau"],
"{0}–{1} монет · 3 игрушки, одна волшебная · +{2} Сияния · шанс верхушки":["{0}–{1} coins · 3 ornaments, one magic · +{2} Glow · topper chance","{0}–{1} монет · 3 іграшки, одна чарівна · +{2} Сяйва · шанс верхівки","{0}–{1} monedas · 3 adornos, uno mágico · +{2} de Brillo · opción de punta","{0}–{1} moedas · 3 enfeites, um mágico · +{2} de Brilho · chance de ponteira","{0}–{1} koin · 3 hiasan, satu ajaib · +{2} Kilau · peluang puncak"],
"{0}–{1} монет · 4 игрушки, две волшебные · +{2} Сияния · верхушка":["{0}–{1} coins · 4 ornaments, two magic · +{2} Glow · a topper","{0}–{1} монет · 4 іграшки, дві чарівні · +{2} Сяйва · верхівка","{0}–{1} monedas · 4 adornos, dos mágicos · +{2} de Brillo · una punta","{0}–{1} moedas · 4 enfeites, dois mágicos · +{2} de Brilho · uma ponteira","{0}–{1} koin · 4 hiasan, dua ajaib · +{2} Kilau · puncak"],
"Сундук открывается сразу после покупки. Чем дороже сундук, тем чаще в нём игрушки, которых у тебя ещё нет.":["A chest opens right after you buy it. The pricier the chest, the more often it holds ornaments you don't have yet.","Скриня відкривається одразу після покупки. Що дорожча скриня, то частіше в ній іграшки, яких у тебе ще немає.","El cofre se abre nada más comprarlo. Cuanto más caro, más a menudo trae adornos que aún no tienes.","O baú abre logo depois da compra. Quanto mais caro, mais vezes traz enfeites que você ainda não tem.","Peti langsung terbuka setelah dibeli. Makin mahal petinya, makin sering berisi hiasan yang belum kamu punya."],
"Забрать!":["Collect!","Забрати!","¡Recoger!","Pegar!","Ambil!"],
"Сияние":["Glow","Сяйво","Brillo","Brilho","Kilau"],
"Новая!":["New!","Нова!","¡Nuevo!","Novo!","Baru!"],
"верхушка":["topper","верхівка","punta","ponteira","puncak"],
"Коллекция «{0}» собрана: +20 кристаллов, +80 Сияния":["Collection “{0}” complete: +20 crystals, +80 Glow","Колекцію «{0}» зібрано: +20 кристалів, +80 Сяйва","Colección «{0}» completa: +20 cristales, +80 de Brillo","Coleção “{0}” completa: +20 cristais, +80 de Brilho","Koleksi “{0}” lengkap: +20 kristal, +80 Kilau"],

/* --- заголовки окон --- */
"Адвент-календарь":["Advent calendar","Адвент-календар","Calendario de Adviento","Calendário do Advento","Kalender Advent"],
"Мои игрушки":["My ornaments","Мої іграшки","Mis adornos","Meus enfeites","Hiasanku"],
"Дуэль 1 на 1":["1v1 duel","Дуель 1 на 1","Duelo 1 contra 1","Duelo 1 contra 1","Duel 1 lawan 1"],

/* --- раздел «Ёлка» --- */
"Нажми на игрушку — она появится на ёлке. Потом перетаскивай её пальцем куда хочешь, а чтобы убрать — утащи подальше от ёлки. Можно повесить ещё: <b>{0}</b>. Каждый новый вид игрушки даёт Сияние, когда впервые вешаешь его на ёлку: обычная +15, редкая +40, волшебная +80.":["Tap an ornament and it appears on the tree. Then drag it with your finger anywhere; to remove it, drag it far from the tree. You can hang <b>{0}</b> more. Each new kind of ornament gives Glow the first time you hang it: common +15, rare +40, magic +80.","Натисни на іграшку — вона з'явиться на ялинці. Потім перетягуй її пальцем куди хочеш, а щоб прибрати — відтягни подалі від ялинки. Можна повісити ще: <b>{0}</b>. Кожен новий вид іграшки дає Сяйво, коли вперше вішаєш його на ялинку: звичайна +15, рідкісна +40, чарівна +80.","Toca un adorno y aparecerá en el árbol. Luego arrástralo con el dedo donde quieras; para quitarlo, llévalo lejos del árbol. Puedes colgar <b>{0}</b> más. Cada tipo nuevo de adorno da Brillo la primera vez que lo cuelgas: común +15, raro +40, mágico +80.","Toque num enfeite e ele aparece na árvore. Depois arraste com o dedo para onde quiser; para tirar, arraste para longe da árvore. Ainda dá para pendurar: <b>{0}</b>. Cada tipo novo de enfeite dá Brilho na primeira vez que você o pendura: comum +15, raro +40, mágico +80.","Ketuk hiasan dan ia muncul di pohon. Lalu geser dengan jari ke mana saja; untuk melepas, geser jauh dari pohon. Masih bisa digantung: <b>{0}</b>. Setiap jenis hiasan baru memberi Kilau saat pertama kali digantung: biasa +15, langka +40, ajaib +80."],
"Коробка пуста. Игрушки дают дуэли, сундук, магазин и друзья.":["The box is empty. Get ornaments from duels, the chest, the shop and friends.","Коробка порожня. Іграшки дають дуелі, скриня, крамниця і друзі.","La caja está vacía. Consigue adornos en duelos, el cofre, la tienda y con amigos.","A caixa está vazia. Ganhe enfeites em duelos, no baú, na loja e com amigos.","Kotak kosong. Hiasan didapat dari duel, peti, toko, dan teman."],

/* --- магазин --- */
"Игрушки":["Ornaments","Іграшки","Adornos","Enfeites","Hiasan"],
"Случайная игрушка из выбранной коллекции. Хрустальные, Фигурки Рождества и Лесные зверята в магазине не продаются — их можно найти только в сундуках и подарках.":["A random ornament from the chosen collection. Crystal, Christmas figures and Forest friends aren't sold here — find them only in chests and gifts.","Випадкова іграшка з обраної колекції. Кришталеві, Різдвяні фігурки та Лісові звірята в крамниці не продаються — їх можна знайти лише в скринях і подарунках.","Un adorno al azar de la colección elegida. Cristal, Figuras navideñas y Animalitos del bosque no se venden aquí: solo en cofres y regalos.","Um enfeite aleatório da coleção escolhida. Cristal, Figuras de Natal e Bichinhos da floresta não são vendidos aqui: só em baús e presentes.","Hiasan acak dari koleksi pilihan. Kristal, Figur Natal, dan Hewan hutan tidak dijual di sini — hanya ada di peti dan hadiah."],
"Верхушки":["Toppers","Верхівки","Puntas","Ponteiras","Puncak"],
"Гирлянды":["Lights","Гірлянди","Luces","Luzes","Lampu"],
"этап 3":["stage 3","етап 3","etapa 3","etapa 3","tahap 3"],
"+{0} Сияния":["+{0} Glow","+{0} Сяйва","+{0} de Brillo","+{0} de Brilho","+{0} Kilau"],
"Ставится на макушку и остаётся, когда ёлка растёт. Первая верхушка даёт +25 Сияния.":["Goes on the very top and stays as the tree grows. Your first topper gives +25 Glow.","Ставиться на маківку і залишається, коли ялинка росте. Перша верхівка дає +25 Сяйва.","Va en la punta y se queda cuando el árbol crece. La primera punta da +25 de Brillo.","Vai no topo e fica quando a árvore cresce. A primeira ponteira dá +25 de Brilho.","Dipasang di puncak dan tetap ada saat pohon tumbuh. Puncak pertama memberi +25 Kilau."],
"Снять":["Remove","Зняти","Quitar","Tirar","Lepas"],
"Поставить":["Put on","Поставити","Poner","Colocar","Pasang"],
"Надеть":["Put on","Надіти","Poner","Colocar","Pasang"],
"Гирлянды откроются на этапе 3":["Lights unlock at stage 3","Гірлянди відкриються на етапі 3","Las luces se desbloquean en la etapa 3","As luzes liberam na etapa 3","Lampu terbuka di tahap 3"],
"Когда ёлка вырастет до «Пушистой», на неё можно будет вешать гирлянды. Сейчас ёлка ещё маленькая: ей нужно {0} Сияния.":["When the tree grows to “Fluffy”, you can hang lights on it. It's still small: it needs {0} Glow.","Коли ялинка виросте до «Пухнастої», на неї можна буде вішати гірлянди. Зараз ялинка ще маленька: їй потрібно {0} Сяйва.","Cuando el árbol llegue a «Frondoso», podrás colgarle luces. Aún es pequeño: necesita {0} de Brillo.","Quando a árvore chegar a “Frondosa”, dá para pendurar luzes. Ela ainda é pequena: precisa de {0} de Brilho.","Saat pohon tumbuh jadi “Rimbun”, kamu bisa memasang lampu. Pohon masih kecil: butuh {0} Kilau."],
"Для ёлки «{0}». На каждый этап своя гирлянда, первая даёт +20 Сияния. Режимы подсветки открываются один раз и работают на всех ёлках.":["For the “{0}” tree. Each stage has its own lights; the first gives +20 Glow. Light modes unlock once and work on all trees.","Для ялинки «{0}». На кожен етап своя гірлянда, перша дає +20 Сяйва. Режими підсвічування відкриваються один раз і працюють на всіх ялинках.","Para el árbol «{0}». Cada etapa tiene sus luces; las primeras dan +20 de Brillo. Los modos de luz se desbloquean una vez y sirven en todos los árboles.","Para a árvore “{0}”. Cada etapa tem suas luzes; as primeiras dão +20 de Brilho. Os modos de luz liberam uma vez e valem para todas as árvores.","Untuk pohon “{0}”. Tiap tahap punya lampunya sendiri; yang pertama memberi +20 Kilau. Mode cahaya dibuka sekali dan berlaku di semua pohon."],
"Открыть «{0}» · {1}":["Unlock “{0}” · {1}","Відкрити «{0}» · {1}","Desbloquear «{0}» · {1}","Liberar “{0}” · {1}","Buka “{0}” · {1}"],
"режимов: {0}":["modes: {0}","режимів: {0}","modos: {0}","modos: {0}","mode: {0}"],
"без режимов":["no modes","без режимів","sin modos","sem modos","tanpa mode"],

/* --- дуэль и задания --- */
"Маша|Дима|Аня|Костя|Лиза":["Emma|Jack|Lily|Max|Sophie","Марічка|Тарас|Оля|Остап|Соломія","Lucía|Mateo|Sofía|Diego|Valeria","Ana|Pedro|Júlia|Lucas|Bia","Putri|Budi|Sari|Rizki|Dewi"],
"Ты":["You","Ти","Tú","Você","Kamu"],
"В бой!":["To battle!","До бою!","¡A la batalla!","À batalha!","Bertarung!"],
"Задания дня":["Daily tasks","Завдання дня","Tareas del día","Tarefas do dia","Tugas harian"],
"{0} из {1} · награда: {2}":["{0} of {1} · reward: {2}","{0} з {1} · нагорода: {2}","{0} de {1} · premio: {2}","{0} de {1} · prêmio: {2}","{0} dari {1} · hadiah: {2}"],
"Забрать":["Claim","Забрати","Recoger","Pegar","Ambil"],
"Сыграй 3 дуэли":["Play 3 duels","Зіграй 3 дуелі","Juega 3 duelos","Jogue 3 duelos","Main 3 duel"],
"Победи 2 раза":["Win 2 times","Переможи 2 рази","Gana 2 veces","Vença 2 vezes","Menang 2 kali"],
"Сбей 10 игрушек соперника":["Knock down 10 rival ornaments","Збий 10 іграшок суперника","Derriba 10 adornos del rival","Derrube 10 enfeites do rival","Jatuhkan 10 hiasan lawan"],
"{0} монет":["{0} coins","{0} монет","{0} monedas","{0} moedas","{0} koin"],
"{0} Сияния":["{0} Glow","{0} Сяйва","{0} de Brillo","{0} de Brilho","{0} Kilau"],
"Задание выполнено: {0}":["Task done: {0}","Завдання виконано: {0}","Tarea cumplida: {0}","Tarefa concluída: {0}","Tugas selesai: {0}"],

/* --- бой --- */
"Твой ход":["Your turn","Твій хід","Tu turno","Sua vez","Giliranmu"],
"Твой ход · {0}":["Your turn · {0}","Твій хід · {0}","Tu turno · {0}","Sua vez · {0}","Giliranmu · {0}"],
"Ход соперника":["Rival's turn","Хід суперника","Turno del rival","Vez do rival","Giliran lawan"],
"Бой окончен":["Battle over","Бій закінчено","Combate terminado","Batalha encerrada","Pertarungan selesai"],
"Потяни пальцем назад и отпусти — как из рогатки":["Pull back and release — like a slingshot","Потягни пальцем назад і відпусти — як з рогатки","Tira hacia atrás y suelta, como un tirachinas","Puxe para trás e solte, como um estilingue","Tarik ke belakang lalu lepas — seperti ketapel"],
"Выйти из боя":["Leave the battle","Вийти з бою","Salir del combate","Sair da batalha","Keluar dari pertarungan"],
"Ветер {0} {1}":["Wind {0} {1}","Вітер {0} {1}","Viento {0} {1}","Vento {0} {1}","Angin {0} {1}"],
"Безветрие":["No wind","Безвітря","Sin viento","Sem vento","Tanpa angin"],
" · раунд {0}/{1}":[" · round {0}/{1}"," · раунд {0}/{1}"," · ronda {0}/{1}"," · rodada {0}/{1}"," · ronde {0}/{1}"],
"Все игрушки сбиты! У соперника последний бросок…":["All ornaments down! Your rival gets one last throw…","Усі іграшки збито! У суперника останній кидок…","¡Todos los adornos derribados! El rival tiene un último tiro…","Todos os enfeites derrubados! O rival tem um último arremesso…","Semua hiasan jatuh! Lawan punya satu lemparan terakhir…"],
"Время вышло — ход переходит":["Time's up — the turn passes","Час вийшов — хід переходить","Se acabó el tiempo: pasa el turno","Tempo esgotado: a vez passa","Waktu habis — giliran berganti"],
"Выпала игрушка: <b>{0}</b>!":["You got an ornament: <b>{0}</b>!","Випала іграшка: <b>{0}</b>!","¡Te tocó un adorno: <b>{0}</b>!","Você ganhou um enfeite: <b>{0}</b>!","Dapat hiasan: <b>{0}</b>!"],
"Победа!":["Victory!","Перемога!","¡Victoria!","Vitória!","Menang!"],
"Ничья":["Draw","Нічия","Empate","Empate","Seri"],
"Поражение":["Defeat","Поразка","Derrota","Derrota","Kalah"],
"Сбито игрушек: {0} из 5":["Ornaments knocked down: {0} of 5","Збито іграшок: {0} з 5","Adornos derribados: {0} de 5","Enfeites derrubados: {0} de 5","Hiasan dijatuhkan: {0} dari 5"],
"+{0} монет · +{1} Сияния":["+{0} coins · +{1} Glow","+{0} монет · +{1} Сяйва","+{0} monedas · +{1} de Brillo","+{0} moedas · +{1} de Brilho","+{0} koin · +{1} Kilau"],
"Ещё бой":["Another battle","Ще бій","Otro combate","Outra batalha","Tarung lagi"],
"На площадь":["To the square","На площу","A la plaza","Para a praça","Ke alun-alun"],
"Бой прерван":["Battle cancelled","Бій перервано","Combate interrumpido","Batalha interrompida","Pertarungan dibatalkan"],

/* --- турнир --- */
"Турниры появятся позже: например, недельный рейтинг по победам с призами для лучших.":["Tournaments are coming later: for example, a weekly leaderboard by wins with prizes for the best.","Турніри з'являться пізніше: наприклад, тижневий рейтинг за перемогами з призами для найкращих.","Los torneos llegarán más tarde: por ejemplo, una clasificación semanal por victorias con premios para los mejores.","Os torneios virão depois: por exemplo, um ranking semanal de vitórias com prêmios para os melhores.","Turnamen menyusul nanti: misalnya peringkat mingguan berdasarkan kemenangan dengan hadiah untuk yang terbaik."],
"Скоро":["Coming soon","Незабаром","Próximamente","Em breve","Segera"],
"Сначала доделаем дуэль 1 на 1.":["First we'll finish the 1v1 duel.","Спершу доробимо дуель 1 на 1.","Primero terminaremos el duelo 1 contra 1.","Primeiro vamos terminar o duelo 1 contra 1.","Kami selesaikan duel 1 lawan 1 dulu."],

/* --- адвент-календарь --- */
"Сейчас не декабрь, поэтому календарь в тест-режиме: «сегодня» — {0} декабря.":["It's not December, so the calendar is in test mode: “today” is December {0}.","Зараз не грудень, тому календар у тест-режимі: «сьогодні» — {0} грудня.","No es diciembre, así que el calendario está en modo de prueba: «hoy» es el {0} de diciembre.","Não é dezembro, então o calendário está em modo de teste: “hoje” é {0} de dezembro.","Sekarang bukan Desember, jadi kalender dalam mode uji: “hari ini” adalah {0} Desember."],
"Тест: следующий день":["Test: next day","Тест: наступний день","Prueba: día siguiente","Teste: próximo dia","Uji: hari berikutnya"],
"Окошко {0}":["Door {0}","Віконце {0}","Ventanita {0}","Janelinha {0}","Jendela {0}"],
"большой подарок":["big gift","великий подарунок","gran regalo","grande presente","hadiah besar"],
"сегодня":["today","сьогодні","hoy","hoje","hari ini"],
"3 крист.":["3 cr.","3 крист.","3 crist.","3 crist.","3 kris."],
"Нужно 3 кристалла":["You need 3 crystals","Потрібно 3 кристали","Necesitas 3 cristales","Precisa de 3 cristais","Butuh 3 kristal"],

/* --- награды --- */
"31 окошко с подарками до Нового года":["31 doors with gifts until New Year","31 віконце з подарунками до Нового року","31 ventanitas con regalos hasta Año Nuevo","31 janelinhas com presentes até o Ano Novo","31 jendela berisi hadiah sampai Tahun Baru"],
" · сегодня есть подарок!":[" · there's a gift today!"," · сьогодні є подарунок!"," · ¡hoy hay regalo!"," · hoje tem presente!"," · ada hadiah hari ini!"],
"Открыть":["Open","Відкрити","Abrir","Abrir","Buka"],
"Готов, можно открыть":["Ready to open","Готова, можна відкрити","Listo para abrir","Pronto para abrir","Siap dibuka"],
"Бесплатный, раз в 2 часа · откроется через {0}":["Free every 2 hours · opens in {0}","Безкоштовна, раз на 2 години · відкриється через {0}","Gratis cada 2 horas · se abre en {0}","Grátis a cada 2 horas · abre em {0}","Gratis tiap 2 jam · terbuka dalam {0}"],
"Ускорить · {0} крист.":["Speed up · {0} cr.","Прискорити · {0} крист.","Acelerar · {0} crist.","Acelerar · {0} crist.","Percepat · {0} kris."],
"Подарки под ёлкой":["Gifts under the tree","Подарунки під ялинкою","Regalos bajo el árbol","Presentes sob a árvore","Hadiah di bawah pohon"],
"Появляются сами раз в 2 часа, до 3 штук — заходи забирать. Красный и фиолетовый — монеты и Сияние, иногда игрушка. Золотой алмазный — редкий: кристаллы и шанс редкой игрушки.":["A new one appears every 2 hours, up to 3 — come back to collect them. Red and purple give coins and Glow, sometimes an ornament. The golden diamond one is rare: crystals and a chance of a rare ornament.","З'являються самі раз на 2 години, до 3 штук — заходь забирати. Червоний і фіолетовий — монети та Сяйво, іноді іграшка. Золотий діамантовий — рідкісний: кристали та шанс рідкісної іграшки.","Aparece uno nuevo cada 2 horas, hasta 3: vuelve a recogerlos. El rojo y el morado dan monedas y Brillo, a veces un adorno. El dorado de diamante es raro: cristales y opción de un adorno raro.","Aparece um novo a cada 2 horas, até 3: volte para pegar. O vermelho e o roxo dão moedas e Brilho, às vezes um enfeite. O dourado de diamante é raro: cristais e chance de enfeite raro.","Muncul sendiri tiap 2 jam, maksimal 3 — kembali untuk mengambilnya. Merah dan ungu memberi koin dan Kilau, kadang hiasan. Yang emas berlian langka: kristal dan peluang hiasan langka."],
"Утреннее сияние ×2":["Morning glow ×2","Ранкове сяйво ×2","Brillo matutino ×2","Brilho matinal ×2","Kilau pagi ×2"],
"Ещё {0} из 3 побед сегодня дают двойное Сияние":["{0} more of today's 3 wins give double Glow","Ще {0} з 3 перемог сьогодні дають подвійне Сяйво","{0} de las 3 victorias de hoy aún dan Brillo doble","Ainda {0} das 3 vitórias de hoje dão Brilho em dobro","{0} dari 3 kemenangan hari ini masih memberi Kilau ganda"],
"На сегодня бонус использован, завтра снова":["Bonus used up for today, back tomorrow","На сьогодні бонус використано, завтра знову","Bonus de hoy usado, vuelve mañana","Bônus de hoje usado, volta amanhã","Bonus hari ini sudah dipakai, besok lagi"],
"Нужно {0} кристаллов":["You need {0} crystals","Потрібно {0} кристалів","Necesitas {0} cristales","Precisa de {0} cristais","Butuh {0} kristal"],
"Сундук готов — открывай!":["The chest is ready — open it!","Скриня готова — відкривай!","¡El cofre está listo, ábrelo!","O baú está pronto, abra!","Peti siap — buka!"],

/* --- коллекции --- */
"Собери все 5 игрушек коллекции: +20 кристаллов и +80 Сияния.":["Collect all 5 ornaments of a collection: +20 crystals and +80 Glow.","Збери всі 5 іграшок колекції: +20 кристалів і +80 Сяйва.","Reúne los 5 adornos de una colección: +20 cristales y +80 de Brillo.","Junte os 5 enfeites de uma coleção: +20 cristais e +80 de Brilho.","Kumpulkan 5 hiasan satu koleksi: +20 kristal dan +80 Kilau."],
"собрана ✓":["complete ✓","зібрано ✓","completa ✓","completa ✓","lengkap ✓"],
"{0} из 5":["{0} of 5","{0} з 5","{0} de 5","{0} de 5","{0} dari 5"],

/* --- друзья --- */
"Подарок другу":["Gift for a friend","Подарунок другу","Regalo para un amigo","Presente para um amigo","Hadiah untuk teman"],
"Раз в день можно повесить игрушку на ёлку друга.":["Once a day you can hang an ornament on a friend's tree.","Раз на день можна повісити іграшку на ялинку друга.","Una vez al día puedes colgar un adorno en el árbol de un amigo.","Uma vez por dia você pode pendurar um enfeite na árvore de um amigo.","Sekali sehari kamu bisa menggantung hiasan di pohon teman."],
"Завтра":["Tomorrow","Завтра","Mañana","Amanhã","Besok"],
"Подарить":["Give","Подарувати","Regalar","Dar","Berikan"],
"Тест: подарок от друга":["Test: gift from a friend","Тест: подарунок від друга","Prueba: regalo de un amigo","Teste: presente de um amigo","Uji: hadiah dari teman"],
"Так выглядит, когда подарок получаешь ты.":["This is what it looks like when you get a gift.","Так виглядає, коли подарунок отримуєш ти.","Así se ve cuando recibes un regalo.","É assim quando você recebe um presente.","Begini tampilannya saat kamu menerima hadiah."],
"Получить":["Get","Отримати","Recibir","Receber","Terima"],
"За приглашения":["For invites","За запрошення","Por invitaciones","Por convites","Untuk undangan"],
"приглашено: {0}":["invited: {0}","запрошено: {0}","invitados: {0}","convidados: {0}","diundang: {0}"],
"друг":["friend","друг","amigo","amigo","teman"],
"друга":["friends","друзі","amigos","amigos","teman"],
"друзей":["friends","друзів","amigos","amigos","teman"],
"Друг засчитается только после своей первой дуэли.":["A friend counts only after their first duel.","Друг зарахується лише після своєї першої дуелі.","Un amigo cuenta solo tras su primer duelo.","O amigo só conta depois do primeiro duelo dele.","Teman dihitung setelah duel pertamanya."],
"Тест: +1 приглашённый друг":["Test: +1 invited friend","Тест: +1 запрошений друг","Prueba: +1 amigo invitado","Teste: +1 amigo convidado","Uji: +1 teman diundang"],
"Точно? Нажми ещё раз":["Sure? Tap again","Точно? Натисни ще раз","¿Seguro? Toca otra vez","Tem certeza? Toque de novo","Yakin? Ketuk lagi"],
"Сбросить весь прогресс (тест)":["Reset all progress (test)","Скинути весь прогрес (тест)","Borrar todo el progreso (prueba)","Apagar todo o progresso (teste)","Atur ulang semua progres (uji)"],
"Игрушка улетела другу. +10 монет за доброту":["The ornament flew to your friend. +10 coins for kindness","Іграшка полетіла другу. +10 монет за доброту","El adorno voló a tu amigo. +10 monedas por tu bondad","O enfeite voou para o amigo. +10 moedas pela gentileza","Hiasan terbang ke temanmu. +10 koin untuk kebaikanmu"],
"Друг повесил тебе «{0}» — она в коробке":["A friend hung “{0}” for you — it's in your box","Друг повісив тобі «{0}» — вона в коробці","Un amigo te colgó «{0}»: está en tu caja","Um amigo te deu “{0}”, está na caixa","Teman memberimu “{0}” — ada di kotak"],
"Друг приглашён! Забери награду":["Friend invited! Claim your reward","Друга запрошено! Забери нагороду","¡Amigo invitado! Recoge tu premio","Amigo convidado! Pegue seu prêmio","Teman diundang! Ambil hadiahmu"],
"Друзей приглашено: {0}":["Friends invited: {0}","Друзів запрошено: {0}","Amigos invitados: {0}","Amigos convidados: {0}","Teman diundang: {0}"],
"Позови друзей в игру — за них крутые награды: кристаллы, подарки и сундуки!":["Invite friends to the game for awesome rewards: crystals, gifts and chests!","Поклич друзів у гру — за них круті нагороди: кристали, подарунки та скрині!","Invita a tus amigos al juego y gana premios geniales: ¡cristales, regalos y cofres!","Convide amigos para o jogo e ganhe prêmios incríveis: cristais, presentes e baús!","Ajak teman ke game dan dapatkan hadiah keren: kristal, hadiah, dan peti!"],
"Пригласить друга":["Invite a friend","Запросити друга","Invitar a un amigo","Convidar um amigo","Undang teman"],
"Наряжай со мной новогоднюю ёлку в «Снежном шаре»! 🎄":["Decorate a Christmas tree with me in Snow Globe! 🎄","Прикрашай зі мною новорічну ялинку в «Сніжній кулі»! 🎄","¡Decora conmigo un árbol de Navidad en Bola de Nieve! 🎄","Decore comigo uma árvore de Natal no Globo de Neve! 🎄","Hias pohon Natal bersamaku di Bola Salju! 🎄"],
"Ссылка скопирована — отправь её другу":["Link copied — send it to a friend","Посилання скопійовано — надішли його другу","Enlace copiado: envíaselo a un amigo","Link copiado — envie para um amigo","Tautan disalin — kirim ke teman"],
"Сбей снежками все игрушки с ёлки соперника. «В бой!» — против бота, а друга позови ниже: бой будет вживую, броски по очереди.":["Knock all the ornaments off your rival's tree with snowballs. \"To battle!\" is against a bot — invite a friend below for a live duel, taking turns.","Збий сніжками всі іграшки з ялинки суперника. «До бою!» — проти бота, а друга поклич нижче: бій буде наживо, кидки по черзі.","Derriba con bolas de nieve todos los adornos del árbol rival. «¡A la batalla!» es contra un bot; invita a un amigo abajo para un duelo en vivo, por turnos.","Derrube com bolas de neve todos os enfeites da árvore rival. \"À batalha!\" é contra um bot — convide um amigo abaixo para um duelo ao vivo, em turnos.","Jatuhkan semua hiasan di pohon lawan dengan bola salju. \"Bertarung!\" melawan bot — ajak teman di bawah untuk duel langsung, bergiliran."],
"Дуэль с другом":["Duel with a friend","Дуель з другом","Duelo con un amigo","Duelo com um amigo","Duel dengan teman"],
"Ждём друга…":["Waiting for your friend…","Чекаємо друга…","Esperando a tu amigo…","Esperando seu amigo…","Menunggu temanmu…"],
"Как только друг откроет ссылку, начнётся бой. Не закрывай это окно.":["The duel starts as soon as your friend opens the link. Don't close this window.","Щойно друг відкриє посилання, почнеться бій. Не закривай це вікно.","El duelo empieza en cuanto tu amigo abra el enlace. No cierres esta ventana.","O duelo começa assim que seu amigo abrir o link. Não feche esta janela.","Duel dimulai begitu temanmu membuka tautan. Jangan tutup jendela ini."],
"Сервер не отвечает, попробуй позже":["The server isn't responding, try again later","Сервер не відповідає, спробуй пізніше","El servidor no responde, inténtalo más tarde","O servidor não responde, tente mais tarde","Server tidak merespons, coba lagi nanti"],
"Это твой вызов — отправь ссылку другу":["This is your challenge — send the link to a friend","Це твій виклик — надішли посилання другу","Este es tu reto: envía el enlace a un amigo","Este é o seu desafio — envie o link para um amigo","Ini tantanganmu — kirim tautannya ke teman"],
"Этот вызов уже закончился. Позови друга сам в окне «Дуэль»":["This challenge has already ended. Challenge your friend yourself in the Duel window","Цей виклик уже закінчився. Поклич друга сам у вікні «Дуель»","Este reto ya terminó. Reta tú a tu amigo en la ventana «Duelo»","Este desafio já terminou. Desafie seu amigo na janela \"Duelo\"","Tantangan ini sudah berakhir. Tantang temanmu sendiri di jendela \"Duel\""],
"У соперника вышло время":["Your rival ran out of time","У суперника скінчився час","Al rival se le acabó el tiempo","O rival ficou sem tempo","Waktu lawan habis"],
"Соперник вышел из боя":["Your rival left the duel","Суперник вийшов з бою","Tu rival salió del duelo","Seu rival saiu do duelo","Lawan keluar dari duel"],
"Все твои игрушки сбиты! Последний бросок за тобой…":["All your ornaments are down! The last throw is yours…","Усі твої іграшки збито! Останній кидок за тобою…","¡Todos tus adornos han caído! El último lanzamiento es tuyo…","Todos os seus enfeites caíram! O último arremesso é seu…","Semua hiasanmu jatuh! Lemparan terakhir milikmu…"],
"Бой не состоялся":["The duel didn't happen","Бій не відбувся","El duelo no se celebró","O duelo não aconteceu","Duel tidak terjadi"],
"Друг вышел до первого броска.":["Your friend left before the first throw.","Друг вийшов до першого кидка.","Tu amigo salió antes del primer lanzamiento.","Seu amigo saiu antes do primeiro arremesso.","Temanmu keluar sebelum lemparan pertama."],
"Друг":["Friend","Друг","Amigo","Amigo","Teman"],
"Твои друзья в игре":["Your friends in the game","Твої друзі в грі","Tus amigos en el juego","Seus amigos no jogo","Temanmu di game"],
"ждём первую дуэль":["waiting for 1st duel","чекаємо першу дуель","falta su 1.er duelo","falta o 1º duelo","menunggu duel pertama"],
"Отправить другу":["Send to a friend","Надіслати другу","Enviar a un amigo","Enviar para um amigo","Kirim ke teman"],
"Скопировать ссылку":["Copy link","Скопіювати посилання","Copiar enlace","Copiar link","Salin tautan"],
"Позвать друга в бой":["Challenge a friend","Поклич друга в бій","Reta a un amigo","Desafie um amigo","Tantang teman"],
"Вызываю тебя на снежную дуэль в «Снежном шаре»! ❄️ Сможешь сбить мои игрушки?":["I challenge you to a snowball duel in Snow Globe! ❄️ Can you knock down my ornaments?","Викликаю тебе на сніжну дуель у «Сніжній кулі»! ❄️ Зможеш збити мої іграшки?","¡Te reto a un duelo de nieve en Bola de nieve! ❄️ ¿Podrás tirar mis adornos?","Te desafio para um duelo de neve no Globo de neve! ❄️ Consegue derrubar meus enfeites?","Aku menantangmu duel bola salju di Bola Salju! ❄️ Bisakah kamu menjatuhkan hiasanku?"],
"Друг вызывает тебя на снежную дуэль!":["A friend challenges you to a snowball duel!","Друг викликає тебе на сніжну дуель!","¡Un amigo te reta a un duelo de nieve!","Um amigo te desafiou para um duelo de neve!","Temanmu menantangmu duel bola salju!"],
"{0} кристаллов + {1}":["{0} crystals + {1}","{0} кристалів + {1}","{0} cristales + {1}","{0} cristais + {1}","{0} kristal + {1}"],
"Друг приглашён":["Friend invited","Друга запрошено","Amigo invitado","Amigo convidado","Teman diundang"],
"Прогресс сброшен":["Progress reset","Прогрес скинуто","Progreso borrado","Progresso apagado","Progres diatur ulang"],

/* --- покупки --- */
"Не хватает кристаллов":["Not enough crystals","Не вистачає кристалів","Faltan cristales","Cristais insuficientes","Kristal tidak cukup"],
"Не хватает монет":["Not enough coins","Не вистачає монет","Faltan monedas","Moedas insuficientes","Koin tidak cukup"],
"Не хватает монет — сыграй дуэль":["Not enough coins — play a duel","Не вистачає монет — зіграй дуель","Faltan monedas: juega un duelo","Moedas insuficientes: jogue um duelo","Koin tidak cukup — main duel"],
"{0} на макушке!":["{0} is on top!","{0} на маківці!","¡{0} en la punta!","{0} no topo!","{0} di puncak!"],
" +25 Сияния":[" +25 Glow"," +25 Сяйва"," +25 de Brillo"," +25 de Brilho"," +25 Kilau"],
" +20 Сияния":[" +20 Glow"," +20 Сяйва"," +20 de Brillo"," +20 de Brilho"," +20 Kilau"],
"Верхушка поставлена":["Topper placed","Верхівку поставлено","Punta colocada","Ponteira colocada","Puncak dipasang"],
"Верхушка снята":["Topper removed","Верхівку знято","Punta quitada","Ponteira retirada","Puncak dilepas"],
"Режим «{0}»":["Mode “{0}”","Режим «{0}»","Modo «{0}»","Modo “{0}”","Mode “{0}”"],
"Открыт режим «{0}»!":["Mode “{0}” unlocked!","Відкрито режим «{0}»!","¡Modo «{0}» desbloqueado!","Modo “{0}” liberado!","Mode “{0}” terbuka!"],
"Гирлянда «{0}» на ёлке!":["“{0}” lights are on the tree!","Гірлянда «{0}» на ялинці!","¡Luces «{0}» en el árbol!","Luzes “{0}” na árvore!","Lampu “{0}” terpasang!"],
"Гирлянда надета":["Lights on","Гірлянду надіто","Luces puestas","Luzes colocadas","Lampu dipasang"],
"Гирлянда снята":["Lights removed","Гірлянду знято","Luces quitadas","Luzes retiradas","Lampu dilepas"],
"Куплено: {0}. Повесь её в разделе «Ёлка»":["Bought: {0}. Hang it in the “Tree” section","Куплено: {0}. Повісь її в розділі «Ялинка»","Comprado: {0}. Cuélgalo en la sección «Árbol»","Comprado: {0}. Pendure na seção “Árvore”","Dibeli: {0}. Gantung di bagian “Pohon”"],

/* --- звук --- */
"Звук и музыка включены":["Sound and music on","Звук і музика увімкнені","Sonido y música activados","Som e música ligados","Suara dan musik aktif"],
"Только звуки":["Sounds only","Лише звуки","Solo sonidos","Só sons","Hanya suara"],
"Звук выключен":["Sound off","Звук вимкнено","Sonido desactivado","Som desligado","Suara mati"],
"Музыка выключена, звуки остались":["Music off, sounds stay on","Музику вимкнено, звуки залишилися","Música desactivada, los sonidos siguen","Música desligada, os sons continuam","Musik mati, suara tetap ada"]
};

/* Какой язык включить: 1) выбранный игроком; 2) язык Telegram; 3) язык браузера; иначе английский */
const LANG=(()=>{let s=null;try{s=localStorage.getItem('snowglobe-lang')}catch(e){}
 if(s&&LANGS.some(l=>l[0]===s))return s;
 let c='';try{const u=window.Telegram&&Telegram.WebApp&&Telegram.WebApp.initDataUnsafe&&Telegram.WebApp.initDataUnsafe.user;c=(u&&u.language_code)||''}catch(e){}
 if(!c)c=navigator.language||'';c=c.toLowerCase().slice(0,2);
 if(['ru','be','kk'].includes(c))return 'ru';
 if(c==='ms')return 'id';
 return ['uk','es','pt','id'].includes(c)?c:'en'})();
document.documentElement.lang=LANG;

/* Перевести фразу. Пример: tl('Этап {0} из 5', 3) → «Stage 3 of 5» */
const _miss=new Set();
function tl(k,...a){let s=k;
 if(LANG!=='ru'){const r=I18N[k];if(r)s=r[LANG_IDX[LANG]]||r[0];else if(!_miss.has(k)){_miss.add(k);console.warn('Нет перевода:',k)}}
 if(a.length)s=s.replace(/\{(\d)\}/g,(_,i)=>a[i]);
 return (LANG==='ru'||LANG==='uk')?plurals(s):s}
/* Русский и украинский: правильные окончания после чисел — «1 монета, 3 монеты, 5 монет», «21 кристалл, 3 кристалла» */
const PL={ru:[['монета','монеты','монет'],['кристалл','кристалла','кристаллов']],uk:[['монета','монети','монет'],['кристал','кристали','кристалів']]};
function plurals(s){return s.replace(/(\d+)(\s)(монет[аиы]?|кристалл?(?:ов|а|и|ів)?)(?![А-Яа-яЁёІіЇїЄєҐґ])/g,(m,n,sp,w)=>{
 const v=+n,i=v%10===1&&v%100!==11?0:v%10>=2&&v%10<=4&&(v%100<12||v%100>14)?1:2,f=PL[LANG][w.startsWith('монет')?0:1];return n+sp+f[i]})}
function setLang(c){try{localStorage.setItem('snowglobe-lang',c)}catch(e){}location.reload()}
/* Перевести готовую разметку страницы: тексты и подписи для экранного диктора */
function trDom(root){if(LANG==='ru')return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
 while((n=w.nextNode())){const t=n.nodeValue.trim();if(t&&I18N[t])n.nodeValue=n.nodeValue.replace(t,tl(t))}
 root.querySelectorAll('[aria-label],[title],[alt]').forEach(el=>{for(const a of ['aria-label','title','alt']){const v=el.getAttribute(a);if(v&&I18N[v])el.setAttribute(a,tl(v))}})}
