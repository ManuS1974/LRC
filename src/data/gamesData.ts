export interface SurgeonRound {
  id: string;
  tokens: string[];
  redundantIndices: number[];
  healthyResult: string;
  funnyDiagnosis: string;
  categoryLabel: string;
}

export interface ComicPearlRound {
  id: string;
  headline: string;
  isComicPearl: boolean;
  choices?: string[];
  correctChoiceIdx?: number;
  explanation: string;
}

export interface AlchemistRound {
  id: string;
  sentenceBefore: string;
  sentenceAfter: string;
  options: [string, string];
  correctIndex: 0 | 1;
  wrongTease: string;
  correctNote: string;
  visualPair:
    | 'peanut-spider'
    | 'wheel-bag'
    | 'atom-brain'
    | 'kidney-nerve'
    | 'ashtray-fish'
    | 'binoculars'
    | 'meatball'
    | 'court'
    | 'candy'
    | 'lawyer';
}

export interface CultismRound {
  id: string;
  pompousSentence: string;
  highlightedSnobbery: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  explanation: string;
}

export const SURGEON_ROUNDS: SurgeonRound[] = [
  {
    id: 'surg-1',
    tokens: ['trupurile', 'neînsuflețite', 'ale', 'cadavrelor', 'celor', 'decedați'],
    redundantIndices: [0, 1, 4, 5],
    healthyResult: 'cadavrele (sau: trupurile neînsuflețite ale celor decedați)',
    funnyDiagnosis:
      'Ați eliminat un pleonasm triplu. Substantivul „cadavru” denumește deja un trup neînsuflețit al unei persoane decedate, astfel încât reluările devin redundante.',
    categoryLabel: 'Pleonasm triplu',
  },
  {
    id: 'surg-2',
    tokens: ['am', 'comandat', 'roșii', 'pomodoro'],
    redundantIndices: [3],
    healthyResult: 'am comandat roșii',
    funnyDiagnosis:
      'În limba italiană, „pomodoro” înseamnă chiar „roșie”, ceea ce face alăturarea celor doi termeni pleonastică.',
    categoryLabel: 'Pleonasm bilingv',
  },
  {
    id: 'surg-3',
    tokens: ['un', 'fresh', 'proaspăt', 'de', 'portocale'],
    redundantIndices: [2],
    healthyResult: 'un suc proaspăt (sau: un fresh) de portocale',
    funnyDiagnosis:
      'Împrumutul „fresh” înseamnă deja „proaspăt”, astfel încât alăturarea adjectivului „proaspăt” este redundantă.',
    categoryLabel: 'Pleonasm bilingv',
  },
  {
    id: 'surg-4',
    tokens: ['un', 'rizoto', 'de', 'orez', 'cu', 'ciuperci'],
    redundantIndices: [2, 3],
    healthyResult: 'un rizoto cu ciuperci',
    funnyDiagnosis:
      'Termenul „rizoto” denumește un preparat pe bază de orez; precizarea „de orez” este inutilă.',
    categoryLabel: 'Pleonasm culinar',
  },
  {
    id: 'surg-5',
    tokens: ['șuncă', 'prosciutto', 'pe', 'felie'],
    redundantIndices: [1],
    healthyResult: 'șuncă pe felie (sau: prosciutto pe felie)',
    funnyDiagnosis:
      'Cuvântul italian „prosciutto” înseamnă „șuncă”, deci alăturarea ambilor termeni formează un pleonasm.',
    categoryLabel: 'Pleonasm culinar',
  },
  {
    id: 'surg-6',
    tokens: ['un', 'panaceu', 'universal', 'pentru', 'toate'],
    redundantIndices: [2],
    healthyResult: 'un panaceu pentru toate',
    funnyDiagnosis:
      'Un „panaceu” este, prin definiție, un remediu universal; adjectivul „universal” repetă inutil această idee.',
    categoryLabel: 'Pleonasm lexical',
  },
  {
    id: 'surg-7',
    tokens: ['a', 'colaborat', 'bine', 'între', 'ei'],
    redundantIndices: [3, 4],
    healthyResult: 'a colaborat bine',
    funnyDiagnosis:
      'Elementul „co-” din verbul „a colabora” exprimă deja ideea de acțiune comună („între ei” / „împreună”).',
    categoryLabel: 'Pleonasm verbal',
  },
  {
    id: 'surg-8',
    tokens: ['o', 'avalanșă', 'de', 'zăpadă', 'pe', 'versant'],
    redundantIndices: [2, 3],
    healthyResult: 'o avalanșă pe versant',
    funnyDiagnosis:
      'Substantivul „avalanșă” desemnează o masă de zăpadă care se prăvălește de pe versanți, motiv pentru care determinarea „de zăpadă” este redundantă.',
    categoryLabel: 'Pleonasm nominal',
  },
  {
    id: 'surg-9',
    tokens: ['a', 'urmat', 'o', 'scurtă', 'alocuțiune', 'amplă'],
    redundantIndices: [5],
    healthyResult: 'a urmat o scurtă alocuțiune (simplu: o alocuțiune)',
    funnyDiagnosis:
      '„Alocuțiune” înseamnă o cuvântare scurtă; alăturarea adjectivului „amplă” creează o contradicție internă.',
    categoryLabel: 'Pleonasm și contradicție',
  },
  {
    id: 'surg-10',
    tokens: ['aproximativ', 'circa', 'zece', 'elevi'],
    redundantIndices: [1],
    healthyResult: 'aproximativ zece elevi',
    funnyDiagnosis:
      'Cuvintele „aproximativ” și „circa” exprimă același sens de estimare și nu trebuie alăturate.',
    categoryLabel: 'Pleonasm de aproximare',
  },
  {
    id: 'surg-11',
    tokens: ['o', 'babă', 'tânără', 'la', 'poartă'],
    redundantIndices: [2],
    healthyResult: 'o femeie tânără / o babă la poartă',
    funnyDiagnosis:
      'Sensul cuvântului „babă” (femeie în vârstă) este incompatibil cu determinantul „tânără”, rezultând o contradicție internă.',
    categoryLabel: 'Contradicție internă',
  },
  {
    id: 'surg-12',
    tokens: ['a', 'ieșit', 'pe', 'o', 'bicicletă', 'cu', 'trei', 'roți'],
    redundantIndices: [5, 6, 7],
    healthyResult: 'a ieșit pe o tricicletă (sau: pe o bicicletă)',
    funnyDiagnosis:
      'Elementul „bi-” indică două roți; un vehicul cu trei roți se numește „tricicletă”, nu „bicicletă”.',
    categoryLabel: 'Contradicție internă',
  },
];

