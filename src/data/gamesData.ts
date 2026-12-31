export interface SurgeonRound {
  id: string;
  tokens: string[];
  redundantIndices: number[];
  healthyResult: string;
  funnyDiagnosis: string;
  categoryLabel: string;
  hint: string;
}

export interface ComicPearlRound {
  id: string;
  headline: string;
  isComicPearl: boolean;
  choices?: string[];
  correctChoiceIdx?: number;
  explanation: string;
  hint: string;
}

export interface AlchemistRound {
  id: string;
  sentenceBefore: string;
  sentenceAfter: string;
  options: [string, string];
  correctIndex: 0 | 1;
  wrongTease: string;
  correctNote: string;
  hint: string;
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
  hint: string;
}

export const SURGEON_ROUNDS: SurgeonRound[] = [
  {
    id: 'surg-1',
    tokens: ['Au', 'ridicat', 'cadavrele', 'neînsuflețite', 'ale', 'celor', 'decedați'],
    redundantIndices: [3, 4, 5, 6],
    healthyResult: 'Au ridicat cadavrele (sau: trupurile neînsuflețite ale celor decedați)',
    funnyDiagnosis:
      'Pleonasm multiplu: substantivul „cadavru” denumește deja un trup neînsuflețit al unei persoane decedate, astfel încât atât adjectivul „neînsuflețite”, cât și grupul „ale celor decedați” devin redundante.',
    categoryLabel: 'Pleonasm multiplu',
    hint: 'Păstrați substantivul central („cadavrele”); cele 4 cuvinte de după el dublează sensuri deja cuprinse în acest cuvânt.',
  },
  {
    id: 'surg-2',
    tokens: ['Am', 'comandat', 'roșii', 'pomodoro'],
    redundantIndices: [3],
    healthyResult: 'Am comandat roșii',
    funnyDiagnosis:
      'Pleonasm bilingv: în limba italiană, „pomodoro” înseamnă chiar „roșie”, ceea ce face alăturarea celor doi termeni redundantă.',
    categoryLabel: 'Pleonasm bilingv',
    hint: 'Trebuie eliminat 1 cuvânt împrumutat din italiană care traduce exact substantivul românesc de lângă el.',
  },
  {
    id: 'surg-3',
    tokens: ['un', 'fresh', 'proaspăt', 'de', 'portocale'],
    redundantIndices: [2],
    healthyResult: 'un suc proaspăt de portocale (sau: un fresh de portocale)',
    funnyDiagnosis:
      'Pleonasm bilingv: împrumutul „fresh” înseamnă deja „proaspăt”, astfel încât alăturarea adjectivului „proaspăt” este redundantă.',
    categoryLabel: 'Pleonasm bilingv',
    hint: 'Trebuie eliminat 1 adjectiv românesc ce dublează sensul termenului alăturat.',
  },
  {
    id: 'surg-4',
    tokens: ['un', 'rizoto', 'de', 'orez', 'cu', 'ciuperci'],
    redundantIndices: [2, 3],
    healthyResult: 'un rizoto cu ciuperci',
    funnyDiagnosis:
      'Pleonasm culinar: termenul „rizoto” denumește un preparat pe bază de orez; precizarea „de orez” este inutilă.',
    categoryLabel: 'Pleonasm culinar',
    hint: 'Eliminați 2 cuvinte (prepoziția și ingredientul de bază inclus deja în numele preparatului italian).',
  },
  {
    id: 'surg-5',
    tokens: ['șuncă', 'prosciutto', 'pe', 'felie'],
    redundantIndices: [1],
    healthyResult: 'șuncă pe felie',
    funnyDiagnosis:
      'Pleonasm culinar: cuvântul italian „prosciutto” înseamnă „șuncă”, deci alăturarea ambilor termeni este redundantă.',
    categoryLabel: 'Pleonasm culinar',
    hint: 'Eliminați 1 cuvânt italian care are exact același înțeles cu primul substantiv.',
  },
  {
    id: 'surg-6',
    tokens: ['Nu', 'există', 'un', 'panaceu', 'universal', 'pentru', 'toate'],
    redundantIndices: [4, 5, 6],
    healthyResult: 'Nu există un panaceu (sau: un remediu universal)',
    funnyDiagnosis:
      'Pleonasm lexical: un „panaceu” este, prin definiție, un remediu universal, pentru toate bolile sau relele; prin urmare, atât „universal”, cât și „pentru toate” repetă inutil același sens.',
    categoryLabel: 'Pleonasm lexical',
    hint: 'Substantivul „panaceu” înseamnă deja „remediu universal, pentru toate”; eliminați toate cele 3 cuvinte de la final.',
  },
  {
    id: 'surg-7',
    tokens: ['Elevii', 'au', 'colaborat', 'bine', 'între', 'ei'],
    redundantIndices: [4, 5],
    healthyResult: 'Elevii au colaborat bine',
    funnyDiagnosis:
      'Pleonasm verbal: elementul „co-” din verbul „a colabora” exprimă deja ideea de acțiune comună („între ei” / „împreună”).',
    categoryLabel: 'Pleonasm în grupul verbal',
    hint: 'Prefixul „co-” arată deja acțiunea reciprocă; eliminați cele 2 cuvinte de la final.',
  },
  {
    id: 'surg-8',
    tokens: ['o', 'avalanșă', 'de', 'zăpadă', 'pe', 'versant'],
    redundantIndices: [2, 3],
    healthyResult: 'o avalanșă pe versant',
    funnyDiagnosis:
      'Pleonasm lexical: substantivul „avalanșă” desemnează o masă de zăpadă care se prăvălește de pe versanți, motiv pentru care determinarea „de zăpadă” este redundantă.',
    categoryLabel: 'Pleonasm lexical',
    hint: 'Eliminați cele 2 cuvinte care numesc materia evidentă din definiția „avalanșei”.',
  },
  {
    id: 'surg-9',
    tokens: ['A', 'urmat', 'o', 'scurtă', 'alocuțiune', 'amplă'],
    redundantIndices: [3, 5],
    healthyResult: 'A urmat o alocuțiune (sau: o cuvântare amplă)',
    funnyDiagnosis:
      'Abatere dublă (pleonasm și contradicție internă): „alocuțiune” înseamnă „cuvântare scurtă”, astfel că „scurtă” este pleonasm, iar „amplă” creează o contradicție internă.',
    categoryLabel: 'Pleonasm și contradicție internă',
    hint: 'Substantivul „alocuțiune” înseamnă „cuvântare scurtă”: un adjectiv repetă acest sens, iar celălalt îl contrazice (2 cuvinte de eliminat).',
  },
  {
    id: 'surg-10',
    tokens: ['A', 'anticipat', 'dinainte', 'rezultatul', 'concursului'],
    redundantIndices: [2],
    healthyResult: 'A anticipat rezultatul concursului',
    funnyDiagnosis:
      'Pleonasm verbal: verbul „a anticipa” înseamnă „a prevedea sau a face ceva înainte de termen”, deci adverbul „dinainte” dublează inutil această idee.',
    categoryLabel: 'Pleonasm în grupul verbal',
    hint: 'Eliminați 1 adverb al cărui sens este deja cuprins în verbul „a anticipa”.',
  },
  {
    id: 'surg-11',
    tokens: ['o', 'babă', 'tânără', 'la', 'poartă'],
    redundantIndices: [2],
    healthyResult: 'o babă la poartă (sau: o femeie tânără la poartă)',
    funnyDiagnosis:
      'Contradicție internă (nu pleonasm): sensul cuvântului „babă” (femeie bătrână) este incompatibil cu adjectivul „tânără”.',
    categoryLabel: 'Contradicție internă',
    hint: 'Verificați dacă substantivul și adjectivul se potrivesc ca vârstă (1 cuvânt incompatibil).',
  },
  {
    id: 'surg-12',
    tokens: ['A', 'ieșit', 'pe', 'o', 'bicicletă', 'cu', 'trei', 'roți'],
    redundantIndices: [5, 6, 7],
    healthyResult: 'A ieșit pe o bicicletă (sau: pe o tricicletă)',
    funnyDiagnosis:
      'Contradicție internă: elementul „bi-” indică două roți; un vehicul cu trei roți se numește „tricicletă”, nu „bicicletă”.',
    categoryLabel: 'Contradicție internă',
    hint: 'Eliminați grupul de 3 cuvinte de la sfârșit care contrazice prefixul „bi-” („două”).',
  },
  {
    id: 'surg-13',
    tokens: ['Privește', 'retrospectiv', 'spre', 'viitor'],
    redundantIndices: [1],
    healthyResult: 'Privește spre viitor (sau: Privește retrospectiv spre trecut)',
    funnyDiagnosis:
      'Contradicție internă: „retrospectiv” înseamnă „orientat spre trecut”, fiind incompatibil cu direcția „spre viitor”.',
    categoryLabel: 'Contradicție internă',
    hint: 'Eliminați 1 adverb care indică privirea spre trecut, în contradicție cu substantivul final.',
  },
  {
    id: 'surg-14',
    tokens: ['Copilul', 'a', 'mers', 'pe', 'jos', 'până', 'la', 'școală'],
    redundantIndices: [],
    healthyResult: 'Copilul a mers pe jos până la școală',
    funnyDiagnosis:
      'Structură corectă, fără abateri! „A merge pe jos” nu este pleonasm, deoarece „a merge” are sens general (se poate merge cu trenul, cu mașina ori cu bicicleta), iar „pe jos” precizează modul deplasării.',
    categoryLabel: 'Structură corectă (fără abateri)',
    hint: 'Gândiți-vă dacă verbul „a merge” presupune obligatoriu mersul fără mijloc de transport.',
  },
  {
    id: 'surg-15',
    tokens: ['S-a', 'întors', 'acasă', 'înainte', 'de', 'furtună'],
    redundantIndices: [],
    healthyResult: 'S-a întors acasă înainte de furtună',
    funnyDiagnosis:
      'Structură corectă, fără abateri! Spre deosebire de pleonasmul „a se întoarce înapoi”, adverbul „acasă” arată destinația și aduce o informație necesară.',
    categoryLabel: 'Structură corectă (fără abateri)',
    hint: 'Deosebiți pleonasmul „a se întoarce înapoi” de indicarea corectă a locului de destinație.',
  },
  {
    id: 'surg-16',
    tokens: ['A', 'urcat', 'treptele', 'înalte', 'ale', 'muzeului'],
    redundantIndices: [],
    healthyResult: 'A urcat treptele înalte ale muzeului',
    funnyDiagnosis:
      'Structură corectă, fără abateri! Spre deosebire de pleonasmul „a urca sus”, precizarea obiectului („treptele înalte”) este firească și corectă.',
    categoryLabel: 'Structură corectă (fără abateri)',
    hint: 'Verificați dacă există vreun adverb redundant (precum „sus”) sau doar o precizare firească.',
  },
  {
    id: 'surg-17',
    tokens: ['A', 'izbucnit', 'o', 'ploaie', 'rece', 'de', 'vară'],
    redundantIndices: [],
    healthyResult: 'A izbucnit o ploaie rece de vară',
    funnyDiagnosis:
      'Structură corectă, fără abateri! Nu există nici pleonasm, nici contradicție internă: o ploaie de vară poate fi rece, iar fiecare determinare adaugă o informație distinctă.',
    categoryLabel: 'Structură corectă (fără abateri)',
    hint: 'Analizați dacă determinările „rece” și „de vară” se contrazic cu adevărat sau descriu o situație firească.',
  },
  {
    id: 'surg-18',
    tokens: ['El', 'a', 'repetat', 'din', 'nou', 'întrebarea'],
    redundantIndices: [3, 4],
    healthyResult: 'El a repetat întrebarea',
    funnyDiagnosis:
      'Pleonasm în grupul verbal: verbul „a repeta” înseamnă deja „a spune sau a face din nou”, astfel încât locuțiunea adverbială „din nou” este redundantă.',
    categoryLabel: 'Pleonasm în grupul verbal',
    hint: 'Eliminați cele 2 cuvinte care dublează sensul de reluare cuprins deja în verb.',
  },
  {
    id: 'surg-19',
    tokens: ['Vom', 'conveni', 'împreună', 'data', 'excursiei'],
    redundantIndices: [2],
    healthyResult: 'Vom conveni data excursiei',
    funnyDiagnosis:
      'Pleonasm în grupul verbal: prefixul „con-” din verbul „a conveni” include ideea de acțiune comună, făcând inutil adverbul „împreună”.',
    categoryLabel: 'Pleonasm în grupul verbal',
    hint: 'Eliminați 1 adverb al cărui sens este deja exprimat prin prefixul „con-”.',
  },
  {
    id: 'surg-20',
    tokens: ['Bătrânul', 'are', 'o', 'hemoragie', 'de', 'sânge'],
    redundantIndices: [4, 5],
    healthyResult: 'Bătrânul are o hemoragie',
    funnyDiagnosis:
      'Pleonasm etimologic: termenul medical „hemoragie” provine din grecescul „haima” (sânge) și desemnează deja o scurgere de sânge.',
    categoryLabel: 'Pleonasm etimologic',
    hint: 'Eliminați cele 2 cuvinte care repetă sensul cuprins în elementul „hem-”.',
  },
  {
    id: 'surg-21',
    tokens: ['A', 'coborât', 'jos', 'la', 'parter'],
    redundantIndices: [2],
    healthyResult: 'A coborât la parter',
    funnyDiagnosis:
      'Pleonasm în grupul verbal: verbul „a coborî” indică mișcarea de sus în jos, iar adverbul „jos” repetă inutil această direcție.',
    categoryLabel: 'Pleonasm în grupul verbal',
    hint: 'Eliminați 1 adverb care repetă direcția deja inclusă în verbul „a coborî”.',
  },
  {
    id: 'surg-22',
    tokens: ['Avionul', 'a', 'decolat', 'în', 'aer', 'la', 'amiază'],
    redundantIndices: [3, 4],
    healthyResult: 'Avionul a decolat la amiază',
    funnyDiagnosis:
      'Pleonasm în grupul verbal: „a decola” înseamnă a se desprinde de la sol pentru a se ridica în aer, deci grupul „în aer” este de prisos.',
    categoryLabel: 'Pleonasm în grupul verbal',
    hint: 'Eliminați cele 2 cuvinte care indică mediul subînțeles al zborului.',
  },
  {
    id: 'surg-23',
    tokens: ['Piesa', 'are', 'un', 'protagonist', 'principal'],
    redundantIndices: [4],
    healthyResult: 'Piesa are un protagonist',
    funnyDiagnosis:
      'Pleonasm lexical: substantivul „protagonist” înseamnă deja „personaj principal”, astfel că adjectivul „principal” este redundant.',
    categoryLabel: 'Pleonasm lexical',
    hint: 'Verificați dacă adjectivul final dublează definiția substantivului „protagonist”.',
  },
  {
    id: 'surg-24',
    tokens: ['I-a', 'oferit', 'un', 'cadou', 'gratuit', 'de', 'ziua', 'lui'],
    redundantIndices: [4],
    healthyResult: 'I-a oferit un cadou de ziua lui',
    funnyDiagnosis:
      'Pleonasm lexical: prin definiție, un „cadou” este oferit fără plată; adjectivul „gratuit” repetă inutil această trăsătură.',
    categoryLabel: 'Pleonasm lexical',
    hint: 'Eliminați 1 adjectiv care repetă un sens deja cuprins în substantivul „cadou”.',
  },
  {
    id: 'surg-25',
    tokens: ['Au', 'evacuat', 'afară', 'spectatorii', 'din', 'sală'],
    redundantIndices: [2],
    healthyResult: 'Au evacuat spectatorii din sală',
    funnyDiagnosis:
      'Pleonasm în grupul verbal: verbul „a evacua” înseamnă a scoate persoane sau bunuri dintr-un spațiu; adverbul „afară” este redundant.',
    categoryLabel: 'Pleonasm în grupul verbal',
    hint: 'Eliminați 1 adverb care dublează direcția exprimată de verbul „a evacua”.',
  },
  {
    id: 'surg-26',
    tokens: ['A', 'scris', 'un', 'elogiu', 'jignitor', 'la', 'adresa', 'lui'],
    redundantIndices: [4],
    healthyResult: 'A scris un elogiu la adresa lui',
    funnyDiagnosis:
      'Contradicție internă (nu pleonasm): substantivul „elogiu” desemnează o laudă sau o cuvântare măgulitoare, fiind incompatibil cu adjectivul „jignitor”.',
    categoryLabel: 'Contradicție internă',
    hint: 'Verificați dacă adjectivul se acordă ca sens cu substantivul „elogiu” („laudă”).',
  },
  {
    id: 'surg-27',
    tokens: ['Am', 'găsit', 'un', 'link', 'de', 'legătură', 'util'],
    redundantIndices: [4, 5],
    healthyResult: 'Am găsit un link util',
    funnyDiagnosis:
      'Pleonasm bilingv: anglicismul „link” înseamnă chiar „legătură”, astfel încât precizarea „de legătură” dublează inutil sensul.',
    categoryLabel: 'Pleonasm bilingv',
    hint: 'Eliminați cele 2 cuvinte românești care traduc exact împrumutul englezesc.',
  },
  {
    id: 'surg-28',
    tokens: ['Echipa', 'a', 'continuat', 'cercetarea', 'în', 'laborator'],
    redundantIndices: [],
    healthyResult: 'Echipa a continuat cercetarea în laborator',
    funnyDiagnosis:
      'Structură corectă, fără abateri! Spre deosebire de pleonasmul „a continua mai departe”, acest enunț precizează obiectul și locul cercetării.',
    categoryLabel: 'Structură corectă (fără abateri)',
    hint: 'Deosebiți pleonasmul „a continua mai departe” de simpla precizare a locului acțiunii.',
  },
  {
    id: 'surg-29',
    tokens: ['Profesorul', 'a', 'revenit', 'asupra', 'primului', 'argument'],
    redundantIndices: [],
    healthyResult: 'Profesorul a revenit asupra primului argument',
    funnyDiagnosis:
      'Structură corectă, fără abateri! Construcția „a reveni asupra” este firească și literară, fără pleonasmul „a reveni din nou”.',
    categoryLabel: 'Structură corectă (fără abateri)',
    hint: 'Observați dacă există vreun adverb redundant de tipul „din nou” sau „înapoi”.',
  },
  {
    id: 'surg-30',
    tokens: ['Medicul', 'a', 'coborât', 'treptele', 'spitalului', 'grăbit'],
    redundantIndices: [],
    healthyResult: 'Medicul a coborât treptele spitalului grăbit',
    funnyDiagnosis:
      'Structură corectă, fără abateri! Spre deosebire de pleonasmul „a coborî jos”, determinarea „treptele spitalului” indică obiectul concret și este corectă.',
    categoryLabel: 'Structură corectă (fără abateri)',
    hint: 'Verificați dacă enunțul conține vreun adverb de direcție inutil sau doar precizări firești.',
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
    hint: 'Verificați dacă verbul folosit se potrivește în mod normal unei fapte bune sau unei abateri repetate.',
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
    hint: 'Observați contrastul dintre un cuvânt pozitiv („șanse”) și rezultatul negativ al propoziției.',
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
    hint: 'Analizați dacă „a risca” poate introduce o reușită dorită.',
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
    hint: 'Gândiți-vă ce fel de lucruri se „acordă” (premii, burse) spre deosebire de sancțiuni.',
  },
  {
    id: 'perl-5',
    headline: 'Echipa de exploratori a aselenizat în siguranță.',
    isComicPearl: false,
    explanation:
      'Enunțul este corect: pentru coborârea pe Lună, termenul propriu este „a aseleniza” (nu „a ateriza”).',
    hint: 'Elementul „selen-” din verb face trimitere directă la Lună.',
  },
  {
    id: 'perl-6',
    headline: 'Cearcănele dobândite în închisoare au devenit o amintire.',
    isComicPearl: true,
    choices: [
      'Cearcănele căpătate în închisoare au devenit o amintire.',
      'Cearcănele câștigate în închisoare au devenit o amintire.',
      'Cearcănele moștenite cu mândrie au devenit o amintire.',
    ],
    correctChoiceIdx: 0,
    explanation:
      'Verbul „a dobândi” se asociază cu bunuri, merite sau calități, nu cu aspecte neplăcute precum cearcănele.',
    hint: 'Verificați dacă verbul „a dobândi” se folosește pentru neajunsuri sau pentru lucruri dorite.',
  },
  {
    id: 'perl-7',
    headline: 'Profesorii ne instigau zilnic la creativitate.',
    isComicPearl: true,
    choices: [
      'Profesorii ne îndemnau zilnic la creativitate.',
      'Profesorii ne provocau comploturi de creativitate.',
      'Profesorii ne ațâțau zilnic la artă.',
    ],
    correctChoiceIdx: 0,
    explanation:
      '„A instiga” înseamnă a îndemna la o faptă reprobabilă sau ilegală; pentru îndemnurile constructive se folosește „a îndemna” sau „a încuraja”.',
    hint: 'Termenul „a instiga” are o conotație juridică negativă (a împinge la fapte rele).',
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
    hint: 'Observați dacă „afectate” sugerează o pagubă sau un avantaj comercial.',
  },
  {
    id: 'perl-9',
    headline: 'România este fruntașă la numărul de olimpici medaliați.',
    isComicPearl: false,
    explanation:
      'Exprimare corectă: „fruntaș” se utilizează adecvat pentru performanțe și rezultate pozitive.',
    hint: 'Sensul termenului „fruntaș” este în deplin acord cu o performanță pozitivă.',
  },
  {
    id: 'perl-10',
    headline: 'Copiii din tabără au avut ocazia să cunoască din plin bucuria.',
    isComicPearl: false,
    explanation:
      'Exprimare firească și corectă: „a avea ocazia” se potrivește situațiilor favorabile.',
    hint: 'Verificați dacă „ocazia” și „bucuria” au aceeași orientare pozitivă de sens.',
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
    hint: 'Regula clasică distinge între „datorită / a se datora” (rezultat bun) și „din cauza” (rezultat nedorit).',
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
    hint: 'Gândiți-vă dacă o insultă poate fi prezentată drept o „ocazie” ratată sau neratată.',
  },
  {
    id: 'perl-13',
    headline: 'Echipa noastră a suferit un succes răsunător în finală.',
    isComicPearl: true,
    choices: [
      'Echipa noastră a obținut un succes răsunător în finală.',
      'Echipa noastră a îndurat o victorie dureroasă în finală.',
      'Echipa noastră a suportat triumful din finală.',
    ],
    correctChoiceIdx: 0,
    explanation:
      'Verbul „a suferi” exprimă o pierdere, o durere sau o neplăcere, fiind incompatibil cu substantivul pozitiv „succes”.',
    hint: 'Verificați dacă verbul folosit se potrivește unei înfrângeri sau unei reușite.',
  },
  {
    id: 'perl-14',
    headline: 'Elevul a dat dovadă de o neglijență exemplară la test.',
    isComicPearl: true,
    choices: [
      'Elevul a dat dovadă de o neglijență regretabilă la test.',
      'Elevul a arătat o nepăsare model la test.',
      'Elevul a oferit un exemplu demn de urmat prin neglijență.',
    ],
    correctChoiceIdx: 0,
    explanation:
      'Adjectivul „exemplar” înseamnă „demn de luat drept model”; alăturarea lui cu „neglijență” produce un efect involuntar comic.',
    hint: 'Observați contrastul dintre sensul pozitiv al adjectivului „exemplară” și lipsa de grijă descrisă.',
  },
  {
    id: 'perl-15',
    headline: 'Medicul i-a prescris un tratament eficient împotriva răcelii.',
    isComicPearl: false,
    explanation:
      'Exprimare corectă și firească: termenul „a prescrie” și adjectivul „eficient” se combină adecvat în context medical.',
    hint: 'Verificați dacă există vreo contradicție între verb, substantiv și adjectiv.',
  },
  {
    id: 'perl-16',
    headline: 'Din cauza pregătirii temeinice, a luat premiul întâi.',
    isComicPearl: true,
    choices: [
      'Datorită pregătirii temeinice, a luat premiul întâi.',
      'Din pricina studiului serios, a suferit premiul întâi.',
      'Ca efect nefericit al muncii, a câștigat concursul.',
    ],
    correctChoiceIdx: 0,
    explanation:
      'Locuțiunea „din cauza” introduce o consecință neplăcută; pentru un rezultat pozitiv se folosește „datorită”.',
    hint: 'Deosebiți între „datorită” (urmări pozitive) și „din cauza” (urmări negative).',
  },
  {
    id: 'perl-17',
    headline: 'Furtuna le-a oferit locatarilor o inundație în subsol.',
    isComicPearl: true,
    choices: [
      'Furtuna a produs o inundație în subsolul locatarilor.',
      'Furtuna i-a cinstit pe locatari cu o inundație.',
      'Furtuna a dăruit generos o inundație locatarilor.',
    ],
    correctChoiceIdx: 0,
    explanation:
      'Verbul „a oferi” presupune ceva dorit sau avantajos, nu o pagubă precum o inundație.',
    hint: 'Analizați dacă o pagubă naturală poate fi introdusă prin verbul „a oferi”.',
  },
  {
    id: 'perl-18',
    headline: 'Bilanțul pozitiv al campaniei i-a bucurat pe toți voluntarii.',
    isComicPearl: false,
    explanation:
      'Exprimare corectă: toți termenii sunt folosiți cu sensul și orientarea potrivite.',
    hint: 'Urmăriți acordul de sens dintre „pozitiv” și „i-a bucurat”.',
  },
  {
    id: 'perl-19',
    headline: 'Actorul se bucură de o reputație proastă printre critici.',
    isComicPearl: true,
    choices: [
      'Actorul are o reputație proastă printre critici.',
      'Actorul savurează din plin un renume defavorabil.',
      'Actorul profită cu bucurie de o imagine negativă.',
    ],
    correctChoiceIdx: 0,
    explanation:
      'Expresia „a se bucura de” se asociază cu însușiri sau rezultate favorabile, nu cu o reputație proastă.',
    hint: 'Verificați dacă cineva poate „să se bucure de” o calitate defavorabilă.',
  },
  {
    id: 'perl-20',
    headline: 'Conducerea a luat măsuri ferme pentru îmbunătățirea condițiilor.',
    isComicPearl: false,
    explanation:
      'Exprimare firească și corectă, fără niciun efect involuntar comic.',
    hint: 'Analizați dacă toate cuvintele se îmbină firesc în registrul literar.',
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
    hint: 'Cuvântul cu „n” înainte de „i” provine din denumirea științifică a păianjenilor (Arachnida).',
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
    hint: 'Termenul tehnic pentru roată începe cu „j” (din fr. jante), nu cu „ge”.',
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
    hint: 'Particula atomică este electric „neutră” — observați rădăcina cuvântului!',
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
    hint: 'Termenul medical corect provine din grecescul „nephros” (rinichi), fără legătură cu „nerv”.',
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
    hint: 'Cuvântul se formează de la substantivul „scrum” + sufixul „-ieră” (fără „b”).',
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
    hint: 'Instrumentul are două lentile pentru ambii ochi — prefixul numeric corect este „bi-”.',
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
    hint: 'În DOOM 3, forma literară începe cu grupul „chi-”, iar „pi-” este doar o hipercorectitudine regională.',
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
    hint: 'Alegeți denumirea oficială a instanței de judecată, nu forma populară deformată.',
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
    hint: 'Potrivit DOOM 3, acest desert nu împrumută litera „h” de la „halva”.',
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
    hint: 'Provine din latinescul „juris consultus” — fără litera „t” la îmbinarea celor două părți.',
    visualPair: 'lawyer',
  },
  {
    id: 'alc-11',
    sentenceBefore: 'Ceremonia de ',
    sentenceAfter: ' a noului director a avut loc în sala festivă.',
    options: ['investiție', 'învestitură'],
    correctIndex: 1,
    wrongTease:
      '„Investiție” se referă la plasarea banilor, nu la numirea oficială într-o funcție.',
    correctNote:
      '„Învestitură” = actul oficial de numire într-o demnitate; „investiție” = plasare de capital.',
    hint: 'Cuvântul corect începe cu „în-” și derivă din verbul „a învesti” (a acorda o funcție).',
    visualPair: 'court',
  },
  {
    id: 'alc-12',
    sentenceBefore: 'Comisia a propus un nou ',
    sentenceAfter: ' la proiectul de lege.',
    options: ['amendă', 'amendament'],
    correctIndex: 1,
    wrongTease:
      '„Amendă” este o sancțiune bănească, nu o propunere de modificare a unui text legislativ.',
    correctNote:
      '„Amendament” = modificare adusă unui proiect de lege; „amendă” = sancțiune în bani.',
    hint: 'Forma mai lungă, cu sufixul „-ment”, denumește schimbarea unui articol de lege.',
    visualPair: 'lawyer',
  },
  {
    id: 'alc-13',
    sentenceBefore: 'Traducerea ',
    sentenceAfter: ' redă fiecare cuvânt exact ca în original.',
    options: ['literală', 'literară'],
    correctIndex: 0,
    wrongTease:
      '„Literară” înseamnă „privitoare la literatură”, nu „cuvânt cu cuvânt”.',
    correctNote:
      '„Literal” = cuvânt cu cuvânt; „literar” = care aparține literaturii.',
    hint: 'Gândiți-vă la cuvântul „literă”: traducere făcută literă cu literă.',
    visualPair: 'atom-brain',
  },
  {
    id: 'alc-14',
    sentenceBefore: 'Pericolul unei furtuni puternice era ',
    sentenceAfter: '.',
    options: ['eminent', 'iminent'],
    correctIndex: 1,
    wrongTease:
      '„Eminent” înseamnă „remarcabil, strălucit”, nu „care stă să se producă”.',
    correctNote:
      '„Iminent” = gata să se întâmple; „eminent” = cu calități deosebite.',
    hint: 'Termenul care exprimă un eveniment foarte apropiat în timp începe cu „i-”.',
    visualPair: 'atom-brain',
  },
  {
    id: 'alc-15',
    sentenceBefore: 'Savanta a fost premiată pentru contribuțiile sale ',
    sentenceAfter: ' în biologie.',
    options: ['eminente', 'iminente'],
    correctIndex: 0,
    wrongTease:
      '„Iminente” înseamnă „care urmează să se producă imediat”, nu „remarcabile”.',
    correctNote:
      '„Eminent” = remarcabil, strălucit; „iminent” = inevitabil și apropiat.',
    hint: 'Pentru calități sau merite deosebite se folosește forma cu „e-” inițial.',
    visualPair: 'atom-brain',
  },
  {
    id: 'alc-16',
    sentenceBefore: 'Gazda ne-a întâmpinat într-o atmosferă ',
    sentenceAfter: ' și relaxată.',
    options: ['familiară', 'familială'],
    correctIndex: 0,
    wrongTease:
      '„Familială” se referă strict la familie, nu la o atitudine prietenoasă și apropiată.',
    correctNote:
      '„Familiar” = prietenos, obișnuit, cunoscut; „familial” = privitor la familie.',
    hint: 'Cuvântul potrivit pentru „apropiat, cunoscut” conține litera „r” spre final.',
    visualPair: 'candy',
  },
  {
    id: 'alc-17',
    sentenceBefore: 'Medicul a consemnat și istoricul ',
    sentenceAfter: ' al pacientului.',
    options: ['familiar', 'familial'],
    correctIndex: 1,
    wrongTease:
      '„Familiar” înseamnă „obișnuit, prietenos”, nu „care aparține familiei”.',
    correctNote:
      '„Familial” = care ține de familie; „familiar” = cunoscut, apropiat.',
    hint: 'Termenul legat direct de rude și de familie se termină în „-ial”.',
    visualPair: 'kidney-nerve',
  },
  {
    id: 'alc-18',
    sentenceBefore: 'Cursul practic are un rol ',
    sentenceAfter: ' față de lecțiile de teorie.',
    options: ['complementar', 'complimentar'],
    correctIndex: 0,
    wrongTease:
      '„Complimentar” înseamnă „măgulitor”, nu „care întregește un tot”.',
    correctNote:
      '„Complementar” = care completează; „complimentar” = laudativ, măgulitor.',
    hint: 'Rădăcina corectă provine de la „complement” (cu „e”), nu de la „compliment”.',
    visualPair: 'binoculars',
  },
  {
    id: 'alc-19',
    sentenceBefore: 'Juriul a urmărit atent ',
    sentenceAfter: ' artistică a tinerilor violoniști.',
    options: ['evaluarea', 'evoluția'],
    correctIndex: 1,
    wrongTease:
      '„Evaluarea” este aprecierea cu note sau calificative, nu prestația ori progresul.',
    correctNote:
      '„Evoluție” = desfășurare, progres, prestație; „evaluare” = apreciere a valorii.',
    hint: 'Pentru progresul sau prestația de pe scenă se folosește termenul cu „o” în prima silabă după „e-”.',
    visualPair: 'atom-brain',
  },
  {
    id: 'alc-20',
    sentenceBefore: 'Consiliul se întrunește în ședința ',
    sentenceAfter: ' din fiecare lună.',
    options: ['ordinală', 'ordinară'],
    correctIndex: 1,
    wrongTease:
      '„Ordinală” arată ordinea numerică (ex. numeral ordinal), nu caracterul obișnuit.',
    correctNote:
      '„Ordinar” = obișnuit, programat regulat; „ordinal” = care indică ordinea.',
    hint: 'Ședința obișnuită lunară se numește „ordinară” (terminată în „-ară”).',
    visualPair: 'court',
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
    hint: 'În dicționarele românești, „locație” desemnează o chirie; folosiți substantivul simplu pentru spațiu.',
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
    hint: 'Căutați verbul românesc încetățenit pentru orientarea atenției spre un scop.',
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
    hint: 'Adverbul „înapoi” este un calc după „back” și trebuie eliminat din formula de apelare.',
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
    hint: 'Clienții nu „servesc” masa altora, ci o „iau” și „mănâncă”.',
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
    hint: 'Înlocuiți „epic” (termen literar) cu un adjectiv propriu pentru un deznodământ surprinzător.',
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
    hint: 'Un text literar nu are un „debut” profesional sau sportiv — folosiți verbul simplu și firesc.',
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
    hint: 'Alegeți verbul românesc simplu pentru schimbarea sălii de clasă.',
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
    hint: 'Un program informatic nu este „ironic/răutăcios” ca o persoană, ci „periculos” sau „dăunător”.',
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
    hint: 'Alegeți formele scurte și firești din dicționar, nu substantivele lungite artificial cu „-itate”.',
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
    hint: 'Înlocuiți anglicismul „topic” cu substantivul românesc propriu pentru ideea discutată.',
  },
  {
    id: 'cult-11',
    pompousSentence: 'Am primit un feedback pozitiv la prezentarea proiectului.',
    highlightedSnobbery: 'feedback pozitiv',
    options: [
      'Am primit aprecieri favorabile la prezentarea proiectului.',
      'Am primit un retur de feedback bun la proiect.',
      'Am receptat un feedback favorizant la prezentare.',
    ],
    correctIndex: 0,
    explanation:
      'Când ne referim la o reacție clară de aprobare, formulările românești „aprecieri favorabile” ori „păreri bune” sunt mult mai firești.',
    hint: 'Alegeți expresia românească simplă pentru impresii bune din partea publicului.',
  },
  {
    id: 'cult-12',
    pompousSentence: 'Participarea la atelier este oferită în mod gratuit tuturor elevilor.',
    highlightedSnobbery: 'în mod gratuit',
    options: [
      'Participarea la atelier este gratuită pentru toți elevii.',
      'Participarea se face per mod gratuit pentru elevi.',
      'Participarea la atelier este oferită cu caracter gratuit.',
    ],
    correctIndex: 0,
    explanation:
      'Locuțiunea greoaie „în mod gratuit” poate fi înlocuită firesc și concis cu adjectivul „gratuită”.',
    hint: 'Eliminați formula birocratică „în mod” și păstrați un singur adjectiv limpede.',
  },
  {
    id: 'cult-13',
    pompousSentence: 'Școala a implementat rapid o soluție pentru biblioteca digitală.',
    highlightedSnobbery: 'a implementat o soluție',
    options: [
      'Școala a aplicat rapid o soluție pentru biblioteca digitală.',
      'Școala a realizat implementarea soluției pentru bibliotecă.',
      'Școala a operaționalizat o soluție digitală.',
    ],
    correctIndex: 0,
    explanation:
      'În contexte uzuale, verbul simplu „a aplica” ori „a introduce” sună mai natural decât lemnosul „a implementat”.',
    hint: 'Alegeți verbul românesc scurt pentru punerea în practică a unei idei.',
  },
  {
    id: 'cult-14',
    pompousSentence: 'Directorul a organizat un scurt briefing înainte de concurs.',
    highlightedSnobbery: 'un scurt briefing',
    options: [
      'Directorul a ținut o scurtă informare înainte de concurs.',
      'Directorul a efectuat un briefing sumar pre-concurs.',
      'Directorul a derulat o ședință de briefing scurt.',
    ],
    correctIndex: 0,
    explanation:
      'Împrumutul englezesc „briefing” poate fi redat clar și elegant în română prin „informare” sau „instructaj”.',
    hint: 'Înlocuiți anglicismul cu substantivul românesc potrivit unei scurte ședințe cu lămuriri.',
  },
  {
    id: 'cult-15',
    pompousSentence: 'Propunerea colegului meu face sens pentru toată clasa.',
    highlightedSnobbery: 'face sens',
    options: [
      'Propunerea colegului meu are sens pentru toată clasa.',
      'Propunerea colegului generează sens la nivel de clasă.',
      'Propunerea face sens logic pentru clasa întreagă.',
    ],
    correctIndex: 0,
    explanation:
      '„A face sens” este un calc mecanic după engleză („make sense”); în limba română corectă spunem „a avea sens”.',
    hint: 'Schimbați verbul calchiat „a face” cu verbul românesc firesc din expresia cu „sens”.',
  },
  {
    id: 'cult-16',
    pompousSentence: 'Doresc să adresez o întrebare clară invitatului nostru.',
    highlightedSnobbery: 'să adresez o întrebare',
    options: [
      'Doresc să îi pun o întrebare clară invitatului nostru.',
      'Doresc să direcționez o întrebare clară invitatului.',
      'Doresc să lansez o adresare de întrebare.',
    ],
    correctIndex: 0,
    explanation:
      'În limba română naturală, întrebările „se pun” („a pune o întrebare”), nu „se adresează” ca scrisorile.',
    hint: 'Folosiți verbul simplu și încetățenit în română pentru formularea unei întrebări.',
  },
  {
    id: 'cult-17',
    pompousSentence: 'Cartea abordează o temă discutată intens la nivel de societate.',
    highlightedSnobbery: 'la nivel de societate',
    options: [
      'Cartea abordează o temă discutată intens în societate.',
      'Cartea tratează tema la palierul de societate.',
      'Cartea abordează o temă per nivel societal.',
    ],
    correctIndex: 0,
    explanation:
      'Formula „la nivel de societate” este un clișeu greoi de limbă de lemn; simplul „în societate” este clar și elegant.',
    hint: 'Reduceți expresia stufoasă la o singură prepoziție simplă.',
  },
  {
    id: 'cult-18',
    pompousSentence: 'Elevul și-a updatat datele de contact în formular.',
    highlightedSnobbery: 'și-a updatat',
    options: [
      'Elevul și-a actualizat datele de contact în formular.',
      'Elevul și-a făcut update la datele din formular.',
      'Elevul și-a re-updatat informațiile de contact.',
    ],
    correctIndex: 0,
    explanation:
      'Verbul englezesc adaptat „a updata” are un echivalent românesc exact și îngrijit: „a actualiza”.',
    hint: 'Folosiți verbul literar românesc format de la adjectivul „actual”.',
  },
  {
    id: 'cult-19',
    pompousSentence: 'Noua lege va produce un impact major asupra școlilor.',
    highlightedSnobbery: 'un impact major',
    options: [
      'Noua lege va avea o influență puternică asupra școlilor.',
      'Noua lege va determina impactări majore la școli.',
      'Noua lege va aduce un impact de magnitudine majoră.',
    ],
    correctIndex: 0,
    explanation:
      'Clișeul „impact major” poate fi înlocuit limpede cu „influență puternică”, „efecte importante” sau „urmări semnificative”.',
    hint: 'Evitați formula de jargon și alegeți cuvinte românești firești.',
  },
  {
    id: 'cult-20',
    pompousSentence: 'Au organizat o întâlnire exclusivistă doar pentru premianți.',
    highlightedSnobbery: 'o întâlnire exclusivistă',
    options: [
      'Au organizat o întâlnire restrânsă doar pentru premianți.',
      'Au organizat un meeting exclusivist pentru premianți.',
      'Au creat o întâlnire cu caracter de exclusivitate.',
    ],
    correctIndex: 0,
    explanation:
      '„Exclusivist” este folosit adesea prețios și impropriu; pentru o adunare cu un număr limitat de participanți se spune „restrânsă”.',
    hint: 'Alegeți adjectivul românesc simplu pentru o întâlnire cu acces limitat.',
  },
];
