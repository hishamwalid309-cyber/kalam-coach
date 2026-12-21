/* بيانات القصص — كل قصة متأكدة من مصدر موثوق، ومكتوب في آخرها اللينك */
const BASE_STORIES = [
  {
    id: "george6",
    name: "الملك جورج السادس",
    field: "ملك بريطانيا (1936–1952)",
    story: "كان بيتلعثم من صغره، وكان بيكره الكلام قدام الناس لدرجة إن خطبته في معرض الإمبراطورية سنة 1925 كانت تجربة صعبة عليه وعلى اللي بيسمعوه. في 1926 بدأ ياخد جلسات مع معالج النطق الأسترالي ليونيل لوج، وفضل يتدرب معاه سنين.",
    helped: "تمارين تنفّس مع معالج النطق، ومراجعة الكلام قبل أي إلقاء، وزوجته كانت بتتمرن معاه بصبر. وبعد كده قدر يخطب في الراديو للشعب البريطاني في الحرب.",
    source: "https://en.wikipedia.org/wiki/George_VI",
    sourceName: "Wikipedia — George VI"
  },
  {
    id: "biden",
    name: "جو بايدن",
    field: "رئيس الولايات المتحدة",
    story: "بيتلعثم من طفولته، وبيقول إنه لحد دلوقتي ساعات بيتلعثم لما يكون تعبان جدًا. بيحكي إن التلعثم ملهوش علاقة بذكاء الواحد، وإن جزء كبير منه ثقة.",
    helped: "بيقسم خطبه بعلامات عشان يقطع الجُمل الطويلة، وبيبطّأ، وبيقول لنفسه ما يستعجلش. وبيشبه طريقته باللي اتعمل في فيلم The King's Speech.",
    source: "https://www.cnn.com/2020/02/05/politics/joe-biden-stutter/index.html",
    sourceName: "CNN — Biden opens up about stuttering (2020)"
  },
  {
    id: "samjackson",
    name: "صامويل إل جاكسون",
    field: "ممثل",
    story: "كان عنده تلعثم شديد في طفولته، والكلمة اللي بقت علامة مسجلة عليه في أفلامه كانت في الأصل أداة كسر للتلعثم: كان بيقولها بسرعة فتطلّعه من التوقف.",
    helped: "إنه يبدأ الكلام بكلمة قوية وسريعة تكسر القفل. وبيقول إنه بقى بيتقبل الكلمة دي كجزء منه ومش بيهرب منها.",
    source: "https://www.vanityfair.com/hollywood/2019/06/samuel-l-jackson-shaft-motherfucker-stutter",
    sourceName: "Vanity Fair — Samuel L. Jackson and his stutter (2019)"
  },
  {
    id: "edsheeran",
    name: "إد شيران",
    field: "مغني وكاتب أغاني",
    story: "كان طفل بيتنمّر عليه بسبب تلعثم شديد، وبيقول إنه وقتها ما كانش شايف نفسه هيتكلم عادي. حاجة واحدة ساعدته إنه يعدّي الموضوع: الموسيقى.",
    helped: "الغنا والراب — الكلام على إيقاع ونَفَس ثابت. وبيقول للناس إن أحسن حاجة إنك تكون نفسك، لأن مفيش حد في الدنيا يقدر يكونك أحسن منك.",
    source: "https://www.stutteringhelp.org/content/ed-sheeran",
    sourceName: "Stuttering Foundation — Ed Sheeran"
  },
  {
    id: "emilyblunt",
    name: "إميلي بلانت",
    field: "ممثلة",
    story: "التلعثم ظهر عندها وهي صغيرة وكان قاسي لدرجة إنها بالعافية تقدر تعمل محادثة. كانت بنت ذكية عندها كلام كتير، بس مكنتش قادرة تقوله.",
    helped: "مدرّسة شجعتها وهي عندها 12 سنة إنها تمثل في مسرحية المدرسة. التمثيل — إنها تتكلم بصوت شخصية تانية — هو اللي حرّر كلامها.",
    source: "https://www.stutteringhelp.org/famous-people/emily-blunt",
    sourceName: "Stuttering Foundation — Emily Blunt"
  },
  {
    id: "kendrick",
    name: "كندريك لامار",
    field: "رابر",
    story: "بيقول بنفسه: «وأنا صغير كنت بتلعثم، ويمكن عشان كده حطّيت طاقتي في الموسيقى. دي طريقتي أطلّع أفكاري بدل ما اتجنّن.»",
    helped: "الكتابة والراب. مدرّس الإنجليزي في الصف السابع عرّفه على القوافي والمجاز، ولقى إنه يقدر يحط كل مشاعره على ورقة وتطلع مفهومة.",
    source: "https://www.stutteringhelp.org/content/kendrick-lamar",
    sourceName: "Stuttering Foundation — Kendrick Lamar"
  },
  {
    id: "atkinson",
    name: "روان أتكينسون",
    field: "ممثل كوميدي (مستر بين)",
    story: "بيتلعثم، لكن التلعثم عنده مش معروف للجمهور زي غيره من الممثلين. في مقابلة مع مجلة Time سنة 2007 اتسأل: «هل تغلّبت على التلعثم؟»",
    helped: "جاوبه: «بيجي ويروح. بلاقي إن لما بامثل شخصية غير نفسي، التلعثم يختفي.» وده يمكن كان أحد أسباب اتجاهه للتمثيل.",
    source: "https://www.stutteringhelp.org/content/rowan-atkinson",
    sourceName: "Stuttering Foundation — Rowan Atkinson"
  },
  {
    id: "tigerwoods",
    name: "تايجر وودز",
    field: "لاعب جولف",
    story: "قال في 60 Minutes سنة 2009: «أي سؤال بسيط كان أصعب حاجة ممكن تحصلك لو مش قادر تتكلم. أنا كنت فاهم، الكلام موجود، بس الكلمات كانت بتضيع بين المخ والفم.»",
    helped: "الاجتهاد والمثابرة. بيقول: «فضلت أحاول وأروح المدرسة وأتغلّب على ده، وكنت بشتغل بجد جدًا.»",
    source: "https://www.stutteringhelp.org/content/tiger-woods",
    sourceName: "Stuttering Foundation — Tiger Woods"
  },
  {
    id: "jamesearljones",
    name: "جيمس إيرل جونز",
    field: "ممثل (صوت دارث فيدر)",
    story: "قعد حوالي 8 سنين من طفولته شبه صامت. بيحكي إنه كان بيتكلم مع الحيوانات بحرية، لكن في الأحد وهو بيقرأ الدروس الأولاد اللي وراه كانوا بيقعوا على الأرض من الضحك، فساب محاولة الكلام الصح.",
    helped: "مدرّس في الثانوي شكّ في قصيدة كتبها وقاله: لو انت اللي كتبتها، اقف قدام الفصل والقيها من ذاكرتك. وقف وقالها، ولقى صوته. ومن هنا دخل الشعر وبعده التمثيل.",
    source: "https://www.stutteringhelp.org/famous-people/james-earl-jones",
    sourceName: "Stuttering Foundation — James Earl Jones"
  },
  {
    id: "brucewillis",
    name: "بروس ويليس",
    field: "ممثل",
    story: "بيقول عن نفسه: «كنت بالعافية أتكلم. كان بياخد مني تلات دقايق أخلّص جملة. كان قاسي جدًا لأي حد عايز يعبّر عن نفسه ومش قادر.»",
    helped: "لما كان بيدخل في شخصية تانية على المسرح، التلعثم كان يختفي. وكمان تمارين بناء ثقة مع معالج نطق في المدرسة.",
    source: "https://www.stutteringhelp.org/famous-people/bruce-willis",
    sourceName: "Stuttering Foundation — Bruce Willis"
  },
  {
    id: "billwalton",
    name: "بيل والتون",
    field: "لاعب كرة سلة (NBA)",
    story: "كان ولد خجول جدًا ومكانش يقدر يتكلم من غير تلعثم شديد لحد ما بقى 28 سنة. كان بيهرب للمذاكرة والرياضة لأنهم كانوا الحاجات اللي بيتقنها.",
    helped: "المذيع مارتي غليكمان قعد معاه مرة وقاله إن الكلام مهارة مش موهبة ولا حاجة بتتولد معاك، وزي أي مهارة عايزة تدريب وصبر ونظام. طبق عليه طريقة تدريبه الرياضي، ومن هنا بدأت حياته الجديدة.",
    source: "https://www.stutteringhelp.org/famous-people/bill-walton",
    sourceName: "Stuttering Foundation — Bill Walton"
  },
  {
    id: "annieglenn",
    name: "أني غلين",
    field: "زوجة رائد الفضاء جون غلين",
    story: "كان التلعثم موجود في 85% من كلامها، وكانت قبل ما تنزل السوق تكتب اللي عايزاه في ورقة وتوريها للبياع. الكلام كان صعب عليها، بس علاقاتها كانت قريبة وحقيقية.",
    helped: "وهي عندها 53 سنة دخلت برنامج علاج مكثّف تلات أسابيع في معهد هولينز للأبحاث في فرجينيا، وكلامها اتحسن بشكل كبير. وبعدها بقت تخطب في حملات زوجها الانتخابية وتتكلم عن حقوق الناس اللي عندهم إعاقات.",
    source: "https://en.wikipedia.org/wiki/Annie_Glenn",
    sourceName: "Wikipedia — Annie Glenn"
  },
  {
    id: "meltillis",
    name: "ميل تيليس",
    field: "مغني كنتري",
    story: "التلعثم عنده جه بعد مرضين ورا بعض وهو عنده 3 سنين، ومكنش عارف إنه بيتلعثم غير أول يوم في المدرسة. رجع البيت وقال لأمه إن الأولاد ضحكوا عليه.",
    helped: "أمه قالتله: «لو هيضحكوا عليك، ادّيهم حاجة يضحكوا عليها.» وفي أولى ابتدائي اكتشف إنه بيغني بطلاقة، ومدرّسته خرجته يغني قدام الفصول، والغنا بقى طريقه.",
    source: "https://www.pbs.org/kenburns/country-music/mel-tillis-biography",
    sourceName: "PBS / Ken Burns — Mel Tillis"
  },
  {
    id: "carlysimon",
    name: "كارلي سيمون",
    field: "مغنية",
    story: "بتقول: «وأنا صغيرة كان عندي تلعثم، والمرة الوحيدة اللي كان يختفي فيها كانت لما أغني.»",
    helped: "أمها قالتلها: «متتكلميهاش، غنيها.» وفعلًا الغنا بقى وسيلتها في الكلام، وبعدها خدت جرامي وأوسكار.",
    source: "https://www.brainandlife.org/articles/she-hasn-t-got-time-for-the-pain/",
    sourceName: "Brain & Life — Carly Simon"
  },
  {
    id: "scatman",
    name: "سكاتمان جون",
    field: "موسيقي",
    story: "التلعثم كان معاه من أول ما اتعلم الكلام، وخلّى طفولته صعبة. اتعلم البيانو وهو 12 سنة، وكان بيستخبى ورا البيانو لأنه خايف يتكلم.",
    helped: "السكات (الغنا بالحروف من غير كلمات) — وكان بيقول إن التلعثم والسكات تقريبًا نفس الحاجة. بعد ما نجح، بقى يتكلم عن التلعثم علنًا وأسس مؤسسة تخدم الموضوع.",
    source: "https://en.wikipedia.org/wiki/Scatman_John",
    sourceName: "Wikipedia — Scatman John"
  },
  {
    id: "welch",
    name: "جاك ويلش",
    field: "رئيس مجلس إدارة General Electric",
    story: "بيحكي عن نفسه: كان عنده تلعثم ما بيروحش، ومرة في مطعم وهو بيطلب طلب، الويتر جابله ساندوتشين بدل واحد لأنه سمع الطلب غلط.",
    helped: "أمه كانت بتقوله: «ده عشان انت ذكي، مفيش لسان يقدر يلاحق مخ زي مخك.» وبيقول إنه عاش سنين مش شايل هم التلعثم لأنه صدّقها، وإنها هي اللي بنت ثقته.",
    source: "https://capitalismmagazine.com/2002/02/building-self-confidence/",
    sourceName: "Jack Welch — Building Self Confidence (2002)"
  },
  {
    id: "byronpitts",
    name: "بايرون بيتس",
    field: "مراسل قناة ABC",
    story: "اتنمّر عليه في الابتدائي ومعظم الإعدادي، وكان عنده تلعثم ومن بعده عُزلة وغضب، ومكانش بيعرف يقرأ كويس لحد 12 سنة.",
    helped: "دكتور اسمه إد روبنسون في الجامعة اهتم بيه ووجّهه، وبيحكي عن الطريق ده في كتابه Step Out on Nothing. وبقى مراسل رئيسي في ABC News.",
    source: "https://stutteringhelp.org/famous-people/byron-pitts",
    sourceName: "Stuttering Foundation — Byron Pitts"
  },
  {
    id: "hrithik",
    name: "هريثيك روشان",
    field: "ممثل هندي",
    story: "بيقول: «كنت بتمرن كل يوم عشان أتغلّب على مشكلة الكلام، ولسه بتمرن ساعة على الأقل عشان أسيطر على الحركات اللي بتيجي مع التلعثم.»",
    helped: "علاج نطق + تمرين يومي قدام المراية + تسجيل صوته + إنه اتعلم يغني. وبيقول إنه بقى متقبّل نفسه كمتكلم بطيء، وإنه بيفكر في الجملة لجزء من الثانية قبل ما يقولها.",
    source: "https://mumbaimirror.indiatimes.com/entertainment/bollywood/hrithik-roshan-i-practise-every-day-to-overcome-speech-issue/articleshow/68432710.cms",
    sourceName: "Mumbai Mirror — Hrithik Roshan (2019)"
  },
  {
    id: "rabinowitz",
    name: "آلان رابينوفيتش",
    field: "عالم حيوانات وحماية بيئة",
    story: "التلعثم عنده كان قاسي لدرجة إن جسمه كان بيتلوى وهو بيحاول يطلّع كلمة، فسكت خالص. كان بيقول: «الحيوانات كانت الحاجة الوحيدة اللي أقدر أتكلم معاها.»",
    helped: "لقى إنه يقدر يتكلم مع الحيوانات بحرية، وده فتح له باب. وبيقول لكلامه إن أي حد بيتلعثم يقدر يتكلم بطلاقة لو اختار، والمفتاح إنه ما يستسلمش — لا هو ولا اللي بيساعده.",
    source: "https://stutteringhelp.org/famous-people/alan-rabinowitz",
    sourceName: "Stuttering Foundation — Alan Rabinowitz"
  },
  {
    id: "michaeldell",
    name: "مايكل ديل",
    field: "مؤسس Dell",
    story: "بيحكي إن التلعثم ظهر عنده وهو في تاني أو تالت ابتدائي، وكان واضح.",
    helped: "أمه لاحظت إنه محتاج مساعدة وجابتله مدرب كلام، والتلعثم خف بعد حوالي 6 شهور. وبعد سنين لسه بيقول إن الفضل لها.",
    source: "https://stutteringhelp.org/content/michael-dell",
    sourceName: "Stuttering Foundation — Michael Dell"
  }
];