export const COMIC_PEARL_ROUNDS: ComicPearlRound[] = [
  {
    id: 'perl-1',
    headline: 'Ioana a recidivat cu alte două note de 10.',
    isComicPearl: true,
    choices: [
      'Ioana a obținut din nou două note de 10.',
      'Ioana a comis încă două note de 10.',
      'Ioana a agravat situația cu două note de 10.',
    ],
    correctChoiceIdx: 0,
    explanation:
      '„A recidiva” se folosește doar pentru greșeli, abateri sau infracțiuni, nu pentru rezultate meritorii.',
  },
  {
    id: 'perl-2',
    headline: 'Are toate șansele să rămână repetent.',
    isComicPearl: true,
    choices: [
      'Riscă să rămână repetent.',
      'Se bucură de șansa de a repeta anul.',
      'Merită toate ocaziile să rămână repetent.',
    ],
    correctChoiceIdx: 0,
    explanation:
      'Cuvintele „șansă” și „ocazie” exprimă posibilități favorabile. Repetenția este un risc, nu o șansă.',
  },
  {
    id: 'perl-3',
    headline: 'El riscă să câștige procesul mâine.',
    isComicPearl: true,
    choices: [
      'El are mari șanse să câștige procesul mâine.',
      'El suferă riscul unei victorii în instanță.',
      'El este pasibil să câștige procesul.',
    ],
    correctChoiceIdx: 0,
    explanation:
      'Verbul „a risca” presupune un pericol sau o pierdere, fiind nepotrivit pentru o reușită.',
  },
  {
    id: 'perl-4',
    headline: 'Polițiștii au acordat amenzi șoferilor grăbiți.',
    isComicPearl: true,
    choices: [
      'Polițiștii au aplicat amenzi șoferilor grăbiți.',
      'Polițiștii au dăruit amenzi cu generozitate.',
      'Polițiștii au premiat șoferii cu amenzi.',
    ],
    correctChoiceIdx: 0,
    explanation:
      'Se acordă premii, burse sau distincții; amenzile se aplică ori se dau.',
  },
  {
    id: 'perl-5',
    headline: 'Echipa de exploratori a aselenizat în siguranță.',
    isComicPearl: false,
    explanation:
      'Enunțul este corect: pentru coborârea pe Lună, termenul propriu este „a aseleniza” (nu „a ateriza”).',
  },
  {
    id: 'perl-6',
    headline: 'Cearcănele dobândite în închisoare au devenit o amintire.',
    isComicPearl: true,
    choices: [
      'Cearcănele căpătate în închisoare au devenit o amintire.',
      'Cearcănele câștigate la concurs în închisoare.',
      'Cearcănele moștenite cu mândrie în închisoare.',
    ],
    correctChoiceIdx: 0,
    explanation:
      'Verbul „a dobândi” se asociază cu bunuri, merite sau calități, nu cu aspecte neplăcute precum cearcănele.',
  },
  {
    id: 'perl-7',
    headline: 'Profesorii ne instigau zilnic la creativitate.',
    isComicPearl: true,
    choices: [
      'Profesorii ne îndemnau (încurajau) zilnic spre creativitate.',
      'Profesorii ne provocau comploturi de creativitate.',
      'Profesorii ne ațâțau la artă.',
    ],
    correctChoiceIdx: 0,
    explanation:
      '„A instiga” înseamnă a îndemna la o faptă reprobabilă sau ilegală; pentru îndemnurile constructive se folosește „a îndemna” sau „a încuraja”.',
  },
  {
    id: 'perl-8',
    headline: 'Au început reducerile: primele afectate sunt parfumurile.',
    isComicPearl: true,
    choices: [
      'Au început reducerile: primele vizate (ieftinite) sunt parfumurile.',
      'Parfumurile suferă grav din cauza reducerilor.',
      'Reducerile au lovit tragic raionul de parfumuri.',
    ],
    correctChoiceIdx: 0,
    explanation:
      'Adjectivul „afectat” exprimă o pagubă sau o consecință negativă, incompatibilă cu ideea de reducere avantajoasă de preț.',
  },
  {
    id: 'perl-9',
    headline: 'România este fruntașă la numărul de olimpici medaliați.',
    isComicPearl: false,
    explanation:
      'Exprimare corectă: „fruntaș” se utilizează adecvat pentru performanțe și rezultate pozitive.',
  },
  {
    id: 'perl-10',
    headline: 'Copiii din tabără au avut ocazia să cunoască din plin bucuria.',
    isComicPearl: false,
    explanation:
      'Exprimare firească și corectă: „a avea ocazia” se potrivește situațiilor favorabile.',
  },
  {
    id: 'perl-11',
    headline: 'Accidentul s-a datorat neatenției la volan.',
    isComicPearl: true,
    choices: [
      'Accidentul s-a produs din cauza neatenției la volan.',
      'Accidentul a fost răsplătit cu neatenție la volan.',
      'Neatenția a meritat pe deplin accidentul.',
    ],
    correctChoiceIdx: 0,
    explanation:
      '„A se datora” și „datorită” introduc cauze favorabile; pentru accidente sau urmări nedorite se folosește „din cauza”.',
  },
  {
    id: 'perl-12',
    headline: 'Nu a ratat ocazia de a-l insulta în fața tuturor.',
    isComicPearl: true,
    choices: [
      'Nu a ezitat să-l insulte în fața tuturor.',
      'A profitat cu succes de șansa unei insulte.',
      'A obținut oportunitatea insultării.',
    ],
    correctChoiceIdx: 0,
    explanation:
      'O insultă nu constituie o „ocazie” favorabilă; în exprimarea îngrijită se folosește o formulare neutră.',
  },
];

