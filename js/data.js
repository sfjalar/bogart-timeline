(function () {
  'use strict';

  window.BogartTimeline = window.BogartTimeline || {};

  window.BogartTimeline.DATA = {
    meta: {
      title: 'Humphrey Bogart',
      subtitle: 'Ævi og kvikmyndaferill (1899–1957)',
      startYear: 1899,
      endYear: 1957,
      defaultFocusYear: 1942.0,
      colorEraStartDecimal: 1951.98,
      aboutTitle: 'Um þessa tímalínu',
      aboutText:
        'Þessi gagnvirka tímalína rekur ævi og ótrúlegan kvikmyndaferil Humphrey Bogart — frá fæðingu hans í New York um aldamótin 1900, gegnum sjóhersárin og leikhúsin á Broadway, allt til þess að hann varð ein mesta kvikmyndagoðsögn gullaldar Hollywood.\n\n' +
        'Sérstök áhersla er lögð á þau sex lykilhlutverk (Signature Roles) sem mótuðu arfleifð hans í kvikmyndasögunni: The Maltese Falcon (1941), Casablanca (1942), The Big Sleep (1946), The Treasure of the Sierra Madre (1948), Key Largo (1948) og The African Queen (1951), en fyrir þá síðastnefndu hlaut hann Óskarsverðlaunin fyrir besta leikara í aðalhlutverki.\n\n' +
        'Bakgrunnur tímalínunnar skiptir úr svarthvítu yfir í lit þegar Bogart byrjar að leika í litmyndum með The African Queen (1951), en aðrar litmyndir hans voru The Caine Mutiny (1954), The Barefoot Contessa (1954), We\'re No Angels (1955) og The Left Hand of God (1955). Einnig er fjallað um samstarfið við leikstjórann John Huston, hjónaband þeirra Lauren Bacall, stofnun Santana Productions og baráttu hans fyrir tjáningarfrelsi í Hollywood.',
      quote: '„Allur heimurinn er u.þ.b. þremur drykkjum á eftir.“'
    },

    categories: [
      { id: 'signature', label: '★ Lykilhlutverk (Signature Roles)', shortLabel: 'LYKILHLUTVERK', color: '#e5b95c' },
      { id: 'film',      label: 'Kvikmyndir',                       shortLabel: 'KVIKMYND',      color: '#b084b5' },
      { id: 'life',      label: 'Ævi & Einkalíf',                   shortLabel: 'ÆVIÁGRIP',      color: '#c97b97' },
      { id: 'stage',     label: 'Leikhús & Upphaf',                 shortLabel: 'LEIKHÚS',       color: '#7f92c2' },
      { id: 'award',     label: 'Verðlaun & Heiðranir',             shortLabel: 'VERÐLAUN',      color: '#f2d179' }
    ],

    eras: [
      {
        id: 'era-broadway',
        title: 'Broadway & leiklistarnám',
        startDecimal: 1920.0,
        endDecimal: 1935.9,
        dateRangeLabel: '1920–1935',
        color: 'rgba(127, 146, 194, 0.24)',
        borderColor: 'rgba(127, 146, 194, 0.65)',
        description:
          'Áður en Hollywood kallaði vann Bogart sig upp á leiksviðum Broadway, fyrst sem sviðsstjóri og aukaleikari í léttum gamanleikjum, en loks í alvarlegum dramatískum hlutverkum. Þetta tímabil náði hámarki með Duke Mantee í leikritinu The Petrified Forest árið 1935.'
      },
      {
        id: 'era-warner',
        title: 'Warner Bros. árin',
        startDecimal: 1936.0,
        endDecimal: 1948.9,
        dateRangeLabel: '1936–1948',
        color: 'rgba(176, 132, 181, 0.24)',
        borderColor: 'rgba(229, 185, 92, 0.68)',
        description:
          'Hjá Warner Bros. fór Bogart úr því að leika kaldrifjaða aukaglæpamenn yfir í að verða fremsta kvikmyndastjarna kvikmyndaversins. Hér urðu til meistaraverk á borð við High Sierra, The Maltese Falcon, Casablanca, The Big Sleep, The Treasure of the Sierra Madre og Key Largo.'
      },
      {
        id: 'era-bacall',
        title: 'Bogart & Bacall',
        startDecimal: 1945.38,
        endDecimal: 1957.05,
        dateRangeLabel: '1945–1957',
        color: 'rgba(201, 123, 151, 0.22)',
        borderColor: 'rgba(201, 123, 151, 0.72)',
        description:
          'Hjónaband þeirra Humphrey Bogart og Lauren Bacall varð eitt það ástsælasta og traustasta í sögu Hollywood. Þau léku saman í fjórum frægum myndum, stofnuðu fjölskyldu með tveimur börnum og stóðu saman allt til dauðadags Bogarts í janúar 1957.'
      },
      {
        id: 'era-santana',
        title: 'Santana Productions',
        startDecimal: 1948.3,
        endDecimal: 1955.5,
        dateRangeLabel: '1948–1955',
        color: 'rgba(229, 185, 92, 0.16)',
        borderColor: 'rgba(242, 209, 121, 0.58)',
        description:
          'Eigið framleiðslufyrirtæki Bogarts, nefnt eftir seglskútu hans Santönu. Fyrirtækið veitti honum listrænt frelsi utan stóru kvikmyndaveranna og gaf af sér myrkar og eftirminnilegar myndir á borð við Knock on Any Door, In a Lonely Place og Beat the Devil.'
      }
    ],

    careerGraph: [
      { year: 1930, decimalYear: 1930.5, filmsCount: 2, prominence: 14, label: 'Up the River — fyrstu kvikmyndahlutverkin' },
      { year: 1931, decimalYear: 1931.5, filmsCount: 4, prominence: 18, label: 'Aukahlutverk hjá Fox og Universal' },
      { year: 1932, decimalYear: 1932.5, filmsCount: 3, prominence: 20, label: 'Three on a Match og borgardrama' },
      { year: 1933, decimalYear: 1933.5, filmsCount: 0, prominence: 12, label: 'Aftur á leiksvið Broadway' },
      { year: 1934, decimalYear: 1934.5, filmsCount: 1, prominence: 24, label: 'Midnight og undirbúningur stórra leikhúshlutverka' },
      { year: 1935, decimalYear: 1935.5, filmsCount: 0, prominence: 38, label: 'Sigur á Broadway í The Petrified Forest' },
      { year: 1936, decimalYear: 1936.5, filmsCount: 5, prominence: 56, label: 'Samningur við Warner Bros. og The Petrified Forest' },
      { year: 1937, decimalYear: 1937.5, filmsCount: 7, prominence: 66, label: 'Black Legion og Dead End' },
      { year: 1938, decimalYear: 1938.5, filmsCount: 6, prominence: 70, label: 'Angels with Dirty Faces' },
      { year: 1939, decimalYear: 1939.5, filmsCount: 7, prominence: 72, label: 'The Roaring Twenties — sjö myndir á einu ári' },
      { year: 1940, decimalYear: 1940.5, filmsCount: 4, prominence: 74, label: 'They Drive by Night og aukinn þungi' },
      { year: 1941, decimalYear: 1941.5, filmsCount: 3, prominence: 92, label: 'High Sierra og The Maltese Falcon ★' },
      { year: 1942, decimalYear: 1942.5, filmsCount: 4, prominence: 100, label: 'Casablanca ★ — hámark Hollywood-stjörnunnar' },
      { year: 1943, decimalYear: 1943.5, filmsCount: 3, prominence: 90, label: 'Sahara og Action in the North Atlantic' },
      { year: 1944, decimalYear: 1944.5, filmsCount: 2, prominence: 88, label: 'To Have and Have Not — Bogart og Bacall' },
      { year: 1945, decimalYear: 1945.5, filmsCount: 1, prominence: 78, label: 'Conflict og brúðkaupið við Lauren Bacall' },
      { year: 1946, decimalYear: 1946.5, filmsCount: 1, prominence: 90, label: 'The Big Sleep ★ — Philip Marlowe' },
      { year: 1947, decimalYear: 1947.5, filmsCount: 3, prominence: 80, label: 'Dark Passage og Dead Reckoning' },
      { year: 1948, decimalYear: 1948.5, filmsCount: 2, prominence: 96, label: 'Sierra Madre ★ og Key Largo ★' },
      { year: 1949, decimalYear: 1949.5, filmsCount: 2, prominence: 78, label: 'Knock on Any Door og Tokyo Joe (Santana)' },
      { year: 1950, decimalYear: 1950.5, filmsCount: 2, prominence: 84, label: 'In a Lonely Place — meistaraverk film noir' },
      { year: 1951, decimalYear: 1951.5, filmsCount: 3, prominence: 98, label: 'The Enforcer og The African Queen ★' },
      { year: 1952, decimalYear: 1952.5, filmsCount: 1, prominence: 88, label: 'Óskarsverðlaunahafi og Deadline – U.S.A.' },
      { year: 1953, decimalYear: 1953.5, filmsCount: 2, prominence: 76, label: 'Beat the Devil og Battle Circus' },
      { year: 1954, decimalYear: 1954.5, filmsCount: 3, prominence: 95, label: 'The Caine Mutiny, Sabrina og The Barefoot Contessa' },
      { year: 1955, decimalYear: 1955.5, filmsCount: 3, prominence: 82, label: 'We\'re No Angels, The Left Hand of God og The Desperate Hours' },
      { year: 1956, decimalYear: 1956.5, filmsCount: 1, prominence: 74, label: 'The Harder They Fall — lokahlutverkið' }
    ],

    events: [
      {
        id: 'birth-1899',
        year: 1899,
        month: 12,
        day: 25,
        decimalYear: 1899.98,
        dateLabel: '25. desember 1899',
        title: 'Fæðing í New York',
        subtitle: 'Humphrey DeForest Bogart kemur í heiminn á jóladag',
        category: 'life',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        panelStyle: 'portrait',
        depth: 'foreground',
        scale: 1.08,
        lane: 1,
        imageKey: 'bogart-portrait',
        summary: 'Sonur virts læknis og þekkts auglýsingateiknara, alinn upp við Upper West Side í Manhattan.',
        description:
          'Humphrey DeForest Bogart fæddist á jóladag árið 1899 í New York-borg. Faðir hans, Dr. Belmont DeForest Bogart, var virtur hjarta- og lungnaskurðlæknir en móðir hans, Maud Humphrey, var ein þekktasta og launahæsta teiknikona Bandaríkjanna um aldamótin.\n\n' +
          'Bogart ólst upp í vellystingum á Upper West Side og í sumarhúsi fjölskyldunnar við Canandaigua-vatn. Þótt honum væri ætlað að feta í fótspor föður síns og stunda læknisfræði við Yale, reyndist agi og bóklegt nám illa hæfa honum. Hann var rekinn úr virtum heimavistarskóla, Phillips Academy í Andover, vorið 1918.\n\n' +
          'Þrátt fyrir hefðbundið borgaralegt uppeldi myndaði hann með sér djúpa fyrirlitningu á tilgerð og sýndarmennsku, einkenni sem síðar átti eftir að gera hann einstaklega trúverðugan á hvíta tjaldinu.',
        role: null,
        director: null,
        costars: [],
        studio: null,
        quote: '„Ég var alinn upp sem hefðarmaður en lífið kenndi mér annað.“',
        highlights: [
          'Fæddur í New York á jóladag árið 1899.',
          'Móðir hans notaði barnamynd af honum í þekkta Mellin\'s Food-auglýsingu.',
          'Rekinn frá Phillips Academy í Andover árið 1918.'
        ]
      },
      {
        id: 'navy-1918',
        year: 1918,
        month: 5,
        day: 15,
        decimalYear: 1918.37,
        dateLabel: 'Maí 1918',
        title: 'Bandaríski sjóherinn',
        subtitle: 'Þjónusta í fyrri heimsstyrjöldinni á USS Leviathan',
        category: 'life',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        panelStyle: 'standard',
        depth: 'midground',
        scale: 0.94,
        lane: 0,
        imageKey: 'navy',
        summary: 'Eftir að hafa verið rekinn úr skóla gekk Bogart í sjóherinn og sigldi yfir Atlantshafið með bandaríska hermenn.',
        description:
          'Skömmu eftir brottreksturinn frá Andover gekk Bogart átján ára gamall í bandaríska sjóherinn vorið 1918. Hann þjónaði sem háseti á herflutningaskipinu USS Leviathan, sem flutti þúsundir hermanna milli Bandaríkjanna og Frakklands undir lok fyrri heimsstyrjaldarinnar.\n\n' +
          'Í sjóhernum kynntist Bogart lífinu langt frá heimilinu á Manhattan. Þar fékk hann einnig óslökkvandi áhuga á siglingum sem entist honum alla ævi. Síðar eignaðist hann skútuna Santönu og varði óteljandi helgum úti á Kyrrahafi.\n\n' +
          'Ýmsar goðsagnir urðu til um hvernig hann fékk hið fræga ör á efri vör, oftast rakið til sprengjubrots eða handtöku á herfanga, þó líklegast sé að atvikið hafi gerst í bernsku eða við smávægilegan árekstur. Bogart var leystur frá störfum með sóma í júní 1919.',
        role: null,
        director: null,
        costars: [],
        studio: null,
        quote: '„Á sjónum fann ég frelsi sem ég fann aldrei á landi.“',
        highlights: [
          'Þjónaði á hinu risastóra herflutningaskipi USS Leviathan.',
          'Þróaði með sér ævilanga ástríðu fyrir siglingum og bátum.',
          'Leystur úr sjóhernum með sóma í júní 1919.'
        ]
      },
      {
        id: 'broadway-debut-1920',
        year: 1920,
        month: 7,
        day: 1,
        decimalYear: 1920.50,
        dateLabel: '1920',
        title: 'Upphafið á Broadway',
        subtitle: 'Fyrstu skrefin baksviðs og á fjölunum í New York',
        category: 'stage',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        panelStyle: 'light-header',
        depth: 'background',
        scale: 0.90,
        lane: 2,
        imageKey: 'broadway',
        summary: 'Í gegnum fjölskylduvininn William A. Brady hóf Bogart störf í leikhúsi sem sviðsstjóri og aukaleikari.',
        description:
          'Eftir heimkomuna úr sjóhernum reyndi Bogart fyrir sér á Wall Street en fann sig fljótt í skapandi umhverfi leikhússins. Hann hóf störf hjá leikhússtjóranum og kvikmyndaframleiðandanum William A. Brady, sem var gamall vinur föður hans.\n\n' +
          'Bogart byrjaði baksviðs sem skrifstofumaður og sviðsstjóri en fékk brátt tækifæri til að stíga á svið í smáhlutverkum, meðal annars í uppfærslunni á Experience (1920). Á næstu árum lærði hann leiklistina frá grunni með því að fylgjast grannt með reyndari leikurum.\n\n' +
          'Hann tók aldrei formlega leiklistartíma og leit alla tíð á sjálfan sig sem verkamann í greininni fremur en listamann. Þessi ótilgerðarlega nálgun varð síðar helsta einkenni hans.',
        role: 'Sviðsstjóri og aukaleikari',
        director: null,
        costars: [],
        studio: 'William A. Brady Productions',
        quote: '„Leikari skuldar áhorfendum sínum góða frammistöðu — ekkert annað.“',
        highlights: [
          'Hóf störf hjá framleiðandanum William A. Brady í New York.',
          'Lærði fagið á sviði án nokkurrar formlegrar leiklistarmenntunar.',
          'Lék sín allra fyrstu smáhlutverk í Experience árið 1920.'
        ]
      },
      {
        id: 'drifting-1922',
        year: 1922,
        month: 1,
        day: 2,
        decimalYear: 1922.01,
        dateLabel: '2. janúar 1922',
        title: 'Drifting á Broadway',
        subtitle: 'Fyrsta alvöru hlutverkið á fjölum Playhouse Theatre',
        category: 'stage',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        panelStyle: 'standard',
        depth: 'background',
        scale: 0.88,
        lane: 1,
        imageKey: 'stage',
        summary: 'Bogart steig fram á stóra sviðið á Broadway á móti leikkonunni Alice Brady í verkinu Drifting.',
        description:
          'Þann 2. janúar 1922 var leikritið Drifting frumsýnt í Playhouse Theatre á Broadway. Þar fór Humphrey Bogart með sitt fyrsta eiginlega ræðuhlutverk á Broadway, þar sem hann lék ungan mann á móti stjörnunni Alice Brady, dóttur framleiðandans.\n\n' +
          'Gagnrýnandi dagblaðs skrifaði frægan dóm þar sem sagði að Bogart væri „fullkomlega ófullnægjandi“, sem Bogart sjálfur tók síðar með húmor. Engu að síður færði sýningin honum dýrmæta reynslu og á næsta áratug birtist hann í fjölda leikrita á Broadway, oft í hlutverkum kurteisra ungra manna í smoking.\n\n' +
          'Það var einmitt á þessum árum sem hann þróaði snerpu í framkomu og þurra fyndni sem skilaði sér síðar á hvíta tjaldið.',
        role: 'Ernie Crockett',
        director: 'John Cromwell',
        costars: ['Alice Brady'],
        studio: 'Playhouse Theatre, Broadway',
        quote: null,
        highlights: [
          'Fyrsta verulega ræðuhlutverk Bogarts á Broadway.',
          'Frumsýnt í Playhouse Theatre í janúar 1922.',
          'Mótaði leikstíl hans í léttum samkvæmis- og gamanleikjum 3. áratugarins.'
        ]
      },
      {
        id: 'helen-menken-1926',
        year: 1926,
        month: 5,
        day: 20,
        decimalYear: 1926.38,
        dateLabel: '20. maí 1926',
        title: 'Fyrsta hjónaband & Broadway-árin',
        subtitle: 'Giftist leikkonunni Helen Menken',
        category: 'life',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        panelStyle: 'standard',
        depth: 'background',
        scale: 0.88,
        lane: 0,
        imageKey: 'life',
        summary: 'Á hátindi ungra Broadway-ára gekk Bogart í hjónaband með hinni virtu sviðsleikkonu Helen Menken.',
        description:
          'Þann 20. maí 1926 giftist Humphrey Bogart leikkonunni Helen Menken á Gramercy Park Hotel í New York. Hún var þá þegar mikil stjarna á Broadway, en hjónaband þeirra varð stutt og stormasamt þar sem metnaður beggja togaðist á við lítið jafnvægi í starfi.\n\n' +
          'Þau skildu í nóvember 1927 og ári síðar, í apríl 1928, gekk Bogart að eiga leikkonuna Mary Philips. Það hjónaband entist áratug, gegnum erfiðustu kreppuárin á Broadway og fyrstu óvissu skrefin til Hollywood.\n\n' +
          'Þessi ár einkenndust af mikilli vinnu og stöðugu flakki milli leikhússins í New York og kvikmyndavera á vesturströndinni.',
        role: null,
        director: null,
        costars: [],
        studio: null,
        quote: null,
        highlights: [
          'Hjónaband við stjörnuleikkonuna Helen Menken árið 1926.',
          'Skildu rúmlega ári síðar en héldu áfram að vera vinir.',
          'Giftist leikkonunni Mary Philips í apríl 1928.'
        ]
      },
      {
        id: 'up-the-river-1930',
        year: 1930,
        month: 10,
        day: 12,
        decimalYear: 1930.78,
        dateLabel: '12. október 1930',
        title: 'Up the River',
        subtitle: 'Fyrsta stóra kvikmyndin — leikstýrt af John Ford',
        category: 'film',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        inColor: false,
        panelStyle: 'standard',
        depth: 'background',
        scale: 0.90,
        lane: 2,
        imageKey: 'film',
        summary: 'Bogart lék á móti Spencer Tracy í fangelsisgamanmynd Johns Ford, en vegur hans til frægðar reyndist enn langur.',
        description:
          'Þegar talmyndirnar komu til sögunnar flykktust Broadway-leikarar vestur til Hollywood. Í fangelsisgamanmyndinni Up the River (1930), sem sjálfur John Ford leikstýrði, lék Bogart við hlið ungs félaga síns frá New York, Spencer Tracy, sem einnig var að stíga sín fyrstu skref á tjaldinu.\n\n' +
          'Bogart fór með hlutverk Steve Jordan, ungs manns sem afplánar fangelsisdóm og reynir að byrja upp á nýtt. Myndin fékk ágætar viðtökur og gaf Bogart samning hjá Fox, en á næstu árum birtist hann aðeins í miðlungsmyndum á borð við Three on a Match (1932) og Midnight (1934).\n\n' +
          'Ósáttur við hlutverkin sem stóðu til boða snéri hann vonsvikinn aftur á Broadway árið 1933 — ákvörðun sem breytti öllu.',
        role: 'Steve Jordan',
        director: 'John Ford',
        costars: ['Spencer Tracy', 'Claire Luce', 'Warren Hymer'],
        studio: 'Fox Film Corporation',
        quote: null,
        highlights: [
          'Kvikmyndafrumraun þeirra Humphrey Bogart og Spencer Tracy saman.',
          'Leikstýrt af goðsögninni John Ford.',
          'Í kjölfarið sneri Bogart aftur til New York eftir svekkjandi ár í Hollywood.'
        ]
      },
      {
        id: 'petrified-forest-broadway-1935',
        year: 1935,
        month: 1,
        day: 7,
        decimalYear: 1935.02,
        dateLabel: '7. janúar 1935',
        title: 'The Petrified Forest (Broadway)',
        subtitle: 'Tímamótin sem Duke Mantee í Broadhurst Theatre',
        category: 'stage',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        panelStyle: 'light-header',
        depth: 'midground',
        scale: 1.00,
        lane: 1,
        imageKey: 'broadway',
        summary: 'Ógleymanleg túlkun á hinum kaldrifjaða útlaga Duke Mantee í 197 sýningum breytti ferli Bogarts að eilífu.',
        description:
          'Í janúar 1935 frumsýndi Broadhurst Theatre leikritið The Petrified Forest eftir Robert E. Sherwood. Aðalhlutverkið lék Bretinn Leslie Howard, en Bogart hreppti hlutverk hins óútreiknanlega morðingja og útlaga Duke Mantee — manns sem minnti óþægilega mikið á John Dillinger.\n\n' +
          'Líkamleg kyrrð Bogarts, kaldranaleg rödd og skuggamyndin sem hann dró upp á sviðinu heilluðu gagnrýnendur og áhorfendur. Sýningin gekk 197 sinnum og gerði hann á einni nóttu að einum mest umtalaða karakterleikara Bandaríkjanna.\n\n' +
          'Á sama tíma myndaðist sterk vinátta milli Bogarts og Leslie Howard, sem síðar átti eftir að ráða úrslitum þegar Hollywood vildi gera kvikmynd eftir verkinu.',
        role: 'Duke Mantee',
        director: 'Arthur Hopkins',
        costars: ['Leslie Howard', 'Peggy Conklin'],
        studio: 'Broadhurst Theatre, Broadway',
        quote: '„Í einni sýningu hvarf góði maðurinn úr teboðunum og harðhausinn fæddist.“',
        highlights: [
          '197 sýningar í Broadhurst Theatre á Broadway.',
          'Gagnrýnendur hylltu nýja, kaldrifjaða og hljóðláta ógn í leik hans.',
          'Leiddi beint til samnings við Warner Bros. í Hollywood.'
        ]
      },
      {
        id: 'petrified-forest-1936',
        year: 1936,
        month: 2,
        day: 6,
        decimalYear: 1936.10,
        dateLabel: '6. febrúar 1936',
        title: 'The Petrified Forest',
        subtitle: 'Fyrsti stóri kvikmyndasigurinn hjá Warner Bros.',
        category: 'film',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        inColor: false,
        panelStyle: 'image-top',
        depth: 'midground',
        scale: 1.04,
        lane: 2,
        imageKey: 'film',
        summary: 'Leslie Howard neitaði að leika í myndinni nema Bogart fengi Duke Mantee — og stórstjarna glæpamyndanna var fædd.',
        description:
          'Þegar Warner Bros. keypti kvikmyndaréttinn að The Petrified Forest vildi kvikmyndaverið fá Edward G. Robinson í hlutverk Duke Mantee. Leslie Howard stóð hins vegar fast á sínu og tilkynnti yfirmönnum að hann myndi ekki stíga fyrir framan myndavélina nema Humphrey Bogart endurtæki hlutverkið af Broadway.\n\n' +
          'Warner Bros. lét undan og úr varð mögnuð kvikmynd með Bette Davis, Leslie Howard og Bogart í aðalhlutverkum. Framkoma Bogarts á hvíta tjaldinu var rafmögnuð og tryggði honum strax langtímasamning við kvikmyndaverið.\n\n' +
          'Af þakklæti við vin sinn nefndi Bogart dóttur sína árið 1952 eftir honum: Leslie Howard Bogart.',
        role: 'Duke Mantee',
        director: 'Archie Mayo',
        costars: ['Leslie Howard', 'Bette Davis', 'Genevieve Tobin'],
        studio: 'Warner Bros.',
        quote: '„Ég hef eytt meiri hluta lífsins í myrkrinu — ég kann betur við mig þar.“',
        highlights: [
          'Leslie Howard knúði Warner Bros. til að ráða Bogart í hlutverkið.',
          'Færði Bogart langtímasamning hjá einu stærsta kvikmyndaveri Hollywood.',
          'Á upphafstíma Warner Bros.-áranna sem vörðu í rúman áratug.'
        ]
      },
      {
        id: 'black-legion-1937',
        year: 1937,
        month: 1,
        day: 30,
        decimalYear: 1937.08,
        dateLabel: '30. janúar 1937',
        title: 'Black Legion',
        subtitle: 'Sjaldséð aðalhlutverk sem venjulegur verkamaður í villu',
        category: 'film',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        inColor: false,
        panelStyle: 'standard',
        depth: 'midground',
        scale: 0.94,
        lane: 0,
        imageKey: 'film',
        summary: 'Bogart sýndi magnaða dramatíska breidd sem verksmiðjumaður er sogast inn í öfgafullt leynifélag.',
        description:
          'Black Legion var dirfskufull samfélagsádeila frá Warner Bros., byggð á raunverulegum atburðum í Michigan. Þar lék Bogart eitt sitt fyrsta stóra aðalhlutverk í kvikmynd — ekki sem sígildan mafíósa, heldur sem ósköp venjulegan verkamann, Frank Taylor, sem verður reiður þegar innflytjandi fær stöðuhækkunina sem hann hafði vonast eftir.\n\n' +
          'Með því að sýna bæði veikleika og grimmd mannsins sannaði Bogart að hann réð við miklu flóknari persónusköpun en einfalda þrjóta. Gagnrýnendur lofuðu frammistöðu hans í hástert og myndin hlaut Óskarstilnefningu fyrir sögu.\n\n' +
          'Þrátt fyrir það átti Warner Bros. enn eftir að halda honum föstum í hlutverkum illmenna um nokkurra ára skeið.',
        role: 'Frank Taylor',
        director: 'Archie Mayo',
        costars: ['Dick Foran', 'Erin O\'Brien-Moore', 'Ann Sheridan'],
        studio: 'Warner Bros.',
        quote: null,
        highlights: [
          'Eitt fyrsta aðalhlutverk Bogarts hjá Warner Bros.',
          'Harðvítug ádeila á hatur og öfgastefnu á kreppuárunum.',
          'Sannaði leiklistarlegt víðsýni hans umfram glæpahefðina.'
        ]
      },
      {
        id: 'dead-end-1937',
        year: 1937,
        month: 8,
        day: 24,
        decimalYear: 1937.65,
        dateLabel: '24. ágúst 1937',
        title: 'Dead End',
        subtitle: 'Í samstarfi við William Wyler sem glæpamaðurinn „Baby Face“ Martin',
        category: 'film',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        inColor: false,
        panelStyle: 'standard',
        depth: 'midground',
        scale: 0.96,
        lane: 1,
        imageKey: 'film',
        summary: 'Bogart var lánaður til Samuel Goldwyn til að leika kaldrifjaðan en sorgmæddan glæpamann í fátækrahverfum New York.',
        description:
          'Með Dead End (1937) steig Bogart inn í heim leikstjórans William Wyler og kvikmyndaframleiðandans Samuel Goldwyn. Hann leikur alræmda glæpamanninn Hugh „Baby Face“ Martin sem snýr aftur á heimaslóðir sínar í fátækrahverfi við East River í New York, aðeins til að finna að móðir hans afneitar honum og æskuástin er brotin.\n\n' +
          'Myndin kynnti einnig til sögunnar „Dead End Kids“, hóp ungra götulýðsleikara sem urðu strax geysivinsælir. Túlkun Bogarts blandaði saman grimmd og harmi, einkum í óþægilegu atriðinu þar sem móðir hans slær hann utan undir og rekur hann á brott.\n\n' +
          'Dead End hlaut fjórar Óskarstilnefningar, þar á meðal fyrir bestu kvikmynd ársins.',
        role: 'Hugh „Baby Face“ Martin',
        director: 'William Wyler',
        costars: ['Sylvia Sidney', 'Joel McCrea', 'Claire Trevor', 'Marjorie Main'],
        studio: 'Samuel Goldwyn Productions / United Artists',
        quote: '„Þetta er þar sem ég ólst upp — og þarna kemst maður aldrei í burtu.“',
        highlights: [
          'Fyrsta samstarf Bogarts við meistaraleikstjórann William Wyler.',
          'Hefur oft verið kölluð ein áhrifamesta kreppuármynd Hollywood.',
          'Myndin hlaut fjórar Óskarstilnefningar, m.a. sem besta mynd.'
        ]
      },
      {
        id: 'mayo-methot-1938',
        year: 1938,
        month: 8,
        day: 21,
        decimalYear: 1938.64,
        dateLabel: '21. ágúst 1938',
        title: 'Hjónaband við Mayo Methot',
        subtitle: 'Stormasöm ár „Stríðandi Bogart-hjónanna“',
        category: 'life',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        panelStyle: 'standard',
        depth: 'background',
        scale: 0.88,
        lane: 0,
        imageKey: 'life',
        summary: 'Þriðja hjónaband Bogarts við leikkonuna Mayo Methot varð alræmt í slúðurblöðum fyrir hatrömm rifrildi.',
        description:
          'Í ágúst 1938 gekk Bogart að eiga leikkonuna Mayo Methot, sem hann hafði leikið á móti í myndinni Marked Woman. Þau voru bæði kappsfull og drykkfelld þegar þannig bar undir, og í fjölmiðlum Hollywood fengu þau fljótlega viðurnefnið „The Battling Bogarts“.\n\n' +
          'Þótt samband þeirra væri oft áköf og vandamálamikil var mikill neisti á milli þeirra fyrstu árin og þau dvöldu löngum stundum um borð í seglskútunni Sluggy. Árið 1943–1944 fóru þau saman í víðfræga ferð til að skemmta bandarískum hermönnum á vígstöðvunum í Norður-Afríku og Ítalíu.\n\n' +
          'Þegar Bogart hitti hins vegar Lauren Bacall á setti To Have and Have Not árið 1944 rann hjónabandið við Mayo sitt skeið á enda.',
        role: null,
        director: null,
        costars: [],
        studio: null,
        quote: null,
        highlights: [
          'Þriðja hjónaband Bogarts — stóð frá 1938 til maí 1945.',
          'Gengu undir viðurnefninu „The Battling Bogarts“ í slúðurpressunni.',
          'Skemmtu saman bandarískum hermönnum erlendis í síðari heimsstyrjöldinni.'
        ]
      },
      {
        id: 'angels-with-dirty-faces-1938',
        year: 1938,
        month: 11,
        day: 26,
        decimalYear: 1938.90,
        dateLabel: '26. nóvember 1938',
        title: 'Angels with Dirty Faces',
        subtitle: 'Harðvítugt uppgjör við James Cagney',
        category: 'film',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        inColor: false,
        panelStyle: 'standard',
        depth: 'midground',
        scale: 0.96,
        lane: 2,
        imageKey: 'film',
        summary: 'Ein af klassískustu glæpamyndum Warner Bros., þar sem Bogart leikur svikulan lögfræðing gegn James Cagney.',
        description:
          'Í Angels with Dirty Faces, leikstýrt af Michael Curtiz, lék Bogart lögfræðinginn James Frazier sem svíkur gamla félaga sinn Rocky Sullivan (James Cagney). Myndin skartaði auk þess Pat O\'Brien í hlutverki prests og Dead End Kids í aðalhlutverkum ungra aðdáenda.\n\n' +
          'Þótt Cagney og O\'Brien væru aðalstjörnur myndarinnar lék Bogart með köldum glæsileika og sýndi hversu fljótt hann gat fært sig úr óhefluðum útlaga yfir í sleipan glæpalögfræðing í sérsaumuðum jakkafötum.\n\n' +
          'Myndin naut mikillar hylli og varð enn eitt dæmið um stórkostlega framleiðslulínu Warner Bros. á seint fjórða áratugnum.',
        role: 'James Frazier',
        director: 'Michael Curtiz',
        costars: ['James Cagney', 'Pat O\'Brien', 'Ann Sheridan'],
        studio: 'Warner Bros.',
        quote: null,
        highlights: [
          'Fyrsta stóra samstarf Bogarts við leikstjórann Michael Curtiz.',
          'Minntist síðar Cagney með mikilli hlýju þrátt fyrir samkeppni um hlutverk.',
          'Ein ástsælasta glæpamynd gullaldarinnar.'
        ]
      },
      {
        id: 'roaring-twenties-1939',
        year: 1939,
        month: 10,
        day: 23,
        decimalYear: 1939.81,
        dateLabel: '23. október 1939',
        title: 'The Roaring Twenties',
        subtitle: 'Bannárin og lok „aukaleikara-tímabilsins“',
        category: 'film',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        inColor: false,
        panelStyle: 'standard',
        depth: 'midground',
        scale: 0.96,
        lane: 0,
        imageKey: 'film',
        summary: 'Stórbrotin glæpasaga leikstýrt af Raoul Walsh — síðasta stóra glæpamannahlutverkið gegn James Cagney.',
        description:
          'Árið 1939 lék Bogart í sjö kvikmyndum, og The Roaring Twenties var hápunktur þeirra. Þar rekur leikstjórinn Raoul Walsh sögu þriggja félaga úr fyrri heimsstyrjöldinni sem snúa heim og dragast inn í bannáraviðskipti með áfengi á þriðja áratugnum.\n\n' +
          'Bogart fer með hlutverk George Hally, miskunnarlauss fyrrverandi hermanns sem reynist að lokum banvænn óvinur persónu James Cagney. Hér má sjá Bogart standa á þröskuldinum milli aukaleikara og stórstjörnu.\n\n' +
          'Á næstu tveimur árum var hann kominn í aðalhlutverk og skildi hin hefðbundnu aukaglæpahlutverk að baki fyrir fullt og allt.',
        role: 'George Hally',
        director: 'Raoul Walsh',
        costars: ['James Cagney', 'Priscilla Lane', 'Gladys George'],
        studio: 'Warner Bros.',
        quote: null,
        highlights: [
          'Sjónarhorn á bannárin og upprisu skipulagðrar glæpastarfsemi.',
          'Fyrsta samstarf Bogarts við kraftmikla leikstjórann Raoul Walsh.',
          'Loka- og hápunktur samleiks hans og James Cagney.'
        ]
      },
      {
        id: 'high-sierra-1941',
        year: 1941,
        month: 1,
        day: 21,
        decimalYear: 1941.06,
        dateLabel: '21. janúar 1941',
        title: 'High Sierra',
        subtitle: 'Vendipunkturinn: Frá þorpara til harmrænnar hetju',
        category: 'film',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        inColor: false,
        panelStyle: 'image-top',
        depth: 'midground',
        scale: 1.08,
        lane: 2,
        imageKey: 'high-sierra',
        summary: 'Roy „Mad Dog“ Earle gaf Bogart loks hjarta og sál í aðalhlutverki — og kynnti hann fyrir John Huston.',
        description:
          'High Sierra markaði vatnaskil á ferli Humphrey Bogart. Eftir að George Raft hafnaði hlutverki bankaræningjans Roy „Mad Dog“ Earle fékk Bogart loks tækifærið — og greip það báðum höndum. Með Ida Lupino við hlið sér tókst honum að gera útlaga á síðustu metrunum að dýpstu og samúðarverðustu persónu ferils síns til þessa.\n\n' +
          'Handritið skrifuðu W. R. Burnett og ungur, upprennandi rithöfundur að nafni John Huston. Á tökustað myndaðist sterkur vinskapur og gagnkvæm virðing milli Bogarts og Hustons, sem átti eftir að geta af sér sumar dýrmætustu perlur bandarískrar kvikmyndasögu.\n\n' +
          'High Sierra breytti öllu: áhorfendur hættu að sjá Bogart sem óvin og fóru að halda með honum.',
        role: 'Roy „Mad Dog“ Earle',
        director: 'Raoul Walsh',
        costars: ['Ida Lupino', 'Arthur Kennedy', 'Alan Curtis'],
        studio: 'Warner Bros.',
        quote: '„Fyrirgefðu, það er erfitt að láta mann finna til friðar þegar hann stendur við gljúfurbarminn.“',
        highlights: [
          'George Raft hafnaði hlutverkinu og opnaði dyrnar fyrir Bogart.',
          'Fyrsta samstarf Bogarts við John Huston (handritshöfund).',
          'Gerði Bogart loks að harmrænum aðalleikara hjá Warner Bros.'
        ]
      },
      {
        id: 'maltese-falcon-1941',
        year: 1941,
        month: 10,
        day: 3,
        decimalYear: 1941.75,
        dateLabel: '3. október 1941',
        title: 'The Maltese Falcon',
        subtitle: '★ Lykilhlutverk I — Einkaspæjarinn Sam Spade',
        category: 'signature',
        signatureRole: true,
        oscarWinner: false,
        oscarNominee: false,
        inColor: false,
        panelStyle: 'image-top',
        depth: 'foreground',
        scale: 1.26,
        lane: 1,
        imageKey: 'maltese-falcon',
        summary: 'Leikstjórafrumraun Johns Huston og hlutverk Sam Spade skópu blöndu kaldhæðni, tortryggni og reisn sem lagði grunninn að film noir.',
        description:
          'Þegar John Huston fékk að leikstýra sinni fyrstu kvikmynd, þriðju aðlöguninni á skáldsögu Dashiell Hammett, skrifaði hann handritið nánast orðrétt upp úr bókinni og valdi Humphrey Bogart í hlutverk einkaspæjarans Sam Spade. Aftur hafði George Raft hafnað hlutverkinu, en í höndum Bogarts varð Spade ódauðlegur.\n\n' +
          'Skarpt og ísmeygilegt samtal við Mary Astor, Peter Lorre og Sydney Greenstreet (í sinni fyrstu kvikmynd!) ásamt skuggaskotum Arthur Edeson mótaði útlínur film noir-stefnunnar fyrir næstu áratugi. Sam Spade er hvorki dýrlingur né skúrkur — hann lifir eftir eigin ströngu siðareglum í spilltum heimi.\n\n' +
          'Myndin hlaut þrjár Óskarstilnefningar, meðal annars sem besta kvikmynd ársins, og gerði Bogart að ótvíræðri stórstjörnu.',
        role: 'Sam Spade',
        director: 'John Huston',
        costars: ['Mary Astor', 'Peter Lorre', 'Sydney Greenstreet', 'Gladys George'],
        studio: 'Warner Bros.',
        quote: '„Þetta er efnið sem draumar eru gerðir úr.“',
        highlights: [
          'Leikstjórafrumraun Johns Huston og upphaf hins fullkomna tvíeykis.',
          'Skóp hina klassísku ímynd film noir-einkaspæjarans.',
          'Þrjár Óskarstilnefningar, m.a. besta mynd og besta handrit.'
        ]
      },
      {
        id: 'across-the-pacific-1942',
        year: 1942,
        month: 9,
        day: 4,
        decimalYear: 1942.68,
        dateLabel: '4. september 1942',
        title: 'Across the Pacific',
        subtitle: 'Njósnasaga í skugga heimsstyrjaldar',
        category: 'film',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        inColor: false,
        panelStyle: 'standard',
        depth: 'midground',
        scale: 0.94,
        lane: 0,
        imageKey: 'film',
        summary: 'Bogart, Mary Astor og Sydney Greenstreet sneru aftur saman undir stjórn Johns Huston í spennandi stríðsnjósnamynd.',
        description:
          'Warner Bros. vildi endurvekja töfrana úr The Maltese Falcon og tefldi þeim Bogart, Mary Astor og Sydney Greenstreet saman á ný í njósnamyndinni Across the Pacific. Bogart leikur fyrrverandi hermanninn Rick Leland sem reynist leynilegur útsendari er reynir að koma í veg fyrir árás á Panamaskurðinn.\n\n' +
          'John Huston hóf leikstjórnina en var kallaður í bandaríska herinn áður en tökum lauk. Þá skildi hann persónu Bogarts eftir í óvissri stöðu í spaugilegri áskorun til eftirmanns síns, Vincent Sherman, sem lauk myndinni.\n\n' +
          'Myndin gekk vel í kvikmyndahúsum á stríðsárunum og styrkti vinsældir Bogarts rétt áður en Casablanca kom í bíó.',
        role: 'Rick Leland',
        director: 'John Huston (og Vincent Sherman)',
        costars: ['Mary Astor', 'Sydney Greenstreet'],
        studio: 'Warner Bros.',
        quote: null,
        highlights: [
          'Endurfundir Bogarts, Mary Astor og Sydney Greenstreet.',
          'Tekið rétt áður en John Huston fór í herþjónustu í seinni heimsstyrjöld.',
          'Lék á móti mikilli spennu í upphafi stríðsára Hollywood.'
        ]
      },
      {
        id: 'casablanca-1942',
        year: 1942,
        month: 11,
        day: 26,
        decimalYear: 1942.90,
        dateLabel: '26. nóvember 1942',
        title: 'Casablanca',
        subtitle: '★ Lykilhlutverk II — Rick Blaine (Óskarstilnefning)',
        category: 'signature',
        signatureRole: true,
        oscarWinner: false,
        oscarNominee: true,
        inColor: false,
        panelStyle: 'image-top',
        depth: 'foreground',
        scale: 1.30,
        lane: 2,
        imageKey: 'casablanca',
        summary: 'Mesta rómantíska stjörnuhlutverk gullaldarinnar — kaldhæðni, sársauki og fórnfýsi í skugga nasismans.',
        description:
          'Ef ein kvikmynd skilgreinir Hollywood-goðsögnina er það Casablanca. Í hlutverki Rick Blaine — kaldhæðins bandarísks bareiganda í Marokkó sem segist aldrei stinga út hálsinum fyrir neinn — blandaði Bogart saman ósvikinni hörku og djúpri, óútskýrðri ástarsorg þegar Ilsa Lund (Ingrid Bergman) gengur aftur inn á barinn hans.\n\n' +
          'Framleiðslan var full af óvissu og handritið var endurskrifað jafnóðum á meðan myndin var tekin. Þótt Bogart hafi ekki haft hugmynd um hvernig myndin ætti að enda fannst honum krafturinn í persónunni réttur, og efnafræði þeirra Bergmans ásamt snilld leikstjórans Michael Curtiz og frábærs aukaleikaraliðs skilaði hreinu meistaraverki.\n\n' +
          'Casablanca var frumsýnd í New York í nóvember 1942, vann þrenn Óskarsverðlaun (besta mynd, besti leikstjóri, besta handrit) og færði Bogart hans fyrstu Óskarstilnefningu.',
        role: 'Rick Blaine',
        director: 'Michael Curtiz',
        costars: ['Ingrid Bergman', 'Paul Henreid', 'Claude Rains', 'Conrad Veidt', 'Dooley Wilson'],
        studio: 'Warner Bros.',
        quote: '„Hér er litið til þín, krakki.“ (Here\'s looking at you, kid.)',
        highlights: [
          'Fyrsta Óskarstilnefning Bogarts fyrir besta leikara í aðalhlutverki.',
          'Casablanca vann Óskarsverðlaun fyrir bestu kvikmynd, leikstjórn og handrit.',
          'Gjarnan talin ein allra áhrifamesta kvikmynd sögunnar.'
        ]
      },
      {
        id: 'sahara-1943',
        year: 1943,
        month: 10,
        day: 14,
        decimalYear: 1943.78,
        dateLabel: '14. október 1943',
        title: 'Sahara',
        subtitle: 'Þrautseigja í eyðimörkinni sem Joe Gunn liðþjálfi',
        category: 'film',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        inColor: false,
        panelStyle: 'standard',
        depth: 'midground',
        scale: 0.96,
        lane: 1,
        imageKey: 'film',
        summary: 'Ein sterkasta stríðsmynd síðari heimsstyrjaldar, þar sem Bogart stýrir skriðdrekanum Lulubelle yfir Líbýueyðimörkina.',
        description:
          'Í Sahara (1943), framleiddri af Columbia Pictures, leikstýrði Zoltan Korda Bogart í hlutverki hins úrræðagóða liðþjálfa Joe Gunn. Eftir fall Tobruk í Norður-Afríku ferðast hann með fámennan hóp bandamanna á skriðdrekanum Lulubelle um brennheita eyðimörkina í leit að vatni og ver að lokum vatnsból gegn mun stærri sveit þýskra hermanna.\n\n' +
          'Tökur fóru fram í sandöldum Kaliforníu við gríðarlegan hita og sönnuðu hversu vel Bogart fór með krefjandi átakahlutverk. Persónan hans er rólegur, jarðbundinn leiðtogi sem heldur mönnum sínum á lífi með skynsemi og kjarki.\n\n' +
          'Myndin naut gífurlegra vinsælda hjá áhorfendum og hermönnum á vígstöðvunum og hlaut þrjár Óskarstilnefningar.',
        role: 'Joe Gunn liðþjálfi',
        director: 'Zoltan Korda',
        costars: ['Bruce Bennett', 'J. Carrol Naish', 'Lloyd Bridges', 'Rex Ingram'],
        studio: 'Columbia Pictures',
        quote: null,
        highlights: [
          'Tekið á staðnum í eyðimörk Imperial County í Kaliforníu.',
          'Ein af vinsælustu stríðsmyndum bandarískra áhorfenda árið 1943.',
          'Hlaut þrjár Óskarstilnefningar (m.a. fyrir J. Carrol Naish).'
        ]
      },
      {
        id: 'uso-tour-1944',
        year: 1944,
        month: 1,
        day: 15,
        decimalYear: 1944.04,
        dateLabel: 'Janúar 1944',
        title: 'Heimsókn til hermanna í stríðinu',
        subtitle: 'USO-ferð til Norður-Afríku og Ítalíu',
        category: 'life',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        panelStyle: 'standard',
        depth: 'background',
        scale: 0.90,
        lane: 0,
        imageKey: 'navy',
        summary: 'Bogart og Mayo Methot fóru um vígstöðvarnar til að hitta og skemmta bandarískum hermönnum.',
        description:
          'Í lok árs 1943 og í upphafi árs 1944 lögðu Humphrey Bogart og eiginkona hans Mayo Methot upp í langa og krefjandi USO-ferð fyrir bandaríska herinn. Þau ferðuðust um Norður-Afríku og upp í Ítalíu, allt að skammt frá víglínunni við Napólí og Anzio.\n\n' +
          'Bogart gekk um í hermannabúningi, spilaði skák við hermenn, skrifaði eiginhandaráritanir og flutti stutt atriði undir berum himni. Hann lagði áherslu á að hann væri engin hetja samanborið við ungu mennina sem börðust á vígvellinum.\n\n' +
          'Skömmu eftir heimkomuna til Hollywood hófust tökur á myndinni sem breytti einkalífi hans fyrir fullt og allt.',
        role: null,
        director: null,
        costars: [],
        studio: null,
        quote: '„Raunverulegu hetjurnar eru hér í leðjunni — ekki í Beverly Hills.“',
        highlights: [
          'Ferðuðust um Norður-Afríku og Ítalíu á erfiðustu vetrarmánuðum stríðsins.',
          'Skemmtu þúsundum hermanna nærri fremstu víglínu.',
          'Á eftir fór Bogart beint í tökur á To Have and Have Not.'
        ]
      },
      {
        id: 'to-have-and-have-not-1944',
        year: 1944,
        month: 10,
        day: 11,
        decimalYear: 1944.78,
        dateLabel: '11. október 1944',
        title: 'To Have and Have Not',
        subtitle: 'Bogart hittir Lauren Bacall í fyrsta sinn á hvíta tjaldinu',
        category: 'film',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        inColor: false,
        panelStyle: 'image-top',
        depth: 'foreground',
        scale: 1.08,
        lane: 1,
        imageKey: 'bacall',
        summary: 'Howard Hawks leiddi saman hinn 44 ára Bogart og 19 ára Lauren Bacall — og einstök ástarsaga hófst.',
        description:
          'Byggð á lauslegan hátt á skáldsögu Ernest Hemingway — eftir frægu veðmáli milli þeirra Howard Hawks og Hemingways um hvort Hawks gæti gert góða mynd úr „verstu bók“ rithöfundarins — segir To Have and Have Not frá bátsstjóranum Harry „Steve“ Morgan á eynni Martiník í skugga heimsstyrjaldar.\n\n' +
          'Mótleikkona Bogarts var hin nítján ára gamla Lauren Bacall í sinni fyrstu kvikmynd. Kynni þeirra urðu strax söguleg: töfrar og neistar flugu yfir skjáinn og hún átti ódauðlegustu línu myndarinnar þegar hún kenndi honum að blístra.\n\n' +
          'Þrátt fyrir 25 ára aldursmun urðu þau ástfangin upp fyrir haus á tökustað, og kvikmyndin er upphaf eins frægasta pars í kvikmyndasögunni.',
        role: 'Harry „Steve“ Morgan',
        director: 'Howard Hawks',
        costars: ['Lauren Bacall', 'Walter Brennan', 'Hoagy Carmichael'],
        studio: 'Warner Bros.',
        quote: '„Þú veist hvernig á að blístra, er það ekki? Þú setur bara varirnar saman og blæst.“',
        highlights: [
          'Kvikmyndafrumraun Lauren Bacall við hlið Bogarts.',
          'Fyrsta samstarf Bogarts við meistaraleikstjórann Howard Hawks.',
          'Fyrsta af fjórum kvikmyndum sem Bogart og Bacall gerðu saman.'
        ]
      },
      {
        id: 'bogart-bacall-wedding-1945',
        year: 1945,
        month: 5,
        day: 21,
        decimalYear: 1945.39,
        dateLabel: '21. maí 1945',
        title: 'Brúðkaup Bogart og Bacall',
        subtitle: 'Gift í Malabar Farm í Ohio — ást sem entist til æviloka',
        category: 'life',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        panelStyle: 'portrait',
        depth: 'midground',
        scale: 1.04,
        lane: 0,
        imageKey: 'bacall',
        summary: 'Ellefu dögum eftir skilnaðinn við Mayo Methot gekk Bogart að eiga Lauren Bacall hjá rithöfundinum Louis Bromfield.',
        description:
          'Þann 21. maí 1945 giftust Humphrey Bogart og Lauren Bacall í íðilfögru sveitahúsi vinar síns, rithöfundarins Louis Bromfield, á Malabar Farm í Ohio. Hún var tvítug, hann fjörutíu og fimm ára, en ástin og gagnkvæma virðingin sannaði að skeptískir blaðamenn Hollywood höfðu rangt fyrir sér.\n\n' +
          'Þau bjuggu saman í glæsilegu húsi í Holmby Hills og eignuðust tvö börn: Stephen Humphrey (1949) og Leslie Howard (1952). Bacall færði stöðugleika, hlýju og léttleika inn í líf Bogarts á sama tíma og hún var honum jafningi í vitsmunum og skarpleika.\n\n' +
          'Þau stóðu þétt saman bæði í kvikmyndaverunum og í einkalífinu þar til yfir lauk árið 1957.',
        role: null,
        director: null,
        costars: [],
        studio: null,
        quote: '„Í fyrsta sinn á ævinni er ég virkilega hamingjusamur.“',
        highlights: [
          'Gift í látlausri athöfn í Malabar Farm í Ohio þann 21. maí 1945.',
          'Eignuðust börnin Stephen (1949) og Leslie (1952).',
          'Eitt traustasta og ástsælasta hjónaband gullaldar Hollywood.'
        ]
      },
      {
        id: 'big-sleep-1946',
        year: 1946,
        month: 8,
        day: 23,
        decimalYear: 1946.64,
        dateLabel: '23. ágúst 1946',
        title: 'The Big Sleep',
        subtitle: '★ Lykilhlutverk III — Einkaspæjarinn Philip Marlowe',
        category: 'signature',
        signatureRole: true,
        oscarWinner: false,
        oscarNominee: false,
        inColor: false,
        panelStyle: 'image-top',
        depth: 'foreground',
        scale: 1.24,
        lane: 2,
        imageKey: 'big-sleep',
        summary: 'Skörp, dimm og rafmögnuð film noir-perla með Bogart sem Philip Marlowe og Bacall sem Vivian Rutledge.',
        description:
          'Árið 1946 stigu nýgiftu hjónin Bogart og Bacall fram saman á ný í The Big Sleep undir leikstjórn Howard Hawks. Eftir skáldsögu Raymond Chandler — og handriti sem William Faulkner, Leigh Brackett og Jules Furthman sömdu — fer Bogart með hlutverk einkaspæjarans Philip Marlowe í flóknu völundarhúsi glæpa og fjárkúgunar í Los Angeles.\n\n' +
          'Söguþráðurinn var svo margslunginn að sagt er að Hawks hafi sent Chandler símskeyti til að spyrja hver hefði myrt bílstjórann — og höfundurinn sjálfur hafi ekki vitað það! En það skipti engu máli: áhorfendur sáu stórkostlegt andrúmsloft, regnvotar götur og óviðjafnanlegan leik Bogarts og Bacall.\n\n' +
          'Samhliða Sam Spade í The Maltese Falcon skóp Marlowe í The Big Sleep þá mynd af hinum einmana, klára spæjara sem enn lifir í kvikmyndum okkar tíma.',
        role: 'Philip Marlowe',
        director: 'Howard Hawks',
        costars: ['Lauren Bacall', 'John Ridgely', 'Martha Vickers', 'Dorothy Malone'],
        studio: 'Warner Bros.',
        quote: '„Hún reyndi að sitja í kjöltu minni á meðan ég var að reyna að standa upp.“',
        highlights: [
          'Byggt á meistaraverki Raymond Chandler og handriti m.a. eftir William Faulkner.',
          'Ein af hreinræktuðustu film noir-myndum sögunnar.',
          'Endurtekin atriði tekin upp eftir frægð Bacall til að skerpa á efnafræðinni.'
        ]
      },
      {
        id: 'dark-passage-1947',
        year: 1947,
        month: 9,
        day: 5,
        decimalYear: 1947.68,
        dateLabel: '5. september 1947',
        title: 'Dark Passage',
        subtitle: 'Fyrstu persónu kvikmyndataka á götum San Francisco',
        category: 'film',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        inColor: false,
        panelStyle: 'standard',
        depth: 'midground',
        scale: 0.94,
        lane: 0,
        imageKey: 'film',
        summary: 'Djarfleg og óvenjuleg film noir-mynd þar sem andlit Bogarts sést ekki fyrr en eftir rúman klukkutíma.',
        description:
          'Í þriðju samstarfsmynd sinni hjá Warner Bros., Dark Passage (1947), léku Bogart og Bacall í ævintýralega djarfri film noir-tilraun leikstjórans Delmer Daves. Bogart leikur saklausan fanga, Vincent Parry, sem flýr úr San Quentin og felur sig hjá ókunnri konu (Bacall) eftir lýtaaðgerð.\n\n' +
          'Fyrsta klukkutíma myndarinnar er sagan sögð í fyrstu persónu gegnum augu Parry — áhorfendur sjá ekki andlit Bogarts fyrr en umbúðirnar eru fjarlægðar! Tökustaðir í þokukenndri San Francisco, brattar brekkur og art deco-íbúðir gefa myndinni draumkenndan blæ.\n\n' +
          'Þótt gagnrýnendur hafi verið tvístígandi á sínum tíma hefur Dark Passage öðlast tryggan aðdáendahóp fyrir frumleika sinn.',
        role: 'Vincent Parry',
        director: 'Delmer Daves',
        costars: ['Lauren Bacall', 'Bruce Bennett', 'Agnes Moorehead'],
        studio: 'Warner Bros.',
        quote: null,
        highlights: [
          'Notar frumlega fyrstu persónu myndatöku í fyrri hluta myndarinnar.',
          'Þriðja af fjórum kvikmyndum sem Bogart og Bacall léku saman í.',
          'Tekið að miklu leyti utandyra í San Francisco.'
        ]
      },
      {
        id: 'huac-protest-1947',
        year: 1947,
        month: 10,
        day: 26,
        decimalYear: 1947.82,
        dateLabel: '26. október 1947',
        title: 'Mótmæli í Washington (HUAC)',
        subtitle: 'Barátta fyrir tjáningarfrelsi gegn nornaveiðum í Hollywood',
        category: 'life',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        panelStyle: 'light-header',
        depth: 'midground',
        scale: 0.96,
        lane: 1,
        imageKey: 'life',
        summary: 'Bogart og Bacall flugu til Washington ásamt fremstu listamönnum Hollywood til að mótmæla yfirheyrslum þingnefndar.',
        description:
          'Í október 1947 stofnuðu Humphrey Bogart, Lauren Bacall, John Huston, William Wyler, Danny Kaye og Gene Kelly samtökin Committee for the First Amendment. Þau leigðu flugvél og flugu til Washington til að mótmæla yfirheyrslum óbandarísku nefndarinnar (HUAC) yfir rithöfundum og leikstjórum í Hollywood.\n\n' +
          'Ferðin vakti gríðarlega fjölmiðlaathygli en snerist fljótt í hatramma gagnrýni þegar tímarit og íhaldssamir dálkahöfundar vændu hópinn um linkind við kommúnisma. Síðar þótti Bogart sjálfum ýmsir í hópnum hafa gengið of langt og hann birti umdeilda yfirlýsingu í Photoplay árið 1948 („I\'m No Communist“), sem hann sá síðar eftir.\n\n' +
          'Atburðurinn sýnir vel hve eldfimt andrúmsloftið í Bandaríkjunum var við upphaf kalda stríðsins.',
        role: null,
        director: null,
        costars: [],
        studio: null,
        quote: '„Við trúum á málfrelsi og sjálfstæði listamanna — án ótta.“',
        highlights: [
          'Flugu til Washington ásamt Huston, Wyler, Gene Kelly og Danny Kaye.',
          'Hluti af samtökunum Committee for the First Amendment.',
          'Markaði upphaf hins þunga andrúmslofts svarta listans í Hollywood.'
        ]
      },
      {
        id: 'sierra-madre-1948',
        year: 1948,
        month: 1,
        day: 24,
        decimalYear: 1948.06,
        dateLabel: '24. janúar 1948',
        title: 'The Treasure of the Sierra Madre',
        subtitle: '★ Lykilhlutverk IV — Gullgrafarinn Fred C. Dobbs',
        category: 'signature',
        signatureRole: true,
        oscarWinner: false,
        oscarNominee: false,
        inColor: false,
        panelStyle: 'image-top',
        depth: 'foreground',
        scale: 1.25,
        lane: 2,
        imageKey: 'sierra-madre',
        summary: 'Eitt mesta meistaraverk bandarískrar kvikmyndasögu — óttalaus túlkun á manni sem græðgin eyðileggur.',
        description:
          'Margir gagnrýnendur telja hlutverk Fred C. Dobbs í The Treasure of the Sierra Madre vera allra bestu frammistöðu Bogarts á ferlinum. Hann fórnaði allri glæsilegu hetjuímyndinni til að leika ófullkominn, ráðvilltan mann sem smám saman tapar vitinu af græðgi og ofsóknarbrjálæði í fjöllum Mexíkó.\n\n' +
          'John Huston leikstýrði af óvenjulegu vægðarleysi og réð föður sinn, Walter Huston, í hlutverk gamla gullgrafarans Howard. Tökur í Mexíkó voru krefjandi og óvenjulegar fyrir sína tíð þar sem allt var tekið utandyra við raunverulegar aðstæður.\n\n' +
          'Þótt Bogart hafi ekki hlotið Óskarstilnefningu fyrir þetta óttalausa hlutverk vann myndin þrenn Óskarsverðlaun: John Huston fyrir leikstjórn og handrit, og Walter Huston fyrir aukahlutverk — í eina skiptið í sögunni sem feðgar unnu sama kvöldið fyrir sömu mynd.',
        role: 'Fred C. Dobbs',
        director: 'John Huston',
        costars: ['Walter Huston', 'Tim Holt', 'Bruce Bennett', 'Alfonso Bedoya'],
        studio: 'Warner Bros.',
        quote: '„Gull breytir mannssálinni — og gerir hana að skrýmsli.“',
        highlights: [
          'Bogart hafnaði hégómanum til að sýna algjört siðferðishrun persónunnar.',
          'Feðgarnir John og Walter Huston unnu saman þrenn Óskarsverðlaun.',
          'Stanley Kubrick taldi þessa mynd eina sína mestu uppáhaldsmynd.'
        ]
      },
      {
        id: 'santana-1948',
        year: 1948,
        month: 5,
        day: 1,
        decimalYear: 1948.33,
        dateLabel: 'Maí 1948',
        title: 'Stofnun Santana Productions',
        subtitle: 'Sjálfstætt framleiðslufyrirtæki nefnt eftir skútunni Santönu',
        category: 'life',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        panelStyle: 'light-header',
        depth: 'midground',
        scale: 0.94,
        lane: 0,
        imageKey: 'life',
        summary: 'Bogart tók stjórnina í sínar hendur og stofnaði eigið kvikmyndafyrirtæki í dreifingu hjá Columbia.',
        description:
          'Eftir meira en áratug undir ströngum stjórnartaumum Jack Warner vildi Bogart aukið frelsi til að velja eigin handrit og samstarfsmenn. Vorið 1948 stofnaði hann fyrirtækið Santana Productions — nefnt eftir sinni kæru 55 feta seglskútu.\n\n' +
          'Samningur við Columbia Pictures tryggði dreifingu og fjármögnun. Á næstu sjö árum framleiddi Santana ýmsar athyglisverðar og óvenjulegar myndir á borð við Knock on Any Door (1949), Tokyo Joe (1949), In a Lonely Place (1950), Sirocco (1951) og Beat the Devil (1953).\n\n' +
          'Þótt fyrirtækið hafi ekki skilað risahagnaði líkt og Hollywood-blokkbusterar gaf það Bogart listrænan metnað og frelsi — og skilaði einni hans bestu mynd, In a Lonely Place.',
        role: 'Stofnandi og framleiðandi',
        director: null,
        costars: [],
        studio: 'Santana Productions',
        quote: '„Ef ég ætla að gera mistök vil ég að þau séu mín eigin.“',
        highlights: [
          'Nefnt eftir uppáhalds seglskútu Bogarts, Santönu.',
          'Samstarfssamningur um dreifingu við Columbia Pictures.',
          'Framleiddi meistaraverk á borð við In a Lonely Place (1950).'
        ]
      },
      {
        id: 'key-largo-1948',
        year: 1948,
        month: 7,
        day: 16,
        decimalYear: 1948.54,
        dateLabel: '16. júlí 1948',
        title: 'Key Largo',
        subtitle: '★ Lykilhlutverk V — Stríðshetjan Frank McCloud',
        category: 'signature',
        signatureRole: true,
        oscarWinner: false,
        oscarNominee: false,
        inColor: false,
        panelStyle: 'image-top',
        depth: 'foreground',
        scale: 1.22,
        lane: 1,
        imageKey: 'key-largo',
        summary: 'Einangrað hótel í fellibyl, ótrúlegur Edward G. Robinson og lokasamstarf Bogart og Bacall.',
        description:
          'Í fjórðu og síðustu kvikmyndinni sem Bogart og Bacall gerðu saman leikstýrði John Huston kraftmikilli sögu í Key Largo í Flórída. Bogart fer með hlutverk stríðshetjunnar Frank McCloud, sem heimsækir föður (Lionel Barrymore) og ekkju (Bacall) fallins félaga á afskekktu strandhóteli.\n\n' +
          'Skömmu síðar brýst á mikill fellibylur og hótelið fellur í hendur alræmda mafíósans Johnny Rocco, í óviðjafnanlegri túlkun Edward G. Robinson. Ógnin innan dyra reynist engu minni en stormurinn úti fyrir, og McCloud neyðist til að takast á við eigin vafa og hugrekki.\n\n' +
          'Key Largo varð lokamyndin á Warner Bros.-samningi Bogarts og skilaði Claire Trevor Óskarsverðlaunum fyrir besta aukahlutverk.',
        role: 'Frank McCloud',
        director: 'John Huston',
        costars: ['Edward G. Robinson', 'Lauren Bacall', 'Lionel Barrymore', 'Claire Trevor'],
        studio: 'Warner Bros.',
        quote: '„Einn Rocco í viðbót er einum of mikið.“',
        highlights: [
          'Fjórða og síðasta myndin sem Bogart og Bacall léku saman í.',
          'Ógleymanlegt einvígi milli Bogarts og Edward G. Robinson.',
          'Claire Trevor hlaut Óskarsverðlaun fyrir hlutverk sitt sem Gaye Dawn.'
        ]
      },
      {
        id: 'stephen-birth-1949',
        year: 1949,
        month: 1,
        day: 6,
        decimalYear: 1949.01,
        dateLabel: '6. janúar 1949',
        title: 'Sonurinn Stephen fæðist',
        subtitle: 'Bogart verður faðir í fyrsta sinn á fimmtugsaldri',
        category: 'life',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        panelStyle: 'standard',
        depth: 'background',
        scale: 0.90,
        lane: 2,
        imageKey: 'life',
        summary: 'Hinn 49 ára Bogart eignaðist sitt fyrsta barn með Lauren Bacall — Stephen Humphrey Bogart.',
        description:
          'Þann 6. janúar 1949 eignuðust Bogart og Bacall sitt fyrsta barn, drenginn Stephen Humphrey Bogart, skírðan eftir persónu Bogarts í To Have and Have Not („Steve“). Þremur árum síðar, í ágúst 1952, bættist dóttirin Leslie Howard Bogart í fjölskylduna.\n\n' +
          'Föðurhlutverkið mildaði hinn harðsoðna leikara töluvert. Hann elskaði að sigla með fjölskyldunni og eyða tíma á heimili þeirra í Holmby Hills fjarri sviðsljósinu.\n\n' +
          'Síðar varð Stephen Bogart þekktur rithöfundur og kvikmyndagerðarmaður sem varðveitti minningu og arfleifð föður síns.',
        role: null,
        director: null,
        costars: [],
        studio: null,
        quote: null,
        highlights: [
          'Stephen Humphrey Bogart fæddist í Los Angeles í janúar 1949.',
          'Skírður „Steve“ eftir persónunni í To Have and Have Not.',
          'Dóttirin Leslie Howard Bogart bættist í hópinn í ágúst 1952.'
        ]
      },
      {
        id: 'knock-on-any-door-1949',
        year: 1949,
        month: 2,
        day: 22,
        decimalYear: 1949.14,
        dateLabel: '22. febrúar 1949',
        title: 'Knock on Any Door',
        subtitle: 'Fyrsta kvikmynd Santana Productions',
        category: 'film',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        inColor: false,
        panelStyle: 'standard',
        depth: 'midground',
        scale: 0.92,
        lane: 0,
        imageKey: 'film',
        summary: 'Réttardrama undir stjórn Nicholas Ray þar sem Bogart leikur verjanda ungs afbrotamanns.',
        description:
          'Knock on Any Door var fyrsta kvikmyndin sem eigið fyrirtæki Bogarts, Santana Productions, sendi frá sér. Hann réð hinn upprennandi leikstjóra Nicholas Ray til verksins — ákvörðun sem átti eftir að borga sig ríkulega ári síðar.\n\n' +
          'Bogart fer með hlutverk lögfræðingsins Andrew Morton sem ver ungan afbrotamann (John Derek) fyrir morð. Með réttarhaldasögum leggur myndin fram beitta ádeilu á fátækt og samfélagslegar rætur afbrota.\n\n' +
          'Myndin gekk vel fjárhagslega og setti tóninn fyrir sjálfstæðan feril Bogarts á næstu árum.',
        role: 'Andrew Morton',
        director: 'Nicholas Ray',
        costars: ['John Derek', 'George Macready', 'Allene Roberts'],
        studio: 'Santana Productions / Columbia Pictures',
        quote: '„Lifa hratt, deyja ungur og skilja eftir fallegt lík.“',
        highlights: [
          'Fyrsta framleiðsla Santana Productions.',
          'Upphaf samstarfs Bogarts og leikstjórans Nicholas Ray.',
          'Átti þátt í vinsældum unga leikarans John Derek.'
        ]
      },
      {
        id: 'in-a-lonely-place-1950',
        year: 1950,
        month: 5,
        day: 17,
        decimalYear: 1950.37,
        dateLabel: '17. maí 1950',
        title: 'In a Lonely Place',
        subtitle: 'Myrkasta og einlægasta hlutverk Bogarts',
        category: 'film',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        inColor: false,
        panelStyle: 'image-top',
        depth: 'foreground',
        scale: 1.12,
        lane: 1,
        imageKey: 'film',
        summary: 'Ein sterkasta og persónulegasta frammistaða ferilsins — ofsafenginn handritshöfundur í morðrannsókn.',
        description:
          'Margir kvikmyndasagnfræðingar telja In a Lonely Place, framleidda af Santana Productions og leikstýrða af Nicholas Ray, eitt mesta vanmetna meistaraverk sinnar tíðar. Bogart fer með hlutverk Dixon Steele, hæfileikaríks en sjálfseyðandi Hollywood-handritshöfundar sem liggur undir grun um morð.\n\n' +
          'Gloria Grahame leikur nágrannakonu hans sem verður ástfangin af honum — en óttast smám saman hvað býr að baki skapofsa hans og einmanaleika. Bogart lagði eigin sál og myrku hliðar í hlutverkið, sem gerði útkomuna nánast óþægilega heiðarlega.\n\n' +
          'Með árunum hefur In a Lonely Place risið til hávegis og er í dag talin eitt mesta afrek bandarískrar kvikmyndagerðar.',
        role: 'Dixon Steele',
        director: 'Nicholas Ray',
        costars: ['Gloria Grahame', 'Frank Lovejoy', 'Carl Benton Reid'],
        studio: 'Santana Productions / Columbia Pictures',
        quote: '„Ég fæddist þegar hún kyssti mig. Ég dó þegar hún fór. Ég lifði í nokkrar vikur á meðan hún elskaði mig.“',
        highlights: [
          'Tvímælalaust mesta afrek Santana Productions.',
          'Leikstjórn Nicholas Ray og magnaður samleikur við Gloriu Grahame.',
          'Varðveitt í National Film Registry í Bandaríkjunum sem listræn þjóðargersemi.'
        ]
      },
      {
        id: 'enforcer-1951',
        year: 1951,
        month: 2,
        day: 24,
        decimalYear: 1951.15,
        dateLabel: '24. febrúar 1951',
        title: 'The Enforcer',
        subtitle: 'Saksóknari gegn skipulagðri glæpastarfsemi',
        category: 'film',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        inColor: false,
        panelStyle: 'standard',
        depth: 'midground',
        scale: 0.92,
        lane: 0,
        imageKey: 'film',
        summary: 'Bogart skipti um lið og barðist gegn leigumorðingjasamtökunum „Murder, Inc.“ sem óþreytandi saksóknari.',
        description:
          'Í hörkugóðri glæpamynd frá 1951, The Enforcer (leikstýrt af Bretaigne Windust og óskráðum Raoul Walsh), leikur Bogart héraðssaksóknarann Martin Ferguson sem þarf að leita í myrkustu kima vitnaskýrsla á einni nóttu til að fella höfuðpaur morðsamtaka.\n\n' +
          'Myndin er byggð á raunverulegum málum Murder, Inc. á fimmta áratugnum og sýnir hversu áreynslulaust Bogart breyttist úr fyrrverandi útlaga fjórða áratugarins yfir í ákveðinn málsvara laganna.\n\n' +
          'Samleikur hans við Zero Mostel og Ted de Corsia gefur myndinni ósvikinn hraða og snerpu.',
        role: 'Martin Ferguson',
        director: 'Bretaigne Windust',
        costars: ['Zero Mostel', 'Ted de Corsia', 'Everett Sloane'],
        studio: 'United States Pictures / Warner Bros.',
        quote: null,
        highlights: [
          'Byggt lauslega á raunverulegum rannsóknum á Murder, Inc.',
          'Raoul Walsh tók óskráður við hluta leikstjórnar þegar Windust veiktist.',
          'Sýndi Bogart sem hörðustu táknmynd laga og réttar.'
        ]
      },
      {
        id: 'african-queen-1951',
        year: 1951,
        month: 12,
        day: 23,
        decimalYear: 1951.98,
        dateLabel: '23. desember 1951',
        title: 'The African Queen',
        subtitle: '★ Lykilhlutverk VI — Charlie Allnut (Óskarsverðlaun)',
        category: 'signature',
        signatureRole: true,
        oscarWinner: true,
        oscarNominee: false,
        inColor: true,
        colorProcess: 'Technicolor',
        panelStyle: 'image-top',
        depth: 'foreground',
        scale: 1.28,
        lane: 2,
        imageKey: 'african-queen',
        summary: 'Ógleymanleg ævintýraferð á ánni með Katharine Hepburn sem skilaði Bogart einu Óskarsverðlaunum hans.',
        description:
          'Árið 1951 fóru Bogart, Katharine Hepburn og John Huston til Afríku — til Úganda og belgíska Kongó — til að taka upp The African Queen í Technicolor. Hinar erfiðu aðstæður á tökustað urðu goðsagnakenndar: nánast allt liðið fékk magakveisu og veikindi, en Bogart og Huston sögðust síðar hafa komist hjá veikindunum með því að drekka nær eingöngu viskí!\n\n' +
          'Í hlutverki hins óheflaða en hlýja gufubátstjóra Charlie Allnut, á móti siðvöndu trúboðskonunni Rose Sayer (Hepburn), sýndi Bogart einstaka kómík, hjartahlýju og manneskjulegan styrk. Samband þeirra á bátsferðinni í fyrri heimsstyrjöldinni er ein mesta perla kvikmyndasögunnar.\n\n' +
          'Frammistaða hans færði honum loks hin eftirsóttu Óskarsverðlaun fyrir besta leikara í aðalhlutverki.',
        role: 'Charlie Allnut',
        director: 'John Huston',
        costars: ['Katharine Hepburn', 'Robert Morley', 'Peter Bull'],
        studio: 'Horizon Pictures / United Artists',
        quote: '„Áfengislaus ferð á ánni? Nei, fröken, ég held að náttúran sé bara ekki hönnuð þannig.“',
        highlights: [
          '★ Færði Humphrey Bogart hans einu Óskarsverðlaun fyrir besta leikara.',
          'Tekið við krefjandi aðstæður á staðnum í Úganda og Kongó.',
          'Ógleymanlegt tvíeyki við hlið goðsagnarinnar Katharine Hepburn.'
        ]
      },
      {
        id: 'oscar-win-1952',
        year: 1952,
        month: 3,
        day: 20,
        decimalYear: 1952.22,
        dateLabel: '20. mars 1952',
        title: 'Óskarsverðlaunin fyrir besta leikara',
        subtitle: '24. Óskarsverðlaunahátíðin í Pantages Theatre',
        category: 'award',
        signatureRole: false,
        oscarWinner: true,
        oscarNominee: false,
        panelStyle: 'light-header',
        depth: 'foreground',
        scale: 1.12,
        lane: 0,
        imageKey: 'oscar',
        summary: 'Bogart hlaut styttuna fyrir The African Queen — á móti sterkri samkeppni frá Marlon Brando og Montgomery Clift.',
        description:
          'Þann 20. mars 1952 gekk Humphrey Bogart upp á svið í Pantages Theatre í Hollywood til að taka við sínum einu Óskarsverðlaunum fyrir túlkun sína á Charlie Allnut í The African Queen.\n\n' +
          'Keppnin það árið var ótrúlega hörð: tilnefndir voru Marlon Brando (A Streetcar Named Desire), Montgomery Clift (A Place in the Sun), Arthur Kennedy og Fredric March. Bogart, sem lengi hafði gert grín að verðlaunahátíðum Hollywood, var bersýnilega snortinn og þakkaði sérstaklega vini sínum John Huston og Katharine Hepburn.\n\n' +
          'Í ræðu sinni sagði hann með þurri fyndni að það væri löng leið úr belgíska Kongó á sviðið í Pantages Theatre — og að það væri mun skemmtilegra hér.',
        role: 'Verðlaunahafi',
        director: null,
        costars: [],
        studio: 'Academy of Motion Picture Arts and Sciences',
        quote: '„Þetta er löng leið frá belgíska Kongó upp á þetta svið.“',
        highlights: [
          'Hafði betur gegn Marlon Brando, Montgomery Clift, Arthur Kennedy og Fredric March.',
          'Þakkaði sérstaklega John Huston og Katharine Hepburn í stuttri ræðu.',
          'Einu Óskarsverðlaun Bogarts á ferlinum (tilnefndur alls þrisvar).'
        ]
      },
      {
        id: 'beat-the-devil-1953',
        year: 1953,
        month: 11,
        day: 26,
        decimalYear: 1953.90,
        dateLabel: '26. nóvember 1953',
        title: 'Beat the Devil',
        subtitle: 'Svartgáskaleg háðsádeila með John Huston og Truman Capote',
        category: 'film',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        inColor: false,
        panelStyle: 'standard',
        depth: 'midground',
        scale: 0.94,
        lane: 1,
        imageKey: 'film',
        summary: 'Skemmtileg og stórfurðuleg háðsádeila á ævintýramyndir fyrri ára, tekin upp á Ítalíu.',
        description:
          'Beat the Devil var fimmta kvikmyndin sem Bogart og John Huston gerðu saman — og um leið sú óvenjulegasta. Með óvæntri hjálp unga rithöfundarins Truman Capote, sem skrifaði handritið jafnóðum á hverjum morgni í Ravello á Ítalíu, varð myndin viljandi háðsádeila á The Maltese Falcon og allar klassísku glæpamyndirnar.\n\n' +
          'Bogart fer með hlutverk Billy Dannreuther í hópi hlægilegra svikahrappa sem leiknir eru af Robert Morley, Peter Lorre, Jennifer Jones og Ginu Lollobrigida.\n\n' +
          'Áhorfendur árið 1953 áttu erfitt með að átta sig á myndinni og hún varð fjárhagslegt tap, en síðar öðlaðist hún verðskuldaðan sess sem frumleg költ-perla.',
        role: 'Billy Dannreuther',
        director: 'John Huston',
        costars: ['Jennifer Jones', 'Gina Lollobrigida', 'Robert Morley', 'Peter Lorre'],
        studio: 'Santana Productions / Romulus Films',
        quote: '„Þetta er tímamótasaga — enginn veit um hvað hún snýst, ekki einu sinni ég.“',
        highlights: [
          'Handrit Truman Capote skrifað jafnóðum á tökustað á Amalfi-strönd.',
          'Fimmta og næstsíðasta kvikmynd þeirra Bogarts og John Huston.',
          'Költmynd sem hæðist að sígildum þræði The Maltese Falcon.'
        ]
      },
      {
        id: 'caine-mutiny-1954',
        year: 1954,
        month: 6,
        day: 24,
        decimalYear: 1954.48,
        dateLabel: '24. júní 1954',
        title: 'The Caine Mutiny',
        subtitle: 'Skipstjórinn Queeg — þriðja Óskarstilnefningin',
        category: 'film',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: true,
        inColor: true,
        colorProcess: 'Technicolor',
        panelStyle: 'image-top',
        depth: 'foreground',
        scale: 1.12,
        lane: 2,
        imageKey: 'caine-mutiny',
        summary: 'Ein sterkasta persónusköpun síðari ára — Bogart sýnir sundrung hins óstöðuga skipstjóra Queeg.',
        description:
          'Í The Caine Mutiny (1954), byggðri á Pulitzer-verðlaunasögu Herman Wouk, lék Bogart eitt sitt erfiðasta og dramatískasta hlutverk á ferlinum. Hann er Philip Francis Queeg, tortrygginn og andlega brotinn sjóhersforingi sem lendir í átökum við eigin áhöfn.\n\n' +
          'Vitnisburðaratriðið í herréttinum, þar sem Queeg leikur taugaóstyrkur við litlar stálkúlur í höndunum og brotnar niður frammi fyrir dómstólnum („Áh, jarðarberin!“), er kennt í leiklistarskólum um allan heim. Bogart náði að vekja bæði ótta og djúpa meðaumkun áhorfenda.\n\n' +
          'Myndin sló rækilega í gegn og færði Bogart hans þriðju og síðustu Óskarstilnefningu.',
        role: 'Philip Francis Queeg',
        director: 'Edward Dmytryk',
        costars: ['José Ferrer', 'Van Johnson', 'Fred MacMurray', 'Robert Francis'],
        studio: 'Stanley Kramer Productions / Columbia Pictures',
        quote: '„Áh, en jarðarberin! Ég sannaði með rúmfræðilegri nákvæmni að einhver stal jarðarberjunum.“',
        highlights: [
          'Þriðja og síðasta Óskarstilnefning Bogarts fyrir besta leikara.',
          'Réttarhaldasenan með stálkúlunum er ein frægasta sena 6. áratugarins.',
          'Ein tekjuhæsta kvikmynd ársins 1954 í Bandaríkjunum.'
        ]
      },
      {
        id: 'sabrina-1954',
        year: 1954,
        month: 9,
        day: 22,
        decimalYear: 1954.72,
        dateLabel: '22. september 1954',
        title: 'Sabrina',
        subtitle: 'Rómantísk gamanmynd Billy Wilder með Audrey Hepburn',
        category: 'film',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        inColor: false,
        panelStyle: 'standard',
        depth: 'midground',
        scale: 0.98,
        lane: 0,
        imageKey: 'sabrina',
        summary: 'Bogart skipti úr skipstjóra í stífan auðjöfur sem fellur fyrir hinni töfrandi Audrey Hepburn.',
        description:
          'Árið 1954 var eitt af glæsilegustu árum ferils Bogarts. Þegar Cary Grant hafnaði hlutverkinu í Sabrina réð leikstjórinn Billy Wilder Bogart í hlutverk eldri bróðurins Linus Larrabee, vinnualka og kaupsýslumanns sem reynir að koma í veg fyrir ástarsamband milli unga bróður síns (William Holden) og bílstjóradótturinnar Sabrinu (Audrey Hepburn).\n\n' +
          'Tökurnar voru ekki auðveldar — Bogart þoldi illa óskipulagið þegar Wilder endurskrifaði senur á síðustu stundu og var stundum stirtur við mótleikara sína. Engu að síður kom ótrúlegur sjarmi og hlýja í ljós á hvíta tjaldinu.\n\n' +
          'Sabrina varð klassísk rómantísk gamanmynd sem naut gríðarlegra vinsælda um allan heim.',
        role: 'Linus Larrabee',
        director: 'Billy Wilder',
        costars: ['Audrey Hepburn', 'William Holden', 'Walter Hampden'],
        studio: 'Paramount Pictures',
        quote: '„Það er ekkert rómantískt við peninga — nema þú hafir nóg af þeim.“',
        highlights: [
          'Eitt frægasta rómantíska gamanmyndahlutverk síðari ára Bogarts.',
          'Tók við hlutverkinu eftir að Cary Grant dró sig í hlé.',
          'Audrey Hepburn og Edith Head hlutu mikla lofgjörð (Head vann Óskar fyrir búninga).'
        ]
      },
      {
        id: 'barefoot-contessa-1954',
        year: 1954,
        month: 9,
        day: 29,
        decimalYear: 1954.74,
        dateLabel: '29. september 1954',
        title: 'The Barefoot Contessa',
        subtitle: 'Kvikmyndaleikstjórinn Harry Dawes á móti Ava Gardner',
        category: 'film',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        inColor: true,
        colorProcess: 'Technicolor',
        panelStyle: 'standard',
        depth: 'midground',
        scale: 0.94,
        lane: 1,
        imageKey: 'film',
        summary: 'Stórbrotin og beitt saga Joseph L. Mankiewicz um ljóma og blekkingar Hollywood.',
        description:
          'Aðeins viku eftir frumsýningu Sabrina mætti Bogart aftur í kvikmyndahús í The Barefoot Contessa, margslunginni sögu eftir leikstjórann Joseph L. Mankiewicz. Hann fer með hlutverk sögumannsins og leikstjórans Harry Dawes, sem uppgötvar spænsku danskonuna Mariu Vargas (Ava Gardner) og gerir hana að stjörnu í Hollywood.\n\n' +
          'Harry Dawes er hlýr, gáfaður og varkár áhorfandi að heimi sem eyðileggur drauma. Persónan var sérstaklega skrifuð með rödd og reynslu Bogarts í huga.\n\n' +
          'Myndin var tekin upp í lit á Ítalíu og færði Edmond O\'Brien Óskarsverðlaun fyrir besta aukahlutverk.',
        role: 'Harry Dawes',
        director: 'Joseph L. Mankiewicz',
        costars: ['Ava Gardner', 'Edmond O\'Brien', 'Marius Goring'],
        studio: 'Figaro Inc. / United Artists',
        quote: '„Lífið skrifar stundum lélegri sögur en Hollywood.“',
        highlights: [
          'Þriðja stórmynd Bogarts árið 1954 á eftir The Caine Mutiny og Sabrina.',
          'Samvinna við snilldarhandritshöfundinn Joseph L. Mankiewicz.',
          'Edmond O\'Brien hlaut Óskarsverðlaun fyrir besta aukahlutverk.'
        ]
      },
      {
        id: 'were-no-angels-1955',
        year: 1955,
        month: 7,
        day: 7,
        decimalYear: 1955.52,
        dateLabel: '7. júlí 1955',
        title: "We're No Angels",
        subtitle: 'Létt jólagamanmynd í lit með Michael Curtiz',
        category: 'film',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        inColor: true,
        colorProcess: 'VistaVision / Technicolor',
        panelStyle: 'standard',
        depth: 'midground',
        scale: 0.94,
        lane: 0,
        imageKey: 'film',
        summary: 'Skemmtileg gamanmynd í VistaVision og Technicolor þar sem þrír strokufangar á Djöflaeyju gerast hálfgerðir verndarenglar.',
        description:
          'We\'re No Angels (1955) leiddi Humphrey Bogart saman á ný við leikstjórann Michael Curtiz í hlýlegri og kaldhæðinni gamanmynd sem tekin var upp í breiðtjaldsforminu VistaVision og glæsilegum Technicolor. Myndin byggist á leikritinu My Three Angels og gerist á Djöflaeyju í Frönsku Gvæjana um jólaleytið árið 1895.\n\n' +
          'Bogart fer með hlutverk hins útsjónarsama reikningssvikara Joseph, en félagar hans í flóttanum eru leiknir af Peter Ustinov og Aldo Ray. Þegar þeir leita skjóls í lítilli verslun Ducotel-fjölskyldunnar (Joan Bennett og Leo G. Carroll) ákveða þeir að bjarga henni undan kaldrifjuðum frænda (Basil Rathbone) — með dyggri aðstoð eiturormsins Adolphe.\n\n' +
          'Hlutverkið sýndi sjaldséða, létta gamanhlið Bogarts í litríkri jólapakkningu.',
        role: 'Joseph',
        director: 'Michael Curtiz',
        costars: ['Peter Ustinov', 'Aldo Ray', 'Joan Bennett', 'Basil Rathbone'],
        studio: 'Paramount Pictures',
        quote: '„Við erum engir englar — en stundum þarf maður að láta gott af sér leiða.“',
        highlights: [
          'Ein af fimm litmyndum Humphrey Bogart — tekin í VistaVision og Technicolor.',
          'Endurfundir Bogarts við leikstjórann Michael Curtiz (Casablanca).',
          'Sjaldséð og vel heppnuð gamanmyndarulla á lokaskeiði ferilsins.'
        ]
      },
      {
        id: 'left-hand-of-god-1955',
        year: 1955,
        month: 9,
        day: 21,
        decimalYear: 1955.72,
        dateLabel: '21. september 1955',
        title: 'The Left Hand of God',
        subtitle: 'Ævintýradrama í lit í Kína á móti Gene Tierney',
        category: 'film',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        inColor: true,
        colorProcess: 'CinemaScope / DeLuxe Color',
        panelStyle: 'standard',
        depth: 'midground',
        scale: 0.94,
        lane: 1,
        imageKey: 'film',
        summary: 'Flugmaður á flótta dulbýr sig sem prest í afskekktu trúboði í Kína — fimmta og síðasta litmynd Bogarts.',
        description:
          'Í The Left Hand of God (1955), leikstýrðri af Edward Dmytryk í kjölfar velgengni The Caine Mutiny, birtist Bogart í sinni fimmtu og síðustu litmynd — að þessu sinni í breiðtjaldinu CinemaScope og DeLuxe Color. Sagan gerist í Kína árið 1947 og fylgir bandaríska flugmanninum Jim Carmody, sem flýr grimman stríðsherra (Lee J. Cobb) með því að klæðast prestaklæðum látins trúboða.\n\n' +
          'Á afskekktu sjúkrahúsi trúboðsins verður hann ástfanginn af hjúkrunarkonunni Anne Scott (Gene Tierney) og þarf smám saman að takast á við samvisku sína þegar hlutverkið reynist dýpra en hann ætlaði sér.\n\n' +
          'Á tökustað sýndi Bogart einstaka hlýju og þolinmæði gagnvart Gene Tierney, sem átti við alvarleg andleg veikindi að stríða á þessum tíma, og hjálpaði henni að ljúka myndinni.',
        role: 'Jim Carmody',
        director: 'Edward Dmytryk',
        costars: ['Gene Tierney', 'Lee J. Cobb', 'Agnes Moorehead'],
        studio: '20th Century-Fox',
        quote: null,
        highlights: [
          'Fimmta og síðasta litmynd Bogarts (CinemaScope / DeLuxe Color).',
          'Annað samstarf Bogarts við leikstjórann Edward Dmytryk á eftir The Caine Mutiny.',
          'Þekkt fyrir sérstakan stuðning Bogarts við mótleikkonu sína Gene Tierney á tökustað.'
        ]
      },
      {
        id: 'desperate-hours-1955',
        year: 1955,
        month: 10,
        day: 5,
        decimalYear: 1955.76,
        dateLabel: '5. október 1955',
        title: 'The Desperate Hours',
        subtitle: 'Síðasta endurkoma harðsvíraða útlagans',
        category: 'film',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        inColor: false,
        panelStyle: 'standard',
        depth: 'midground',
        scale: 0.94,
        lane: 2,
        imageKey: 'film',
        summary: 'Bogart sneri aftur í rætur sínar undir stjórn William Wyler sem miskunnarlaus strokufangi í úthverfi.',
        description:
          'Átján árum eftir Dead End leikstýrði William Wyler Bogart á ný í spennumyndinni The Desperate Hours. Bogart fer með hlutverk strokufangans Glenn Griffin, sem brýst ásamt tveimur samverkamönnum inn á heimili venjulegrar fjölskyldu í úthverfi til að fela sig.\n\n' +
          'Skarpt andlit og ógnandi ró hans mætti stilltri staðfestu Fredric March sem leikur fjölskylduföðurinn. Hlutverkið var eins og lokaóður við Duke Mantee í upphafi ferilsins.\n\n' +
          'Þetta var fyrsta svart-hvíta myndin sem Paramount tók upp í breiðtjaldsforminu VistaVision.',
        role: 'Glenn Griffin',
        director: 'William Wyler',
        costars: ['Fredric March', 'Arthur Kennedy', 'Martha Scott', 'Dewey Martin'],
        studio: 'Paramount Pictures',
        quote: null,
        highlights: [
          'Endurfundir Bogarts við leikstjórann William Wyler frá Dead End (1937).',
          'Síðasta hlutverk hans sem sígildur ófyrirleitinn glæpamaður.',
          'Mögnuð spenna og sálfræðilegt einvígi milli Bogarts og Fredric March.'
        ]
      },
      {
        id: 'harder-they-fall-1956',
        year: 1956,
        month: 5,
        day: 9,
        decimalYear: 1956.35,
        dateLabel: '9. maí 1956',
        title: 'The Harder They Fall',
        subtitle: 'Lokahlutverkið — siðferðilegur uppgjörsdagur í hnefaleikaheiminum',
        category: 'film',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        inColor: false,
        panelStyle: 'image-top',
        depth: 'foreground',
        scale: 1.06,
        lane: 0,
        imageKey: 'harder-they-fall',
        summary: 'Sársaukafull og bitur ádeila á spillingu í atvinnuhnefaleikum — síðasta kvikmynd Humphrey Bogart.',
        description:
          'Í sinni 75. og síðustu kvikmynd lék Bogart blaðamanninn Eddie Willis, sem ræður sig í vinnu hjá spilltum hnefaleikakynni (Rod Steiger) til að byggja upp ímynd stórvaxins argentínsks hnefaleikara með fölsuðum bardögum.\n\n' +
          'Bogart var orðinn alvarlega veikur á meðan á tökum stóð og sást það greinilega á þreytu hans og rödd — sem gerði túlkun hans á brotnum manni sem finnur loks samvisku sína enn sterkari. Myndin er byggð á sögu Budd Schulberg og varð ein hvassasta ádeila sinnar tíðar á spillingu í íþróttum.\n\n' +
          'Lokaorð hans í kvikmyndinni voru hljóðlát en áhrifarík kveðja til áhorfenda um heim allan.',
        role: 'Eddie Willis',
        director: 'Mark Robson',
        costars: ['Rod Steiger', 'Jan Sterling', 'Mike Lane', 'Max Baer'],
        studio: 'Columbia Pictures',
        quote: '„Í hnefaleikum snýst þetta ekki um manninn — heldur peningana.“',
        highlights: [
          '75. og síðasta kvikmynd Humphrey Bogart á ferlinum.',
          'Ein sterkasta samfélagsádeila 6. áratugarins.',
          'Kraftmikill samleikur við hinn unga Rod Steiger.'
        ]
      },
      {
        id: 'death-1957',
        year: 1957,
        month: 1,
        day: 14,
        decimalYear: 1957.04,
        dateLabel: '14. janúar 1957',
        title: 'Andlát í Holmby Hills',
        subtitle: 'Kvikmyndagoðsögnin fellur frá 57 ára gömul',
        category: 'life',
        signatureRole: false,
        oscarWinner: false,
        oscarNominee: false,
        panelStyle: 'portrait',
        depth: 'foreground',
        scale: 1.12,
        lane: 1,
        imageKey: 'bogart-portrait',
        summary: 'Eftir harða baráttu við krabbamein lést Bogart á heimili sínu í Los Angeles — en arfleifð hans lifir að eilífu.',
        description:
          'Eftir að hafa greinst með vélindakrabbamein vorið 1956 gekkst Bogart undir erfiða skurðaðgerð en hélt áfram að taka á móti nánustu vinum sínum — Katharine Hepburn, Spencer Tracy, Frank Sinatra, John Huston og David Niven — heima hjá sér allt fram á síðustu daga.\n\n' +
          'Þann 14. janúar 1957 lést Humphrey Bogart í svefni á heimili þeirra Lauren Bacall í Holmby Hills, aðeins 57 ára að aldri. Útförin fór fram í All Saints\' Episcopal Church í Beverly Hills þar sem John Huston flutti ógleymanlega minningarræðu.\n\n' +
          'Arfleifð hans hefur aðeins vaxið með áratugunum. Árið 1999 útnefndi Bandaríska kvikmyndastofnunin (AFI) Humphrey Bogart mestu karlkyns kvikmyndastjörnu allra tíma.',
        role: null,
        director: null,
        costars: [],
        studio: null,
        quote: '„Hann var algjörlega óbætanlegur — það verður aldrei til annar eins.“ — John Huston',
        highlights: [
          'Lést 57 ára gamall í Los Angeles þann 14. janúar 1957.',
          'Vinur hans John Huston flutti minningarræðuna í útförinni.',
          'Valinn mesta karlkyns kvikmyndagoðsögn allra tíma af AFI árið 1999.'
        ]
      }
    ],

    worldEvents: [
      {
        id: 'world-wright-brothers-1903',
        year: 1903,
        decimalYear: 1903.96,
        dateLabel: '17. desember 1903',
        eraTag: 'Tækni & framfarir',
        title: 'Fyrsta flug Wright-bræðra',
        shortTitle: 'Wright-bræður fljúga',
        summary: 'Orville og Wilbur Wright framkvæma fyrsta stýrða vélflugið við Kitty Hawk og opna öld flugs og hraða.',
        description:
          'Þann 17. desember 1903 tókst bræðrunum Orville og Wilbur Wright að hefja vélknúna flugvél sína, Wright Flyer, á loft við sandöldurnar í Kitty Hawk í Norður-Karólínu. Fyrsta flugið varði aðeins í tólf sekúndur og náði 36 metrum, en síðar um daginn flaug Wilbur rúma 260 metra.\n\n' +
          'Þetta augnablik markaði upphaf nútímasamgangna og lagði grunn að bæði alþjóðlegri menningu 20. aldar og þeim herflugvélum sem áttu eftir að umbylta styrjöldum næstu áratuga.',
        bogartConnection:
          'Humphrey Bogart fæddist aðeins fjórum árum áður en Wright-bræður hófu sig til flugs. Sú tæknibylting sem fylgdi fluginu — flugsamgöngur milli New York og Hollywood, flugvöllurinn í lok Casablanca og flugstundin til Washington árið 1947 — mótaði bæði ævi hans og táknheim kvikmynda hans.'
      },
      {
        id: 'world-ww1-starts-1914',
        year: 1914,
        decimalYear: 1914.57,
        dateLabel: 'Júlí 1914',
        eraTag: 'Stríð & umbrot',
        title: 'Fyrri heimsstyrjöldin hefst',
        shortTitle: 'Fyrri heimsstyrjöld',
        summary: 'Morðið í Sarajevo hrindir af stað fyrstu alheimsstyrjöldinni og kollvarpar gömlu heimsveldum Evrópu.',
        description:
          'Eftir morðið á Frans Ferdinand erkihertoga í Sarajevo í júní 1914 brast á flókin keðja bandalaga sem leiddi til þess að stórveldi Evrópu fóru í stríð hvert gegn öðru sumarið 1914. Skotgrafahernaður, vélbyssur og eiturgas gerðu átökin grimmilegri en mannkynið hafði nokkru sinni kynnst.\n\n' +
          'Styrjöldin stóð yfir til nóvember 1918, kostaði milljónir mannslífa og eyðilagði trú margra á hefðbundnum yfirvöldum og samfélagslegum stöðugleika.',
        bogartConnection:
          'Þegar stríðið hófst var Bogart fjórtán ára skólastrákur. Þátttaka Bandaríkjanna árið 1917 og síðar herþjónusta hans sjálfs í bandaríska sjóhernum árið 1918 sleit hann frá vernduðu uppeldi sínu á Manhattan og jók á tortryggna og jarðbundna heimsmynd hans.'
      },
      {
        id: 'world-russian-revolution-1917',
        year: 1917,
        decimalYear: 1917.85,
        dateLabel: 'Október–nóvember 1917',
        eraTag: 'Pólitísk tímamót',
        title: 'Rússneska byltingin',
        shortTitle: 'Rússneska byltingin',
        summary: 'Fall keisaradæmisins og valdataka bolsévika — rætur kalda stríðsins og „rauðu hræðslunnar“.',
        description:
          'Árið 1917 skóku tvær byltingar rússneska heimsveldið. Í febrúarbyltingunni hrökklaðist Nikulás II keisari frá völdum eftir stríðsþreytu, hungur og verkföll. Í októberbyltingunni (í nóvember samkvæmt gregoríska tímatalinu) náðu bolsévikar undir forystu Vladimírs Leníns völdum, drógu Rússland út úr fyrri heimsstyrjöldinni og lögðu í kjölfar blóðugrar borgarastyrjaldar grunninn að stofnun Sovétríkjanna árið 1922.\n\n' +
          'Tilurð fyrsta kommúnistaríkis heims skipti 20. öldinni í tvær andstæðar fylkingar. Hugmyndafræðilega spennan sem kviknaði árið 1917 leiddi strax til „fyrstu rauðu hræðslunnar“ í Bandaríkjunum árin 1919–1920 og átti þremur áratugum síðar eftir að blossa upp sem kalda stríðið og hin grimma nornaveiði McCarthy-tímans.',
        bogartConnection:
          'Þótt Bogart hafi verið átján ára á leið í sjóherinn þegar byltingin varð, náði skuggi ársins 1917 beint inn í Hollywood-feril hans þrjátíu árum síðar. Sá langvinni ótti við kommúnisma sem spratt af rússnesku byltingunni og stofnun Sovétríkjanna var rótin að yfirheyrslum HUAC árið 1947 — einmitt þeirri aðför að tjáningarfrelsi sem Bogart og Bacall flugu til Washington til að mótmæla.'
      },
      {
        id: 'world-armistice-flu-1918',
        year: 1918,
        decimalYear: 1918.86,
        dateLabel: 'Nóvember 1918',
        eraTag: 'Stríð & umbrot',
        title: 'Vopnahlé & spænska veikin',
        shortTitle: 'Vopnahlé & veikin',
        summary: 'Fyrri heimsstyrjöldinni lýkur en skæður heimsfaraldur spænsku veikinnar herjar á stríðshrjáðan heim.',
        description:
          'Þann 11. nóvember 1918 var undirritað vopnahlé í járnbrautarvagni í Compiègne-skógi í Frakklandi og lauk þar með fyrri heimsstyrjöldinni. Heimurinn fagnaði loks friði, en á sama tíma reið yfir einn mannskæðasti inflúensufaraldur sögunnar — spænska veikin — sem kostaði tugmilljónir manna lífið á árunum 1918–1919.\n\n' +
          'Samspil stríðs, farsóttar og byltinga mótaði djúpt efasemdarandann í menningu þriðja áratugarins og skapaði þá kynslóð sem Gertrude Stein kallaði „týndu kynslóðina“.',
        bogartConnection:
          'Bogart var um borð í herflutningaskipinu USS Leviathan þegar vopnahléið var undirritað haustið 1918 og hélt áfram að sigla hermenn heim fram á mitt ár 1919. Reynsla hans af stríðslokum og heimkomunni til New York opnaði leiðina að leikhúsinu á Broadway ári síðar.'
      },
      {
        id: 'world-prohibition-1920',
        year: 1920,
        decimalYear: 1920.05,
        dateLabel: 'Janúar 1920',
        eraTag: 'Samfélag & menning',
        title: 'Bannárin hefjast í Bandaríkjunum',
        shortTitle: 'Bannárin hefjast',
        summary: 'Átjánda viðbótin við stjórnarskrána bannar sölu og dreifingu áfengis — og glæpahringir eflast.',
        description:
          'Þann 17. janúar 1920 tóku áfengisbannlögin (Volstead Act) gildi í Bandaríkjunum. Markmiðið var að uppræta drykkjuskap og ofbeldi, en áhrifin urðu að miklu leyti þveröfug: leyniknærur (speakeasies) spruttu upp um allar borgir og skipulögð glæpastarfsemi græddi ótrúlegar fjárhæðir á smygli og ólöglegri framleiðslu.\n\n' +
          'Bannárin stóðu til desember 1933 og settu óafmáanlegan svip á bandaríska dægurmenningu, djassöldina og glæpamyndir Hollywood.',
        bogartConnection:
          'Án bannáranna hefði glæpamyndabylgja Warner Bros. á fjórða áratugnum aldrei orðið til í sömu mynd. Bogart gerði sér mat úr þessu andrúmslofti í sígildum myndum eins og The Roaring Twenties (1939) og Angels with Dirty Faces (1938), þar sem stríðsheimamenn urðu að smyglurum og mafíósum.'
      },
      {
        id: 'world-talkies-1927',
        year: 1927,
        decimalYear: 1927.76,
        dateLabel: 'Október 1927',
        eraTag: 'Kvikmyndasaga',
        title: 'Talmyndirnar slá í gegn',
        shortTitle: 'Talmyndirnar (1927)',
        summary: 'Frumsýning The Jazz Singer bindur enda á gullöld þöglu myndanna og kallar á sviðsleikara.',
        description:
          'Þegar Warner Bros. frumsýndi The Jazz Singer með Al Jolson þann 6. október 1927 — með samstilltu tali og söng — breyttist kvikmyndaiðnaðurinn á einni nóttu. Þöglu kvikmyndirnar viku hratt fyrir talmyndum á árunum 1928–1930, sem olli því að stjörnur án þjálfaðrar raddar hurfu af tjaldinu.\n\n' +
          'Stúdíóin í Hollywood leituðu tafarlaust til Broadway eftir leikurum sem kunnu að tala snöggt, skýrt og með réttri hrynjandi í dramatískum samtölum.',
        bogartConnection:
          'Talmyndabyltingin var beinlínis lykillinn að Hollywood-ferli Bogarts. Hæfni hans til að skila hröðum, skörpum og kaldhæðnum Broadway-samtölum gerði hann ómetanlegan í hljóðmyndum — allt frá Up the River (1930) til óviðjafnanlegra línna hans í The Maltese Falcon og Casablanca.'
      },
      {
        id: 'world-wall-street-crash-1929',
        year: 1929,
        decimalYear: 1929.82,
        dateLabel: 'Október 1929',
        eraTag: 'Efnahagur & samfélag',
        title: 'Hrunið á Wall Street',
        shortTitle: 'Hrunið á Wall Street',
        summary: 'Hlutabréfamarkaðurinn hrynur á „svarta þriðjudeginum“ og hrindir af stað kreppunni miklu.',
        description:
          'Eftir áralanga spákaupmennsku og ofurtrú á endalausum vexti sprakk bólan á Wall Street í október 1929. Á nokkrum dögum gufuðu upp tugir milljarða dollara, bankar féllu hver af öðrum og milljónir Bandaríkjamanna misstu ævisparnað sinn og atvinnu.\n\n' +
          'Kreppan breiddist hratt út um allan heim og skapaði djúpa tortryggni gagnvart auðmönnum og stjórnvöldum á sama tíma og hún opnaði glufu fyrir öfgastefnur í Evrópu.',
        bogartConnection:
          'Efnahagshrunið dró verulega úr leikhússtarfsemi á Broadway, sem knúði Bogart til að taka tilboðum í Hollywood árið 1930. Jafnframt skóp kreppan kaldranalegan og raunsæjan tón Warner Bros.-mynda eins og Dead End (1937), þar sem Bogart túlkaði brotnar rætur fátækrahverfanna.'
      },
      {
        id: 'world-depression-nazism-1933',
        year: 1933,
        decimalYear: 1933.17,
        dateLabel: 'Janúar–mars 1933',
        eraTag: 'Pólitísk tímamót',
        title: 'Kreppan mikla & uppgangur nasisma',
        shortTitle: 'Kreppan & nasisminn',
        summary: 'Roosevelt tekur við embætti í Bandaríkjunum á sama tíma og Hitler kemst til valda í Þýskalandi.',
        description:
          'Í upphafi árs 1933 náði atvinnuleysi og efnahagsleg örvænting hámarki á Vesturlöndum. Í janúar var Adolf Hitler skipaður kanslari Þýskalands og á örfáum vikum afnam nasistaflokkurinn lýðræðið og hóf ofsóknir gegn andstæðingum og gyðingum.\n\n' +
          'Tveimur mánuðum síðar tók Franklin D. Roosevelt við forsetaembættinu í Bandaríkjunum og kynnti New Deal-stefnu sína. Á næstu árum flýðu þúsundir evrópskra rithöfunda, leikara og leikstjóra til Hollywood undan nasismanum.',
        bogartConnection:
          'Flóttamennirnir frá Þýskalandi og Austurríki settu ómetanlegan svip á bestu myndir Bogarts. Í Casablanca (1942) voru leikstjórinn Michael Curtiz, Conrad Veidt, Peter Lorre og fjölmargir aukaleikarar einmitt evrópskir innflytjendur og flóttamenn — sem gaf sögunni ósvikna tilfinningalega dýpt.'
      },
      {
        id: 'world-ww2-starts-1939',
        year: 1939,
        decimalYear: 1939.67,
        dateLabel: '1. september 1939',
        eraTag: 'Stríð & umbrot',
        title: 'Síðari heimsstyrjöldin hefst',
        shortTitle: 'Síðari heimsstyrjöld',
        summary: 'Innrás Þjóðverja í Pólland hrindir af stað mannskæðustu styrjöld mannkynssögunnar.',
        description:
          'Þann 1. september 1939 réðst Þýskaland nasista inn í Pólland og tveimur dögum síðar lýstu Bretland og Frakkland yfir stríði. Á næstu tveimur árum féll stór hluti Evrópu í hendur öxulveldanna áður en Bandaríkin drógust formlega inn í átökin.\n\n' +
          'Styrjöldin gjörbreytti einnig hlutverki Hollywood: kvikmyndaverin urðu virk tæki til að hvetja almenning, styðja bandamenn og fjalla um siðferðilega ábyrgð einstaklingsins gagnvart einræði.',
        bogartConnection:
          'Þetta sama ár var Bogart á barmi þess að verða stórstjarna með The Roaring Twenties (1939). Á næstu tveimur árum breytti stríðið ásýnd persónanna sem honum voru falin — kaldhæðni hans snerist úr ósvífnum glæpamanni yfir í hlutlausan einstakling sem að lokum velur að berjast gegn nasismanum.'
      },
      {
        id: 'world-pearl-harbor-1941',
        year: 1941,
        decimalYear: 1941.93,
        dateLabel: '7. desember 1941',
        eraTag: 'Stríð & umbrot',
        title: 'Árásin á Pearl Harbor',
        shortTitle: 'Pearl Harbor',
        summary: 'Óvænt árás Japana á flotastöð Bandaríkjanna á Hawaii dregur þjóðina inn í síðari heimsstyrjöldina.',
        description:
          'Að morgni sunnudagsins 7. desember 1941 réðust japanskar orrustuflugvélar á bandaríska Kyrrahafsflotann við Pearl Harbor á Oahu. Rúmir tvö þúsund Bandaríkjamenn létu lífið og daginn eftir lýsti þingið yfir stríði gegn Japan — og skömmu síðar Þýskalandi og Ítalíu.\n\n' +
          'Árásin batt enda á einangrunarhyggju Bandaríkjanna og gjörbreytti bæði efnahagslífi, daglegu lífi og kvikmyndaframleiðslu þjóðarinnar á svipstundu.',
        bogartConnection:
          'Pearl Harbor gerðist aðeins tveimur mánuðum eftir frumsýningu The Maltese Falcon og ári áður en Casablanca kom í bíó. Einangrunarhyggja Rick Blaine — „Ég sting ekki út hálsinum fyrir neinn“ — endurspeglaði tilfinningu Bandaríkjanna fyrir árásina, og fórnfýsi hans í lokin talaði beint til þjóðar sem var nýkomin í stríð.'
      },
      {
        id: 'world-ww2-ends-un-1945',
        year: 1945,
        decimalYear: 1945.62,
        dateLabel: 'Ágúst–október 1945',
        eraTag: 'Pólitísk tímamót',
        title: 'Lok síðari heimsstyrjaldar & SÞ',
        shortTitle: 'Stríðslok & SÞ',
        summary: 'Þýskaland og Japan gefast upp eftir kjarnorkuárásirnar og Sameinuðu þjóðirnar eru stofnaðar.',
        description:
          'Stríðinu í Evrópu lauk í maí 1945 og í kjölfar kjarnorkuárásanna á Hiroshima og Nagasaki í ágúst gafst Japan upp í september. Í október 1945 tók stofnskrá Sameinuðu þjóðanna gildi í þeirri von að koma í veg fyrir aðra alheimsstyrjöld.\n\n' +
          'Þrátt fyrir sigurinn skilaði stríðið eftir sig tortryggni milli vesturveldanna og Sovétríkjanna, auk djúprar þreytu og efasemda meðal heimkomina hermanna um hið nýja samfélag.',
        bogartConnection:
          'Árið 1945 giftist Bogart Lauren Bacall í maí — sama mánuð og stríðinu í Evrópu lauk. Heimkoma sárra, tortrygginna hermanna mótaði síðan beint eftirstríðsárin í film noir-myndum hans, einkum The Big Sleep (1946) og hlutverk stríðshetjunnar Frank McCloud í Key Largo (1948).'
      },
      {
        id: 'world-cold-war-huac-1947',
        year: 1947,
        decimalYear: 1947.20,
        dateLabel: 'Mars–október 1947',
        eraTag: 'Pólitísk tímamót',
        title: 'Kalda stríðið & „rauða hræðslan“ (HUAC)',
        shortTitle: 'Kalda stríðið & HUAC',
        summary: 'Truman-kenningin markar upphaf kalda stríðsins og rannsóknir HUAC á Hollywood leiða til svarta listans.',
        description:
          'Í mars 1947 kynnti Harry S. Truman forseti Truman-kenninguna til að sporna gegn útbreiðslu Sovétríkjanna — beina arfleifð hugmyndafræðilega klofningsins frá rússnesku byltingunni árið 1917. Svo kölluð „önnur rauða hræðsla“ greip um sig í Bandaríkjunum og á haustmánuðum sama árs kallaði óbandaríska þingnefndin (HUAC) rithöfunda og leikstjóra í Hollywood fyrir sig í yfirheyrslur.\n\n' +
          'Þótt áhyggjurnar byggðust oft á ótta og tortryggni leiddi þessi aðför til svarta listans í Hollywood, þar sem fjölmargir listamenn misstu vinnu sína og orðspor á komandi árum.',
        bogartConnection:
          'Í október 1947 stofnaði Bogart ásamt Lauren Bacall, John Huston og William Wyler samtökin Committee for the First Amendment og flaug til Washington til að mótmæla HUAC. Þessi djarfa afstaða varð eitt umtalaðasta pólitíska augnablik ævi hans og sýndi beint hvernig rætur ársins 1917 náðu alla leið inn á tökustaði Hollywood.'
      },
      {
        id: 'world-korea-tv-1950',
        year: 1950,
        decimalYear: 1950.48,
        dateLabel: 'Júní 1950',
        eraTag: 'Stríð & fjölmiðlar',
        title: 'Kóreustríðið & sjónvarpsbyltingin',
        shortTitle: 'Kóreustríðið & TV',
        summary: 'Kalda stríðið verður blóðug átök í Kóreu á sama tíma og sjónvarp tekur yfir bandarísk heimili.',
        description:
          'Í júní 1950 réðst Norður-Kórea inn í Suður-Kóreu og hrinti af stað fyrstu stóru vopnuðu átökum kalda stríðsins, með þátttöku Bandaríkjanna og Sameinuðu þjóðanna til 1953. Spennan jókst jafnframt innanlands í Bandaríkjunum á hátindi McCarthy-tímabilsins.\n\n' +
          'Á sama tíma fjölgaði sjónvarpstækjum í bandarískum stofum úr fáeinum milljónum upp í meira en helming allra heimila. Kvikmyndaverin í Hollywood svöruðu ógninni með breiðtjaldstækni (CinemaScope, VistaVision) og stóraukinni áherslu á litmyndir.',
        bogartConnection:
          'Sjónvarpsbyltingin og samdráttur stóru kvikmyndaveranna ýttu beint á umskiptin á síðari hluta ferils Bogarts: fleiri sjálfstæðar myndir hjá Santana Productions eins og In a Lonely Place (1950), breiðtjald í VistaVision og CinemaScope, og loks litmyndirnar frá The African Queen (1951) til The Left Hand of God (1955).'
      },
      {
        id: 'world-civil-rights-space-1955',
        year: 1955,
        decimalYear: 1955.92,
        dateLabel: 'Desember 1955',
        eraTag: 'Samfélag & framtíð',
        title: 'Mannréttindabaráttan & aðdragandi geimaldar',
        shortTitle: 'Mannréttindi & geimöld',
        summary: 'Strætisvagnasniðgangan í Montgomery markar nýja baráttuöld rétt fyrir komu geimaldarinnar.',
        description:
          'Þann 1. desember 1955 neitaði Rosa Parks að standa upp fyrir hvítum farþega í strætisvagni í Montgomery í Alabama. Atvikið hrinti af stað strætisvagnasniðgöngunni sem leiddi unga prestinn Martin Luther King Jr. fram á sjónarsviðið og markaði upphaf nútíma mannréttindabaráttu í Bandaríkjunum.\n\n' +
          'Á sama ári hófst opinbert kapphlaup Bandaríkjanna og Sovétríkjanna um gervihnetti og geimferðir — innan við tveimur árum síðar skutu Sovétríkin Spútnik I á loft og ný öld rann upp.',
        bogartConnection:
          'Árið 1955 átti Bogart eitt sitt afkastamesta lokatímabil með þrjár ólíkar myndir — We\'re No Angels, The Left Hand of God og The Desperate Hours. Hann féll frá í janúar 1957, níu mánuðum fyrir Spútnik: sem eins konar lokaímynd síðustu gullaldarinnar áður en heimurinn steig endanlega inn í sjónvarps- og geimöldina.'
      }
    ]
  };
})();