export const ALCHEMIST_ROUNDS: AlchemistRound[] = [
  {
    id: 'alc-1',
    sentenceBefore: 'La cinematograf am mâncat o porție de ',
    sentenceAfter: ' prăjite și sărate.',
    options: ['arahnide', 'arahide'],
    correctIndex: 1,
    wrongTease:
      'Paronimul „arahnide” desemnează clasa păianjenilor, nu fructele comestibile.',
    correctNote:
      '„Arahide” = alune americane; „arahnide” = clasa păianjenilor și scorpionilor.',
    visualPair: 'peanut-spider',
  },
  {
    id: 'alc-2',
    sentenceBefore: 'După ce a trecut printr-o groapă, șoferul a rămas pe ',
    sentenceAfter: '.',
    options: ['geantă', 'jantă'],
    correctIndex: 1,
    wrongTease:
      'Ați selectat „geantă” (obiect de purtat) în locul termenului tehnic „jantă” (partea roții).',
    correctNote: 'Roata mașinii are „jantă”; la umăr purtăm „geantă”.',
    visualPair: 'wheel-bag',
  },
  {
    id: 'alc-3',
    sentenceBefore: 'Fizicienii au studiat în laborator o reacție cu ',
    sentenceAfter: '.',
    options: ['neutroni', 'neuroni'],
    correctIndex: 0,
    wrongTease:
      'Termenul „neuroni” desemnează celulele nervoase, nu particulele din nucleul atomic.',
    correctNote:
      'Particulele din nucleul atomic sunt „neutroni”; celulele nervoase sunt „neuroni”.',
    visualPair: 'atom-brain',
  },
  {
    id: 'alc-4',
    sentenceBefore: 'Pentru analizele la rinichi, pacientul a fost trimis la ',
    sentenceAfter: '.',
    options: ['nefrologie', 'nervologie'],
    correctIndex: 0,
    wrongTease:
      '„Nervologie” este o etimologie populară greșită; specialitatea medicală pentru rinichi este „nefrologie”.',
    correctNote:
      'Specialitatea medicală pentru afecțiunile renale este „nefrologie” (din gr. nephros).',
    visualPair: 'kidney-nerve',
  },
  {
    id: 'alc-5',
    sentenceBefore: 'Pe măsuța de pe terasă era așezată o ',
    sentenceAfter: ' din sticlă.',
    options: ['scrumbieră', 'scrumieră'],
    correctIndex: 1,
    wrongTease:
      '„Scrumbieră” este o etimologie populară formată prin apropiere de „scrumbie”.',
    correctNote:
      'Forma corectă este „scrumieră” (derivată de la „scrum”, nu de la peștele „scrumbie”).',
    visualPair: 'ashtray-fish',
  },
  {
    id: 'alc-6',
    sentenceBefore: 'Excursioniștii priveau cerbii din vale printr-un ',
    sentenceAfter: ' performant.',
    options: ['benoclu', 'binoclu'],
    correctIndex: 1,
    wrongTease:
      '„Benoclu” este o formă neliterară; instrumentul optic se numește „binoclu”.',
    correctNote: '„Binoclu” conține elementul „bi-” (doi ochi), nu „be-”.',
    visualPair: 'binoculars',
  },
  {
    id: 'alc-7',
    sentenceBefore: 'Bunica a pregătit pentru prânz o ',
    sentenceAfter: ' rumenită cu piure.',
    options: ['chiftea', 'piftea'],
    correctIndex: 0,
    wrongTease:
      '„Piftea” reprezintă o formă hipercorectă neliterară; norma actuală impune „chiftea”.',
    correctNote: 'Forma literară acceptată în DOOM este „chiftea” (pl. chiftele).',
    visualPair: 'meatball',
  },
  {
    id: 'alc-8',
    sentenceBefore: 'Cazul va fi judecat săptămâna viitoare la ',
    sentenceAfter: '.',
    options: ['cremenal', 'tribunal'],
    correctIndex: 1,
    wrongTease:
      '„Cremenal” este o etimologie populară neliterară folosită eronat în locul lui „tribunal”.',
    correctNote:
      'Instanța de judecată se numește „tribunal” („cremenal” este o etimologie populară).',
    visualPair: 'court',
  },
  {
    id: 'alc-9',
    sentenceBefore: 'De la târgul de toamnă am cumpărat o bucată de ',
    sentenceAfter: ' cu nuci.',
    options: ['alviță', 'halviță'],
    correctIndex: 0,
    wrongTease:
      '„Halviță” este o contaminare între „alviță” și „halva”; forma corectă este „alviță”.',
    correctNote: 'Forma corectă din dicționar este „alviță” (fără h- inițial).',
    visualPair: 'candy',
  },
  {
    id: 'alc-10',
    sentenceBefore: 'Compania s-a sfătuit înainte de contract cu un ',
    sentenceAfter: ' experimentat.',
    options: ['juristconsult', 'jurisconsult'],
    correctIndex: 1,
    wrongTease:
      '„Juristconsult” este o contaminare cu substantivul „jurist”; forma literară este „jurisconsult”.',
    correctNote: 'Forma literară este „jurisconsult” (fără „t” la mijloc).',
    visualPair: 'lawyer',
  },
];

export const CULTISM_ROUNDS: CultismRound[] = [
  {
    id: 'cult-1',
    pompousSentence: 'Ne întâlnim la ora cinci în locația aleasă de tine.',
    highlightedSnobbery: 'în locația aleasă',
    options: [
      'Ne întâlnim la ora cinci în locul ales de tine.',
      'Ne întâlnim la ora cinci în locația ta personală.',
      'Ne întâlnim la ora cinci per locația selectată.',
    ],
    correctIndex: 0,
    explanation:
      '„Locație” înseamnă în română închiriere / chirie. Pentru spațiu sau punct de întâlnire spunem simplu „loc”.',
  },
  {
    id: 'cult-2',
    pompousSentence: 'S-a focusat pe carieră și a uitat să mai iasă cu prietenii.',
    highlightedSnobbery: 'S-a focusat',
    options: [
      'S-a concentrat pe carieră și a uitat să mai iasă cu prietenii.',
      'S-a focalizat maximal pe carieră și a neglijat prietenii.',
      'S-a setat exclusiv pe carieră fără a ieși cu prietenii.',
    ],
    correctIndex: 0,
    explanation:
      '„A se focusa” este un calc inutil după engleză; verbul firesc și precis în română este „a se concentra”.',
  },
  {
    id: 'cult-3',
    pompousSentence: 'Te sun eu înapoi imediat ce ies din ședință!',
    highlightedSnobbery: 'Te sun eu înapoi',
    options: [
      'Te sun eu imediat ce ies din ședință!',
      'Îți returnez apelul înapoi după ședință!',
      'Te contactez înapoi pe telefon după ședință!',
    ],
    correctIndex: 0,
    explanation:
      '„A suna înapoi” este o traducere mecanică din engleză („call back”). În română spunem „te sun eu” sau „revin cu un telefon”.',
  },
  {
    id: 'cult-4',
    pompousSentence: 'Au servit masa în oraș și au consumat tot ce și-au dorit.',
    highlightedSnobbery: 'au servit masa / au consumat',
    options: [
      'Au luat masa în oraș și au mâncat tot ce și-au dorit.',
      'Au servit prânzul și au consumat alimentar tot ce doreau.',
      'Au luat servirea mesei și au degustat tot.',
    ],
    correctIndex: 0,
    explanation:
      'Ospătarul „servește” masa, iar clienții „iau masa” și „mănâncă / beau”.',
  },
  {
    id: 'cult-5',
    pompousSentence: 'Divorțul vedetelor a avut anul acesta un final epic.',
    highlightedSnobbery: 'un final epic',
    options: [
      'Divorțul vedetelor a avut anul acesta un final impresionant (neașteptat).',
      'Divorțul vedetelor a avut un epilog final dramatic.',
      'Divorțul vedetelor a avut o finalitate foarte epică.',
    ],
    correctIndex: 0,
    explanation:
      'În română „epic” ține de genul literar narativ; sensul preluat din engleză („extraordinar, spectaculos”) este cultism.',
  },
  {
    id: 'cult-6',
    pompousSentence: 'Poezia debutează chiar în prima strofă cu un epitet cromatic.',
    highlightedSnobbery: 'Poezia debutează',
    options: [
      'Poezia începe chiar în prima strofă cu un epitet cromatic.',
      'Poezia se demarează în prima strofă cu un epitet cromatic.',
      'Poezia ia startul în prima strofă cu un epitet cromatic.',
    ],
    correctIndex: 0,
    explanation:
      'O persoană poate debuta pe scenă sau în literatură; o poezie pur și simplu „începe”.',
  },
  {
    id: 'cult-7',
    pompousSentence: 'Clasa a IX-a a fost relocată la etajul al doilea.',
    highlightedSnobbery: 'a fost relocată',
    options: [
      'Clasa a IX-a a fost mutată la etajul al doilea.',
      'Clasa a IX-a a fost relocalizată sus la etajul doi.',
      'Clasa a IX-a a suferit o relocare la etajul al doilea.',
    ],
    correctIndex: 0,
    explanation:
      '„A reloca” este un împrumut prețios inutil atunci când verbul simplu „a muta” este limpede și exact.',
  },
  {
    id: 'cult-8',
    pompousSentence: 'A fost atent să nu descarce fișiere malițioase.',
    highlightedSnobbery: 'fișiere malițioase',
    options: [
      'A fost atent să nu descarce fișiere periculoase (dăunătoare).',
      'A fost atent să nu descarce fișiere agresionate.',
      'A fost atent să nu descarce fișiere dramatice.',
    ],
    correctIndex: 0,
    explanation:
      'În română „malițios” înseamnă „răutăcios, ironic” (despre oameni), nu „dăunător” pentru calculator.',
  },
  {
    id: 'cult-9',
    pompousSentence: 'Patinatorii s-au impus prin grațiozitate și calmitate.',
    highlightedSnobbery: 'grațiozitate și calmitate',
    options: [
      'Patinatorii s-au impus prin grație și calm.',
      'Patinatorii s-au impus prin grațiozitate și calmătate.',
      'Patinatorii s-au impus prin eleganțiozitate și calm.',
    ],
    correctIndex: 0,
    explanation:
      'Substantivele firești și corecte sunt „grație” și „calm”, nu derivatele artificiale „grațiozitate” și „calmitate”.',
  },
  {
    id: 'cult-10',
    pompousSentence: 'Ne propunem astăzi un nou topic: romanul interbelic.',
    highlightedSnobbery: 'un nou topic',
    options: [
      'Ne propunem astăzi un nou subiect (o nouă temă): romanul interbelic.',
      'Ne propunem astăzi o nouă tematică de topic: romanul interbelic.',
      'Ne propunem astăzi o problematică topică: romanul interbelic.',
    ],
    correctIndex: 0,
    explanation:
      '„Topic” înseamnă în română „local, de uz extern”; pentru o temă de discuție spunem „subiect” sau „temă”.',
  },
];
