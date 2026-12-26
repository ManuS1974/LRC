export interface QuizQuestion {
  id: string;
  source: 'greseli' | 'abateri' | 'ambele';
  category: string;
  question: string;
  options: [string, string, string, string, string];
  correctIndices: number[]; // 1 (70% pool) or 2 (30% pool)
  explanation: string;
  referenceNote: string;
}

export const QUIZ_BANK: QuizQuestion[] = [
  // =====================================================================
  // A. ITEMI CU O SINGURĂ VARIANTĂ CORECTĂ (13 din 18 per test ~ 70%)
  // Cerințe formulate neutru, fără indicii de număr și fără clase morfologice
  // =====================================================================
  {
    id: 'q-s-01',
    source: 'greseli',
    category: 'Exprimare corectă',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Mamei înşişi i-a plăcut enorm de Traian, dar însă nu se merita să îl ierte.”',
    options: [
      'Mamei înseși i-a plăcut enorm Traian, însă nu merita să îl ierte.',
      'Mamei însăși i-a plăcut enorm de Traian, dar nu se merita să îl ierte.',
      'Mamei înseși i-a plăcut enorm de Traian, dar însă nu merita să îl ierte.',
      'Mamei înșile i-a plăcut enorm Traian, însă nu se merita să îl ierte.',
      'Mamei însăși i-a plăcut enorm Traian, dar însă nu merita să îl ierte.',
    ],
    correctIndices: [0],
    explanation:
      'Forma corectă pentru „mamei” este „înseși” (nu „înșiși” sau „însăși”). Alăturarea „dar însă” este un pleonasm, „a merita” se folosește fără „se” („nu merita”), iar „a-i plăcea de cineva” este nerecomandat în registrul literar standard (corect: „i-a plăcut enorm Traian”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 1',
  },
  {
    id: 'q-s-02',
    source: 'greseli',
    category: 'Exprimare corectă',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Eu, personal, nu-l refuz pe nimenea, conlucrez împreună cu toţi.”',
    options: [
      'Eu, personal, nu-l refuz pe nimeni, conlucrez cu toți.',
      'Eu, personal, nu-l refuz pe nimenea, conlucrez cu toți.',
      'Eu, personal, nu-l refuz pe nimeni, conlucrez împreună cu toți.',
      'Eu, personal, nu refuz pe nimenea, conlucrez împreună cu toți.',
      'Eu, personal, îl refuz pe nimeni, conlucrez cu toți.',
    ],
    correctIndices: [0],
    explanation:
      'Forma literară corectă este „nimeni” (nu „nimenea”), iar „conlucrez împreună” constituie un pleonasm, deoarece „a conlucra” înseamnă a lucra împreună.',
    referenceNote: 'Soluțiile corecte — Exercițiul 3',
  },
  {
    id: 'q-s-03',
    source: 'greseli',
    category: 'Ortografie și pleonasm',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „În ceea ce privesc problemele delicvenţei, nu pot ca să mă pronunţ.”',
    options: [
      'În ceea ce privesc problemele delincvenței, nu pot să mă pronunț.',
      'În ceea ce privește problemele delicvenței, nu pot să mă pronunț.',
      'În ceea ce privește problemele delincvenței, nu pot să mă pronunț.',
      'În ceea ce privește problemele delincvenței, nu pot ca să mă pronunț.',
      'În ceea ce privesc problemele delicvenței, nu pot ca să mă pronunț.',
    ],
    correctIndices: [2],
    explanation:
      'Formula corectă este „În ceea ce privește” (invariabilă la singular), termenul normat este „delincvenței” (nu „delicvenței”), iar „ca” din „ca să” se elimină atunci când nu există alte cuvinte intercalate.',
    referenceNote: 'Soluțiile corecte — Exercițiul 5',
  },
  {
    id: 'q-s-04',
    source: 'greseli',
    category: 'Acord și forme corecte',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Copii ai cărei mamă este salariată le-am adus o caramelă.”',
    options: [
      'Copiilor a căror mamă este salariată le-am adus o caramea.',
      'Copiilor ai cărei mamă este salariată le-am adus o caramea.',
      'Copii a căror mamă este salariată le-am adus o caramelă.',
      'Copiilor a cărei mamă este salariată le-am adus o caramea.',
      'Copiilor al căror mamă este salariată le-am adus o caramelă.',
    ],
    correctIndices: [0],
    explanation:
      'Formele corecte sunt „Copiilor”, „a căror mamă” („a” se raportează la „mamă”, iar „căror” la „copiilor”) și „o caramea” (nu „caramelă”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 6',
  },
  {
    id: 'q-s-05',
    source: 'greseli',
    category: 'Ortografie și forme corecte',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „El se râdea de toţi cheflii, de zarzavagiii şi de vizitiii.” (sg. chefliu)',
    options: [
      'El râdea de toți cheflii, de zarzavagiii și de vizitiii.',
      'El râdea de toți chefliii, de zarzavagiii și de vizitiii.',
      'El râdea de toți chefliii, de zarzavagii și de vizitii.',
      'El se râdea de toți chefliii, de zarzavagii și de vizitii.',
      'El râdea de toți cheflii, de zarzavagii și de vizitiii.',
    ],
    correctIndices: [2],
    explanation:
      'Forma corectă este „El râdea” (fără „se”), „toți chefliii” (cu 3 „i”), „de zarzavagii” și „de vizitii” (cu 2 „i” după „toți”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 7',
  },
  {
    id: 'q-s-06',
    source: 'greseli',
    category: 'Exprimare și derivare',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Nu-i zii despre birjerie, nu e o afacere pentru el.”',
    options: [
      'Nu-i zi despre birjărie, nu e o afacere pentru el.',
      'Nu-i zice despre birjărie, nu e o afacere pentru el.',
      'Nu-i zice despre birjerie, nu e o afacere pentru el.',
      'Nu-i zii despre birjărie, nu e o afacere pentru el.',
      'Nu-i zi despre birjerie, nu e o afacere pentru el.',
    ],
    correctIndices: [1],
    explanation:
      'În construcția negativă, forma corectă este „Nu-i zice” (nu „nu-i zi” sau „nu-i zii”), iar cuvântul normat este „birjărie” (nu „birjerie”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 9',
  },
  {
    id: 'q-s-07',
    source: 'greseli',
    category: 'Exprimare și ortografie',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Din cauza sfatului părinţiilor a reuşit la examen, mai îţi aduci aminte?”',
    options: [
      'Datorită sfatului părinților a reușit la examen, mai îți aduci aminte?',
      'Din cauza sfatului părinților a reușit la examen, îți mai aduci aminte?',
      'Datorită sfatului părinților a reușit la examen, îți mai aduci aminte?',
      'Datorită sfatului părințiilor a reușit la examen, îți mai aduci aminte?',
      'Din cauza sfatului părințiilor a reușit la examen, mai îți aduci aminte?',
    ],
    correctIndices: [2],
    explanation:
      'Pentru un rezultat pozitiv (reușita la examen) se folosește „Datorită” (nu „Din cauza”). Se scrie „părinților” (cu doi „i”), iar ordinea firească este „îți mai aduci aminte” (nu „mai îți aduci”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 10',
  },
  {
    id: 'q-s-08',
    source: 'greseli',
    category: 'Exprimare și pleonasm',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Îi lipsea o sandală şi nu mai avea bani decât doar de o mingie.”',
    options: [
      'Îi lipsea o sandală și nu mai avea bani decât de o minge.',
      'Îi lipsea o sanda și nu mai avea bani doar de o minge.',
      'Îi lipsea o sanda și nu mai avea bani decât de o minge.',
      'Îi lipsea o sanda și nu mai avea bani decât doar de o minge.',
      'Îi lipsea o sandală și nu mai avea bani decât de o mingie.',
    ],
    correctIndices: [2],
    explanation:
      'Formele corecte sunt „o sanda” (nu „sandală”) și „o minge” (nu „mingie”), iar „decât doar” este pleonastic (într-un enunț negativ rămâne „decât”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 13',
  },
  {
    id: 'q-s-09',
    source: 'greseli',
    category: 'Forme normate',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Un piepten îi trebuie, nu un foarfece, dacă vrea să îşi facă freza.”',
    options: [
      'Un pieptăn îi trebuie, nu o foarfecă, dacă vrea să își facă freza.',
      'Un pieptene îi trebuie, nu un foarfece, dacă vrea să își facă freza.',
      'Un piepten îi trebuie, nu o foarfecă, dacă vrea să își facă freza.',
      'Un pieptăn îi trebuie, nu o foarfece, dacă vrea să își facă freza.',
      'Un pieptene îi trebuie, nu o foarfece, dacă vrea să își facă freza.',
    ],
    correctIndices: [0],
    explanation:
      'Formele literare normate sunt „pieptăn” (nu „piepten”) și „o foarfecă” (nu „un foarfece”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 18',
  },
  {
    id: 'q-s-10',
    source: 'greseli',
    category: 'Ortografie și exprimare',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Fi-re-aş al naibi, am uitat complet de şoseata pierdută!”',
    options: [
      'Fir-aș al naibi, am uitat complet de șoseta pierdută!',
      'Fi-re-aș al naibii, am uitat complet de șoseta pierdută!',
      'Fir-aș al naibii, am uitat complet de șoseata pierdută!',
      'Fir-aș al naibii, am uitat complet de șoseta pierdută!',
      'Fi-r-aș al naibii, am uitat complet de șoseta pierdută!',
    ],
    correctIndices: [3],
    explanation:
      'Formele literare corecte sunt „Fir-aș al naibii” (cu cratimă după „Fir-” și doi „i” la „naibii”) și „șoseta” (nu „șoseata”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 19',
  },
  {
    id: 'q-s-11',
    source: 'greseli',
    category: 'Acord și ortografie',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Astăzi se dă examene grele şi numai datorită neatenţiei poţi greşii.”',
    options: [
      'Astăzi se dau examene grele și numai din cauza neatenției poți greși.',
      'Astăzi se dau examene grele și numai datorită neatenției poți greși.',
      'Astăzi se dă examene grele și numai din cauza neatenției poți greși.',
      'Astăzi se dau examene grele și numai din cauza neatenției poți greșii.',
      'Astăzi se dau examene grele și numai datorită neatenției poți greșii.',
    ],
    correctIndices: [0],
    explanation:
      'Se acordă „se dau examene grele”, pentru o consecință negativă se folosește „din cauza” (nu „datorită”), iar forma „poți greși” se scrie cu un singur „i”.',
    referenceNote: 'Soluțiile corecte — Exercițiul 21',
  },
  {
    id: 'q-s-12',
    source: 'greseli',
    category: 'Exprimare și lexic',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Ioana, ţie însăţi îţi plac albaştrii ochi ai actorului sau ploverul lui?”',
    options: [
      'Ioana, ție însăți îți plac albaștrii ochi ai actorului sau puloverul lui?',
      'Ioana, ție înseți îți plac albaștri ochi ai actorului sau puloverul lui?',
      'Ioana, ție înseți îți plac albaștrii ochi ai actorului sau puloverul lui?',
      'Ioana, ție înșiți îți plac albaștrii ochi ai actorului sau puloverul lui?',
      'Ioana, ție înseți îți plac albaștrii ochi ai actorului sau ploverul lui?',
    ],
    correctIndices: [2],
    explanation:
      'Formele corecte sunt „ție înseți” (nu „însăți”), „albaștrii ochi” și „puloverul” (nu „ploverul”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 24',
  },
  {
    id: 'q-s-13',
    source: 'greseli',
    category: 'Ortografie și forme normate',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „După ce absolveşte liceul, dă la Facultate, mai de vreme sau mai târziu.”',
    options: [
      'După ce absolvește liceul, dă la facultate, mai devreme sau mai târziu.',
      'După ce absolvă liceul, dă la facultate, mai devreme sau mai târziu.',
      'După ce absolvă liceul, dă la Facultate, mai de vreme sau mai târziu.',
      'După ce absolvește liceul, dă la facultate, mai de vreme sau mai târziu.',
      'După ce absolvește liceul, dă la Facultate, mai de vreme sau mai târziu.',
    ],
    correctIndices: [1],
    explanation:
      'Forma literară este „absolvă” (nu „absolvește”), „facultate” se scrie cu inițială mică, iar „devreme” se scrie într-un singur cuvânt.',
    referenceNote: 'Soluțiile corecte — Exercițiul 26',
  },
  {
    id: 'q-s-14',
    source: 'greseli',
    category: 'Paronime și proprietatea termenilor',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Regizorii preferă ecranizarea filmelor cunoscute, chiar acum toarnă cu actorii o nouă secvenţă.”',
    options: [
      'Regizorii preferă ecranizarea filmelor cunoscute, chiar acum turnează cu actorii o nouă secvență.',
      'Regizorii preferă ecranizarea romanelor cunoscute, chiar acum toarnă cu actorii o nouă secvență.',
      'Regizorii preferă ecranizarea romanelor cunoscute, chiar acum turnează cu actorii o nouă secvență.',
      'Regizorii preferă ecranizarea cărților cunoscute, chiar acum toarnă cu actorii o nouă secvență.',
      'Regizorii preferă filmarea filmelor cunoscute, chiar acum turnează cu actorii o nouă secvență.',
    ],
    correctIndices: [2],
    explanation:
      '„Ecranizarea” vizează opere literare (romane, cărți), nu filme. Cu sensul „a realiza un film”, forma corectă este „turnează” (nu „toarnă”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 33 & Abateri 2.4',
  },
  {
    id: 'q-s-15',
    source: 'greseli',
    category: 'Ortografie și forme normate',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Îi va pare oare bine să vină abea în ultimile secunde?”',
    options: [
      'Îi va pare oare bine să vină abia în ultimele secunde?',
      'Îi va părea oare bine să vină abea în ultimele secunde?',
      'Îi va părea oare bine să vină abia în ultimile secunde?',
      'Îi va părea oare bine să vină abia în ultimele secunde?',
      'Îi va pare oare bine să vină abia în ultimile secunde?',
    ],
    correctIndices: [3],
    explanation:
      'Formele corecte sunt „Îi va părea” (nu „va pare”), „abia” (nu „abea”) și „ultimele” (nu „ultimile”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 34',
  },
  {
    id: 'q-s-16',
    source: 'greseli',
    category: 'Ortografie și pleonasm',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Ultimile informaţii vorbesc depre un scurt circuit ca şi cauză a incendiului.”',
    options: [
      'Ultimele informații vorbesc despre un scurtcircuit ca și cauză a incendiului.',
      'Ultimele informații vorbesc despre un scurtcircuit drept cauză a incendiului.',
      'Ultimile informații vorbesc despre un scurt circuit drept cauză a incendiului.',
      'Ultimele informații vorbesc despre un scurt-circuit drept cauză a incendiului.',
      'Ultimele informații vorbesc despre un scurt circuit ca și cauză a incendiului.',
    ],
    correctIndices: [1],
    explanation:
      'Se scrie „Ultimele”, „despre” (fără omiterea lui „s”), „scurtcircuit” legat, iar în locul formulei „ca și cauză” se folosește „drept cauză”.',
    referenceNote: 'Soluțiile corecte — Exercițiul 43',
  },
  {
    id: 'q-s-17',
    source: 'greseli',
    category: 'Ortoepie și ortografie',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Imóbilul optura complect priveliştea spre eleşteu.”',
    options: [
      'Imóbilul optura complet priveliștea spre heleșteu.',
      'Imóbilul obtura complect priveliștea spre heleșteu.',
      'Imóbilul obtura complet priveliștea spre eleșteu.',
      'Imóbilul obtura complet priveliștea spre heleșteu.',
      'Imóbilul optura complect priveliștea spre eleșteu.',
    ],
    correctIndices: [3],
    explanation:
      'Accentul „imóbil” este corect, iar formele literare normate sunt „obtura” (nu „optura”), „complet” (nu „complect”) și „heleșteu” (nu „eleșteu”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 47',
  },
  {
    id: 'q-s-18',
    source: 'greseli',
    category: 'Exprimare corectă',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Din punctul ministerului de vedere munca este apreciată clar pozitiv.”',
    options: [
      'Din punctul de vedere al ministerului, munca este clar apreciată.',
      'Din punctul de vedere al ministerului, munca este apreciată clar pozitiv.',
      'Din punctul de vedere a ministerului, munca este clar apreciată.',
      'Din punct de vedere al ministerului, munca este apreciată clar pozitiv.',
      'Din punctul ministerului de vedere, munca este clar apreciată.',
    ],
    correctIndices: [0],
    explanation:
      'Expresia „din punctul de vedere” nu se desparte, iar „apreciată” include deja sensul pozitiv (deci „apreciată clar pozitiv” este pleonasm). Varianta integral corectă este: „Din punctul de vedere al ministerului, munca este clar apreciată.”',
    referenceNote: 'Soluțiile corecte — Exercițiul 49 (revizuit)',
  },
  {
    id: 'q-s-19',
    source: 'greseli',
    category: 'Cultism și pleonasm',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Opţiunile lor l-au confuzionat total şi complet, cât şi ireversibil.”',
    options: [
      'Opțiunile lor l-au derutat total și complet, cât și ireversibil.',
      'Opțiunile lor l-au confuzionat complet și ireversibil.',
      'Opțiunile lor l-au derutat complet și ireversibil.',
      'Opțiunile lor l-au derutat total, cât și ireversibil.',
      'Opțiunile lor l-au confuzionat total și ireversibil.',
    ],
    correctIndices: [2],
    explanation:
      '„A confuziona” nu este normat (corect: „a deruta”); „total și complet” este pleonasm, iar „cât și” fără „atât” este greșit.',
    referenceNote: 'Soluțiile corecte — Exercițiul 52 & Abateri 2.9',
  },
  {
    id: 'q-s-20',
    source: 'greseli',
    category: 'Ortografie și forme normate',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Tu văzusei că trebuieşte înţelepciune în rezolvarea acestui caz, nu egzistă altă obțiune.”',
    options: [
      'Tu văzuseși că trebuie înțelepciune în rezolvarea acestui caz, nu există altă opțiune.',
      'Tu văzusei că trebuie înțelepciune în rezolvarea acestui caz, nu există altă opțiune.',
      'Tu văzuseși că trebuiește înțelepciune în rezolvarea acestui caz, nu există altă opțiune.',
      'Tu văzuseși că trebuie înțelepciune în rezolvarea acestui caz, nu există altă obțiune.',
      'Tu văzuseși că trebuie înțelepciune în rezolvarea acestui caz, nu egzistă altă opțiune.',
    ],
    correctIndices: [0],
    explanation:
      'Formele corecte sunt „Tu văzuseși” (cu „-și”), „trebuie” (nu „trebuiește”), „există” și „opțiune”.',
    referenceNote: 'Soluțiile corecte — Exercițiul 54',
  },
  {
    id: 'q-s-21',
    source: 'greseli',
    category: 'Ortografie și forme normate',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Cea mai bine studiată este matematica, noi văzusem de mult acest lucru.”',
    options: [
      'Cea mai bine studiată este matematica, noi văzuserăm demult acest lucru.',
      'Cel mai bine studiată este matematica, noi văzusem de mult acest lucru.',
      'Cel mai bine studiată este matematica, noi văzuserăm acest lucru.',
      'Cea mai bine studiată este matematica, noi văzusem demult acest lucru.',
      'Cel mai bine studiată este matematica, noi văzurăm de mult acest lucru.',
    ],
    correctIndices: [2],
    explanation:
      'Forma corectă este „Cel mai bine studiată” (nu „Cea mai bine studiată”, deoarece „cel” rămâne neschimbat înaintea lui „mai bine”) și „noi văzuserăm acest lucru” (fără construcția redundantă „de mult”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 55 (revizuit)',
  },
  {
    id: 'q-s-22',
    source: 'greseli',
    category: 'Ortografie și exprimare',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „I-am spus la doamna de biologie şi îi spun şi colegei însăşi că e foarte grea materia, fi-re-ar al naibi!”',
    options: [
      'I-am spus doamnei de biologie și îi spun și colegei însăși că e foarte grea materia, fir-ar al naibii!',
      'I-am spus la doamna de biologie și îi spun și colegei înseși că e foarte grea materia, fir-ar al naibii!',
      'I-am spus doamnei de biologie și îi spun și colegei înseși că e foarte grea materia, fir-ar al naibii!',
      'I-am spus doamnei de biologie și îi spun și colegei înseși că e foarte grea materia, fi-re-ar al naibii!',
      'I-am spus doamnei de biologie și îi spun și colegei înșiși că e foarte grea materia, fir-ar al naibii!',
    ],
    correctIndices: [2],
    explanation:
      'Formele corecte sunt „doamnei de biologie” (nu „la doamna”), „colegei înseși” (nu „însăși”) și „fir-ar al naibii!”.',
    referenceNote: 'Soluțiile corecte — Exercițiul 67',
  },
  {
    id: 'q-s-23',
    source: 'greseli',
    category: 'Acord și exprimare',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Dat fiind rezultatele, se putea considera mulţumit, dar nu ştia ce-s cu astea.”',
    options: [
      'Date fiind rezultatele, se putea considera mulțumit, dar nu știa ce-i cu astea.',
      'Dat fiind rezultatele, se putea considera mulțumit, dar nu știa ce-i cu astea.',
      'Date fiind rezultatele, se putea considera mulțumit, dar nu știa ce-s cu astea.',
      'Date fiind rezultatele, se putea considera mulțumit, dar nu știa ce sunt cu astea.',
      'Dați fiind rezultatele, se putea considera mulțumit, dar nu știa ce-i cu astea.',
    ],
    correctIndices: [0],
    explanation:
      'Se acordă „Date fiind rezultatele” (nu „Dat fiind”), iar formularea corectă este „ce-i cu astea” (nu „ce-s cu astea”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 73',
  },
  {
    id: 'q-s-24',
    source: 'greseli',
    category: 'Forme normate',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „La ce mai ne trebuie servici dacă salarul e aşa de mic în România?”',
    options: [
      'La ce ne mai trebuie servici dacă salariul e așa de mic în România?',
      'La ce mai ne trebuie serviciu dacă salariul e așa de mic în România?',
      'La ce ne mai trebuie serviciu dacă salariul e așa de mic în România?',
      'La ce ne mai trebuie serviciu dacă salarul e așa de mic în România?',
      'La ce mai ne trebuie servici dacă salarul e așa de mic în România?',
    ],
    correctIndices: [2],
    explanation:
      'Ordinea corectă este „ne mai trebuie” (nu „mai ne trebuie”), iar formele literare ale cuvintelor sunt „serviciu” și „salariul”.',
    referenceNote: 'Soluțiile corecte — Exercițiul 74',
  },
  {
    id: 'q-s-25',
    source: 'greseli',
    category: 'Acord și forme normate',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Le scria dragelor sale prietene din tabără despre munţii ai căror vârfuri ajungeau la cer.”',
    options: [
      'Le scria dragelor sale prietene din tabără despre munții ale căror vârfuri ajungeau la cer.',
      'Le scria dragilor sale prietene din tabără despre munții ale căror vârfuri ajungeau la cer.',
      'Le scria dragilor sale prietene din tabără despre munții ai căror vârfuri ajungeau la cer.',
      'Le scria dragilor sale prietene din tabără despre munții a căror vârfuri ajungeau la cer.',
      'Le scria dragelor sale prietene din tabără despre munții al căror vârfuri ajungeau la cer.',
    ],
    correctIndices: [1],
    explanation:
      'Formele corecte sunt „dragilor sale prietene” și „munții ale căror vârfuri” („ale” se acordă cu „vârfuri”, iar „căror” cu „munții”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 84',
  },
  {
    id: 'q-s-26',
    source: 'greseli',
    category: 'Ortografie și exprimare',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Nu ştia care o preferi şi care v-a funcţiona în continu.”',
    options: [
      'Nu știa pe care o preferi și care va funcționa încontinuu.',
      'Nu știa care o preferi și care va funcționa încontinuu.',
      'Nu știa pe care o preferi și care v-a funcționa încontinuu.',
      'Nu știa pe care o preferi și care va funcționa în continuu.',
      'Nu știa pe care o preferi și care va funcționa în continu.',
    ],
    correctIndices: [0],
    explanation:
      'Construcția corectă este „pe care o preferi”, „va funcționa” (fără cratimă) și „încontinuu” (într-un singur cuvânt, cu doi „u”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 88',
  },
  {
    id: 'q-s-27',
    source: 'greseli',
    category: 'Exprimare și contaminație',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Îi creem un fals prestigiu, ori el nu merită, drept pentru care îl vom ignora.”',
    options: [
      'Îi creăm un fals prestigiu, ori el nu merită, drept pentru care îl vom ignora.',
      'Îi creem un fals prestigiu, or el nu merită, drept care îl vom ignora.',
      'Îi creăm un fals prestigiu, or el nu merită, drept care îl vom ignora.',
      'Îi creăm un fals prestigiu, or el nu merită, drept pentru care îl vom ignora.',
      'Îi creem un fals prestigiu, ori el nu merită, drept care îl vom ignora.',
    ],
    correctIndices: [2],
    explanation:
      'Formele corecte sunt „Îi creăm” (nu „creem”), „or” cu sensul „însă” (nu „ori”) și „drept care” (nu contaminația „drept pentru care”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 90 & Abateri 2.5',
  },
  {
    id: 'q-s-28',
    source: 'greseli',
    category: 'Sensul cuvintelor și ortografie',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Era suspicios de înbolnăvire şi doctorul i-a sugestionat investigaţii suplimentare.”',
    options: [
      'Era suspect de îmbolnăvire și doctorul i-a sugestionat investigații suplimentare.',
      'Era suspect de îmbolnăvire și doctorul i-a sugerat investigații suplimentare.',
      'Era suspicios de îmbolnăvire și doctorul i-a sugerat investigații suplimentare.',
      'Era suspect de înbolnăvire și doctorul i-a sugerat investigații suplimentare.',
      'Era suspicios de îmbolnăvire și doctorul i-a sugestionat investigații suplimentare.',
    ],
    correctIndices: [1],
    explanation:
      '„Suspicios” înseamnă bănuitor / neîncrezător, pe când „suspect” înseamnă bănuit de ceva. Înainte de „b” se scrie „m” („îmbolnăvire”), iar „a sugestiona” înseamnă a influența, nu „a sugera”.',
    referenceNote: 'Soluțiile corecte — Exercițiul 91 & Abateri 2.9',
  },
  {
    id: 'q-s-29',
    source: 'greseli',
    category: 'Cultism și ortografie',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Rata de promovabilitate la bacaloreat a fost de 76%, dar poate fi credibilă o creştere a sa.”',
    options: [
      'Rata de promovare la bacalaureat a fost de 76%, dar poate fi credibilă o creștere a sa.',
      'Rata de promovabilitate la bacalaureat a fost de 76%, dar poate fi plauzibilă o creștere a sa.',
      'Rata de promovare la bacaloreat a fost de 76%, dar poate fi plauzibilă o creștere a sa.',
      'Rata de promovare la bacalaureat a fost de 76%, dar poate fi plauzibilă o creștere a sa.',
      'Rata de promovabilitate la bacaloreat a fost de 76%, dar poate fi credibilă o creștere a sa.',
    ],
    correctIndices: [3],
    explanation:
      '„Promovabilitate” este cultism pentru „promovare”, grafia corectă este „bacalaureat”, iar o creștere poate fi „plauzibilă” (sau „posibilă”), nu „credibilă”.',
    referenceNote: 'Soluțiile corecte — Exercițiul 92 & Abateri 2.9',
  },
  {
    id: 'q-s-30',
    source: 'greseli',
    category: 'Ortografie (DOOM 3)',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Era dornic să mănânce spaghetti cu mortadela şi mozarela.”',
    options: [
      'Era dornic să mănânce spaghete cu mortadella și mozzarella.',
      'Era dornic să mănânce spaghetti cu mortadella și mozzarella.',
      'Era dornic să mănânce spaghete cu mortadela și mozarella.',
      'Era dornic să mănânce spaghete cu mortadella și mozarella.',
      'Era dornic să mănânce spaghette cu mortadella și mozzarella.',
    ],
    correctIndices: [0],
    explanation:
      'Conform normelor DOOM, forma adaptată este „spaghete”, în timp ce „mortadella” și „mozzarella” își păstrează grafia originară.',
    referenceNote: 'Soluțiile corecte — Exercițiul 101',
  },
  {
    id: 'q-s-31',
    source: 'greseli',
    category: 'Ortografie și forme normate',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „I-ar place să cumpere o pizză cu mult cașcaval sau două pizze fără carne şi două cole.”',
    options: [
      'I-ar plăcea să cumpere o pizză cu mult cașcaval sau două pizze fără carne și două cole.',
      'I-ar place să cumpere o pizza cu mult cașcaval sau două pizze fără carne și două cole.',
      'I-ar plăcea să cumpere o pizza cu mult cașcaval sau două pizze fără carne și două cola.',
      'I-ar plăcea să cumpere o pizza cu mult cașcaval sau două pizza fără carne și două cole.',
      'I-ar place să cumpere o pizză cu mult cașcaval sau două pizze fără carne și două cola.',
    ],
    correctIndices: [2],
    explanation:
      'Formele corecte sunt „I-ar plăcea” (nu „I-ar place”), „o pizza” și „două cola” (invariabil).',
    referenceNote: 'Soluțiile corecte — Exercițiul 102',
  },
  {
    id: 'q-s-32',
    source: 'greseli',
    category: 'Exprimare corectă',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Datorită interesului ridicat pentru lectură şi al profesorului, elevii au luat note bune la olimpiadă.”',
    options: [
      'Datorită interesului ridicat pentru lectură și al profesorului, elevii au luat note bune la olimpiadă.',
      'Din cauza interesului ridicat pentru lectură și profesorului, elevii au luat note bune la olimpiadă.',
      'Datorită interesului ridicat pentru lectură și profesorului, elevii au luat note bune la olimpiadă.',
      'Datorită interesului ridicat pentru lectură și a profesorului, elevii au luat note bune la olimpiadă.',
      'Datorită interesului ridicat pentru lectură cât și al profesorului, elevii au luat note bune la olimpiadă.',
    ],
    correctIndices: [2],
    explanation:
      'După „Datorită”, al doilea termen („profesorului”) nu primește „al” sau „a”: „Datorită interesului ridicat pentru lectură și profesorului”.',
    referenceNote: 'Soluțiile corecte — Exercițiul 108',
  },
  {
    id: 'q-s-33',
    source: 'greseli',
    category: 'Exprimare și acord',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Ca și artist era creeativă, din cauza ei a apărut cel mai interesant blog, diferit de a multelor altor persoane.”',
    options: [
      'Ca artistă era creativă, datorită ei a apărut cel mai interesant blog, diferit de al multor altor persoane.',
      'Ca și artistă era creativă, datorită ei a apărut cel mai interesant blog, diferit de al multor altor persoane.',
      'Ca artistă era creativă, din cauza ei a apărut cel mai interesant blog, diferit de a multelor altor persoane.',
      'Ca artist era creativă, datorită ei a apărut cel mai interesant blog, diferit de al multelor persoane.',
      'Ca artistă era creeativă, datorită ei a apărut cel mai interesant blog, diferit de al multor altor persoane.',
    ],
    correctIndices: [0],
    explanation:
      'Corect: „Ca artistă” (fără „ca și”), „creativă” (cu un singur „e”), „datorită ei” (efect pozitiv) și „diferit de al multor altor persoane” (fără „-le-” în „multelor”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 110',
  },
  {
    id: 'q-s-34',
    source: 'abateri',
    category: 'Contradicții de sens',
    question:
      'Selectați formularea sau formulările care conțin o contradicție internă (incompatibilitate de sens între termeni):',
    options: [
      'a aniversa un număr de ani',
      'a colabora bine între ei',
      'a privi retrospectiv spre viitor',
      'a anticipa dinainte',
      'a reveni ulterior',
    ],
    correctIndices: [2],
    explanation:
      '„A privi retrospectiv spre viitor” este o contradicție internă („retrospectiv” privește spre trecut, opus lui „viitor”). Celelalte patru variante sunt pleonasme.',
    referenceNote: 'Abateri lingvistice frecvente — Secțiunea 2.3',
  },
  {
    id: 'q-s-35',
    source: 'abateri',
    category: 'Cultisme și clișee',
    question:
      'Identificați varianta sau variantele care înlocuiesc firesc enunțul pseudocult „Autorul recidivează în anul 1930 cu un alt roman de succes”:',
    options: [
      'Autorul revine în anul 1930 cu un alt roman de succes.',
      'Autorul debutează în anul 1930 cu un alt roman de succes.',
      'Autorul riscă în anul 1930 cu un alt roman de succes.',
      'Autorul implementează în anul 1930 un alt roman de succes.',
      'Autorul se resetează în anul 1930 cu un alt roman de succes.',
    ],
    correctIndices: [0],
    explanation:
      '„A recidiva” are sens negativ (a repeta o faptă rea / greșeală); în contextul apariției unei cărți de succes, formularea firească este „Autorul revine...”.',
    referenceNote: 'Abateri lingvistice frecvente — Secțiunea 2.9',
  },
  {
    id: 'q-s-36',
    source: 'abateri',
    category: 'Sensul cuvintelor',
    question:
      'Marcați afirmația sau afirmațiile exacte cu privire la folosirea termenului „a sugestiona” în enunțul „Doctorul i-a sugestionat investigații suplimentare”:',
    options: [
      '„A sugestiona” înseamnă a influența psihic; corect este „i-a sugerat”.',
      '„A sugestiona” este sinonim perfect cu „a sugera”, deci enunțul este corect.',
      '„A sugestiona” înseamnă a impune obligatoriu; corect este „i-a obligat”.',
      '„A sugestiona” înseamnă a recomanda medical; corect este „i-a prescris”.',
      '„A sugestiona” înseamnă a bănui; corect este „i-a suspicionat”.',
    ],
    correctIndices: [0],
    explanation:
      '„A sugestiona pe cineva” înseamnă „a influența”, nu „a sugera”. Corect: „doctorul i-a sugerat investigații suplimentare”.',
    referenceNote: 'Abateri lingvistice frecvente — Secțiunea 2.9 & Soluția 91',
  },
  {
    id: 'q-s-37',
    source: 'abateri',
    category: 'Sensul cuvintelor',
    question:
      'Bifați explicația sau explicațiile corecte privind sensul propriu al cuvântului „alternativă” în limba română îngrijită:',
    options: [
      'O simplă soluție sau opțiune individuală dintr-o listă.',
      'Posibilitatea de a alege între mai multe situații, posibilități sau opțiuni.',
      'O decizie obligatorie impusă de o autoritate.',
      'O variantă secundară, mai slabă calitativ decât prima.',
      'Orice procedură tehnică de rezolvare a unui conflict.',
    ],
    correctIndices: [1],
    explanation:
      '„Alternativă” desemnează posibilitatea de a alege între mai multe situații, posibilități sau opțiuni, și nu trebuie folosit impropriu în locul lui „soluție” sau „opțiune”.',
    referenceNote: 'Abateri lingvistice frecvente — Secțiunea 2.9 (nota 2)',
  },
  {
    id: 'q-s-38',
    source: 'greseli',
    category: 'Acord și forme normate',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Coperta cărţii considerată deosebită l-a impresionat prin cele doisprezece culori.”',
    options: [
      'Coperta cărții considerate deosebite l-a impresionat prin cele douăsprezece culori.',
      'Coperta cărții considerată deosebită l-a impresionat prin cele douăsprezece culori.',
      'Coperta cărții considerate deosebite l-a impresionat prin cele doisprezece culori.',
      'Coperta cărții considerată deosebite l-a impresionat prin cele douăsprezece culori.',
      'Coperta cărții considerate deosebită l-a impresionat prin cele doisprezece culori.',
    ],
    correctIndices: [0],
    explanation:
      'Forma corectă acordă „considerate deosebite” cu „cărții” și folosește „douăsprezece culori” (nu „doisprezece culori”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 77',
  },
  {
    id: 'q-s-39',
    source: 'greseli',
    category: 'Ortografie și forme normate',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Scandalagiii indivizi îl jigneau pe fi-su şi vorbeau urât şi maică-ti.”',
    options: [
      'Scandalagiii indivizi îl jigneau pe fiu-su și vorbeau urât și maică-tii.',
      'Scandalagii indivizi îl jigneau pe fiu-su și vorbeau urât și maică-ti.',
      'Scandalagiii indivizi îl jigneau pe fi-su și vorbeau urât și maică-tii.',
      'Scandalagiii indivizi îl jigneau pe fiu-su și vorbeau urât și maică-ti.',
      'Scandalagii indivizi îl jigneau pe fi-su și vorbeau urât și maică-tii.',
    ],
    correctIndices: [0],
    explanation:
      'Formele corecte sunt „Scandalagiii” (cu 3 „i”), „fiu-su” (nu „fi-su”) și „maică-tii” (cu 2 „i”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 79',
  },
  {
    id: 'q-s-40',
    source: 'greseli',
    category: 'Exprimare și ortografie',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Vroia să aibe totul şi a ieşit înaintea la trei colegi, la cinzeci de minute înaintea lor.”',
    options: [
      'Voia să aibă totul și a ieșit înaintea a trei colegi, la cincizeci de minute înaintea lor.',
      'Vroia să aibă totul și a ieșit înaintea a trei colegi, la cincizeci de minute înaintea lor.',
      'Voia să aibe totul și a ieșit înaintea a trei colegi, la cinzeci de minute înaintea lor.',
      'Voia să aibă totul și a ieșit înaintea la trei colegi, la cincizeci de minute înaintea lor.',
      'Vroia să aibe totul și a ieșit înaintea la trei colegi, la cinzeci de minute înaintea lor.',
    ],
    correctIndices: [0],
    explanation:
      'Formele corecte sunt „Voia” (nu contaminația „vroia”), „să aibă” (nu „să aibe”), „înaintea a trei colegi” (nu „la”) și „cincizeci” (nu „cinzeci”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 81',
  },
  {
    id: 'q-s-41',
    source: 'greseli',
    category: 'Exprimare și acord',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „A procedat asemenea celorlaltor persoane şi a prietenelor copilului.”',
    options: [
      'A procedat asemenea celorlalte persoane și prietenelor copilului.',
      'A procedat asemenea celorlaltor persoane și prietenelor copilului.',
      'A procedat asemenea celorlalte persoane și a prietenelor copilului.',
      'A procedat asemenea celorlalți persoane și prietenelor copilului.',
      'A procedat asemenea a celorlalte persoane și a prietenelor copilului.',
    ],
    correctIndices: [0],
    explanation:
      '„Celorlaltor” este un pleonasm gramatical (corect: „celorlalte persoane”), iar al doilea termen rămâne „și prietenelor copilului” (fără „a”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 104 & Abateri 2.2',
  },
  {
    id: 'q-s-42',
    source: 'greseli',
    category: 'Exprimare și ortografie',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Îmi trebuieşte orice sfat al unui prieten bun de-a meu.”',
    options: [
      'Îmi trebuie orice sfat al unui prieten bun de-ai mei.',
      'Îmi trebuiește orice sfat al unui prieten bun de-ai mei.',
      'Îmi trebuie orice sfat al unui prieten bun de-a meu.',
      'Îmi trebuiește orice sfat al unui prieten bun de-al meu.',
      'Îmi trebuie orice sfat a unui prieten bun de-ai mei.',
    ],
    correctIndices: [0],
    explanation:
      'Forma corectă este „Îmi trebuie” (nu „trebuiește”), „al unui prieten”, iar în încheiere „de-ai mei” (sau „de-al meu”, nu „de-a meu”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 25',
  },
  {
    id: 'q-s-43',
    source: 'greseli',
    category: 'Ortografie și exprimare',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „E bine să îl ajuţi pe un seamăn a tău, nu doar să vorbeşti într-una despre el.”',
    options: [
      'E bine să îl ajuți pe un seamăn al tău, nu doar să vorbești întruna despre el.',
      'E bine să îl ajuți pe un seamăn a tău, nu doar să vorbești întruna despre el.',
      'E bine să îl ajuți pe un seamăn al tău, nu doar să vorbești într-una despre el.',
      'E bine să îl ajuți pe un semen al tău, nu doar să vorbești întruna despre el.',
      'E bine să îi ajuți pe un seamăn al tău, nu doar să vorbești într-una despre el.',
    ],
    correctIndices: [0],
    explanation:
      'Formele corecte sunt „un seamăn al tău” (nu „a tău”) și „întruna” scris într-un singur cuvânt când înseamnă „mereu, neîncetat”.',
    referenceNote: 'Soluțiile corecte — Exercițiul 39',
  },
  {
    id: 'q-s-44',
    source: 'greseli',
    category: 'Exprimare și acord',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Fii săi i-au o hotărâre în ceea ce privesc planurile lor de viitor.”',
    options: [
      'Fiii săi iau o hotărâre în ceea ce privește planurile lor.',
      'Fii săi iau o hotărâre în ceea ce privește planurile lor.',
      'Fiii săi i-au o hotărâre în ceea ce privește planurile lor.',
      'Fiii săi iau o hotărâre în ceea ce privesc planurile lor de viitor.',
      'Fiii săi iau o hotărâre în ceea ce privește planurile lor de viitor.',
    ],
    correctIndices: [0],
    explanation:
      'Se scrie „Fiii săi” (cu 3 „i”), „iau” (fără cratimă), „în ceea ce privește” (la singular), iar „planuri de viitor” este pleonasm (rămâne „planurile lor”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 53',
  },
  {
    id: 'q-s-45',
    source: 'greseli',
    category: 'Exprimare și ortografie',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Ne mai având încredere în publicitatea lui, a vrut, pe la aproximativ ora doisprezece, să discute cu el.”',
    options: [
      'Nemaiavând încredere în publicitatea lui, a vrut, pe la ora douăsprezece, să discute cu el.',
      'Ne mai având încredere în publicitatea lui, a vrut, pe la ora douăsprezece, să discute cu el.',
      'Nemaiavând încredere în publicitatea lui, a vrut, pe la aproximativ ora douăsprezece, să discute cu el.',
      'Nemaiavând încredere în publicitatea lui, a vrut, pe la ora doisprezece, să discute cu el.',
      'Ne-mai-având încredere în publicitatea lui, a vrut, aproximativ ora douăsprezece, să discute cu el.',
    ],
    correctIndices: [0],
    explanation:
      '„Nemaiavând” se scrie într-un singur cuvânt, „pe la aproximativ” este pleonastic (rămâne „pe la” sau „aproximativ”), iar ora se exprimă la feminin: „ora douăsprezece”.',
    referenceNote: 'Soluțiile corecte — Exercițiul 59',
  },
  {
    id: 'q-s-46',
    source: 'greseli',
    category: 'Exprimare și ortografie',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Bordul de conducere a intreprinderii păşea maiestos în sala de şedinţă.”',
    options: [
      'Bordul de conducere al întreprinderii pășea maiestuos în sala de ședință.',
      'Bordul de conducere a întreprinderii pășea maiestuos în sala de ședință.',
      'Bordul de conducere al intreprinderii pășea maiestos în sala de ședință.',
      'Bordul de conducere al intreprinderii pășea maiestuos în sala de ședință.',
      'Bordul de conducere a intreprinderii pășea maiestos în sala de ședință.',
    ],
    correctIndices: [0],
    explanation:
      'Formele corecte sunt „al întreprinderii” (începe cu „î-”, iar legătura cu „bordul” impune „al”) și „maiestuos” (nu „maiestos”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 69',
  },
  {
    id: 'q-s-47',
    source: 'greseli',
    category: 'Ortografie și forme normate',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Mâncarea mediteraneană este gustoasă şi sănătoasă, însă şoricul de porc nu este indicat nici la crăciun.”',
    options: [
      'Mâncarea mediteraneeană este gustoasă și sănătoasă, însă șoriciul de porc nu este indicat nici la Crăciun.',
      'Mâncarea mediteraneană este gustoasă și sănătoasă, însă șoriciul de porc nu este indicat nici la Crăciun.',
      'Mâncarea mediteraneeană este gustoasă și sănătoasă, însă șoricul de porc nu este indicat nici la Crăciun.',
      'Mâncarea mediteraneeană este gustoasă și sănătoasă, însă șoricul de porc nu este indicat nici la crăciun.',
      'Mâncarea mediteraneană este gustoasă și sănătoasă, însă șoriciul de porc nu este indicat nici la crăciun.',
    ],
    correctIndices: [0],
    explanation:
      'Formele corecte sunt „mediteraneeană” (cu „ee”), „șoriciul” (nu „șoricul”) și „Crăciun” (scris cu majusculă).',
    referenceNote: 'Soluțiile corecte — Exercițiul 75',
  },
  {
    id: 'q-s-48',
    source: 'greseli',
    category: 'Exprimare și ortografie',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Îi explica totul, din punct de vedere al teoriei, unui prieten a meu din copilărie.”',
    options: [
      'Îi explica totul, din punctul de vedere al teoriei, unui prieten al meu din copilărie.',
      'Îi explica totul, din punct de vedere al teoriei, unui prieten al meu din copilărie.',
      'Îi explica totul, din punctul de vedere al teoriei, unui prieten a meu din copilărie.',
      'Îi explica totul, din punctul de vedere a teoriei, unui prieten al meu din copilărie.',
      'Îi explica totul, din punct de vedere a teoriei, unui prieten a meu din copilărie.',
    ],
    correctIndices: [0],
    explanation:
      'Se folosește forma articulată „din punctul de vedere al teoriei” (nu „din punct de vedere al...”) și „unui prieten al meu” (nu „a meu”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 80',
  },
  {
    id: 'q-s-49',
    source: 'greseli',
    category: 'Exprimare și acord',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Închipuieşte-ţi că sări de la mare înălţime!”',
    options: [
      'Închipuiește-ți că sari de la mare înălțime!',
      'Închipuie-ți că sări de la mare înălțime!',
      'Închipuiește-ți că sări de la mare înălțime!',
      'Închipuie-ți că sari de la mare înălțime!',
      'Închipuește-ți că sări de la mare înălțime!',
    ],
    correctIndices: [0],
    explanation:
      'Forma corectă a cuvântului la prezent este „sari” (nu „sări”), iar forma normată este „Închipuiește-ți”.',
    referenceNote: 'Soluțiile corecte — Exercițiul 36',
  },
  {
    id: 'q-s-50',
    source: 'greseli',
    category: 'Ortografie și forme normate',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Nu se sfiieşte să îşi facă manechiura în fiecare lună.”',
    options: [
      'Nu se sfiește să își facă manichiura în fiecare lună.',
      'Nu se sfiiește să își facă manichiura în fiecare lună.',
      'Nu se sfiește să își facă manechiura în fiecare lună.',
      'Nu se sfiește să-și facă manechura în fiecare lună.',
      'Nu se sfiiește să își facă manechiura în fiecare lună.',
    ],
    correctIndices: [0],
    explanation:
      'Formele normate sunt „se sfiește” (cu un singur „i”) și „manichiura” (nu „manechiura”).',
    referenceNote: 'Soluțiile corecte — Exercițiul 27',
  },

  // =====================================================================
  // B. ITEMI CU 2 VARIANTE CORECTE (5 din 18 per test ~ 30%)
  // Aceleași formulări neutre ca la itemii cu 1 variantă, imposibil de ghicit!
  // =====================================================================
  {
    id: 'q-m-01',
    source: 'greseli',
    category: 'Exprimare și ortografie',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Vreau decât două gogoaşe de la aceea gogoşerie.”',
    options: [
      'Vreau doar două gogoși de la acea gogoșărie.',
      'Vreau numai două gogoși de la acea gogoșărie.',
      'Vreau decât două gogoși de la acea gogoșărie.',
      'Vreau doar două gogoașe de la aceea gogoșerie.',
      'Vreau numai două gogoși de la aceea gogoșărie.',
    ],
    correctIndices: [0, 1],
    explanation:
      'Într-un enunț afirmativ se folosește „doar” sau „numai” (nu „decât”). Pluralul corect este „gogoși”, iar formele normate sunt „acea” (fără „-e-” suplimentar) și „gogoșărie”.',
    referenceNote: 'Soluțiile corecte — Exercițiul 2',
  },
  {
    id: 'q-m-02',
    source: 'greseli',
    category: 'Ortografie și pleonasm',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Avea bani decât de nişte krenwurşt sau șorici, deci s-a grăbit repede la magazin.”',
    options: [
      'Avea bani doar de niște crenvurști sau șorici, deci s-a grăbit la magazin.',
      'Avea bani numai de niște crenvurști sau șorici, deci s-a grăbit la magazin.',
      'Avea bani decât de niște crenvurști sau șorici, deci s-a grăbit la magazin.',
      'Avea bani doar de niște crenvurști sau șorici, deci s-a grăbit repede la magazin.',
      'Avea bani numai de niște cremwurști sau șorici, deci s-a grăbit la magazin.',
    ],
    correctIndices: [0, 1],
    explanation:
      'Sunt corecte atât „doar”, cât și „numai” (în locul lui „decât” din enunțurile afirmative). Grafia normată este „crenvurști”, iar „s-a grăbit repede” este pleonasm.',
    referenceNote: 'Soluțiile corecte — Exercițiul 4',
  },
  {
    id: 'q-m-03',
    source: 'greseli',
    category: 'Exprimare și pleonasm',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Aproape 20 şi ceva de elevi plecau într-o aventură riscantă.”',
    options: [
      'Aproape 20 de elevi plecau într-o aventură.',
      '20 și ceva de elevi plecau într-o aventură.',
      'Aproape 20 și ceva de elevi plecau într-o aventură.',
      'Aproape 20 de elevi plecau într-o aventură riscantă.',
      '20 și ceva de elevi plecau într-o aventură riscantă.',
    ],
    correctIndices: [0, 1],
    explanation:
      'Alăturarea „Aproape 20 și ceva” este o contradicție în adaos (se păstrează fie „Aproape 20 de elevi”, fie „20 și ceva de elevi”), iar „aventură riscantă” este pleonasm (o aventură presupune risc).',
    referenceNote: 'Soluțiile corecte — Exercițiul 29 & Abateri 2.1.2',
  },
  {
    id: 'q-m-04',
    source: 'greseli',
    category: 'Exprimare și ortografie',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „El vroia maieuri colorate și pantaloni de blugi albaştri, dar nu știa să se compoarte.”',
    options: [
      'El voia maiouri colorate și blugi albaștri, dar nu știa să se comporte.',
      'El vrea maiouri colorate și blugi albaștri, dar nu știa să se comporte.',
      'El vroia maiouri colorate și blugi albaștri, dar nu știa să se comporte.',
      'El voia maieuri colorate și pantaloni de blugi albaștri, dar nu știa să se comporte.',
      'El voia maiouri colorate și blugi albaștri, dar nu știa să se compoarte.',
    ],
    correctIndices: [0, 1],
    explanation:
      '„Vroia” este o contaminație; formele corecte sunt „voia” sau „vrea”. Corect este „maiouri”, „blugi” (fără „pantaloni de blugi”, care este pleonastic) și „să se comporte”.',
    referenceNote: 'Soluțiile corecte — Exercițiul 41 & Abateri 2.5',
  },
  {
    id: 'q-m-05',
    source: 'greseli',
    category: 'Exprimare și ortografie',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Nu fă dintradins ce spune el, este deajuns că nu ascultă întru-totul de nimeni.”',
    options: [
      'Nu face dinadins ce spune el, este de ajuns că nu ascultă întru totul de nimeni.',
      'Nu face dintr-adins ce spune el, este de ajuns că nu ascultă întru totul de nimeni.',
      'Nu fă dinadins ce spune el, este de ajuns că nu ascultă întru totul de nimeni.',
      'Nu face dinadins ce spune el, este deajuns că nu ascultă întru-totul de nimeni.',
      'Nu face dintradins ce spune el, este de ajuns că nu ascultă întru totul de nimeni.',
    ],
    correctIndices: [0, 1],
    explanation:
      'În construcție negativă se folosește „Nu face” (nu „Nu fă”), „dinadins” sau „dintr-adins” (ambele acceptate), iar „de ajuns” și „întru totul” se scriu separat.',
    referenceNote: 'Soluțiile corecte — Exercițiul 78',
  },
  {
    id: 'q-m-06',
    source: 'greseli',
    category: 'Exprimare corectă',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Nu fii grăbit, ca şi coleg trebuie să fii răbdător.”',
    options: [
      'Nu fi grăbit, drept coleg trebuie să fii răbdător.',
      'Nu fi grăbit, în calitate de coleg trebuie să fii răbdător.',
      'Nu fii grăbit, drept coleg trebuie să fii răbdător.',
      'Nu fi grăbit, ca și coleg trebuie să fii răbdător.',
      'Nu fi grăbit, ca coleg trebuie să fi răbdător.',
    ],
    correctIndices: [0, 1],
    explanation:
      'Se scrie „Nu fi grăbit” (cu un singur „i”) și „să fii răbdător” (cu doi „i”), iar în locul construcției „ca și coleg” se folosește „drept coleg” sau „în calitate de coleg”.',
    referenceNote: 'Soluțiile corecte — Exercițiul 87',
  },
  {
    id: 'q-m-07',
    source: 'greseli',
    category: 'Pleonasm și ortografie',
    question:
      'Indicați varianta sau variantele corecte pentru enunțul: „Trupurile neînsufleţite ale cadravelor celor decedaţi au fost preluate cu helicopterul.”',
    options: [
      'Trupurile neînsuflețite ale celor decedați au fost preluate cu elicopterul.',
      'Cadavrele au fost preluate cu elicopterul.',
      'Trupurile neînsuflețite ale cadavrelor celor decedați au fost preluate cu elicopterul.',
      'Trupurile neînsuflețite ale celor decedați au fost preluate cu helicopterul.',
      'Cadavrele celor decedați au fost preluate cu elicopterul.',
    ],
    correctIndices: [0, 1],
    explanation:
      'Enunțul inițial cuprinde un pleonasm triplu („trupurile neînsuflețite” + „cadavrelor” + „celor decedați”) și forma greșită „cadravelor”. Sunt corecte „Trupurile neînsuflețite ale celor decedați...” sau „Cadavrele...”, cu „elicopterul”.',
    referenceNote: 'Soluțiile corecte — Exercițiul 106 & Abateri 2.1.2',
  },
  {
    id: 'q-m-08',
    source: 'abateri',
    category: 'Paronime',
    question:
      'Selectați enunțul corect / enunțurile corecte din punctul de vedere al utilizării paronimelor:',
    options: [
      'Medicul a auscultat plămânii pacientului cu atenție.',
      'Din cauza gerului cumplit, el digera de frig în stație.',
      'În urma accidentului, victima și-a pierdut cunoștința.',
      'Poliția a descoperit o bombă cu neuroni în clădire.',
      'Mulți tineri doresc să emigreze în Italia pentru a se stabili acolo.',
    ],
    correctIndices: [0, 2],
    explanation:
      'Sunt corecte „a ausculta plămânii” (nu „a asculta”) și „și-a pierdut cunoștința” (sensul de leșin, nu „conștiința”). Greșite: „digera” (corect: dégera), „cu neuroni” (corect: cu neutroni) și „să emigreze în Italia” (corect: să imigreze în Italia).',
    referenceNote: 'Abateri lingvistice frecvente — Secțiunea 2.4 & Soluții 31, 65',
  },
  {
    id: 'q-m-09',
    source: 'abateri',
    category: 'Pleonasm',
    question:
      'Identificați enunțul sau enunțurile care conțin o eroare de exprimare prin cumul inutil de mărci gramaticale:',
    options: [
      'Prezența celorlator persoane i-a incomodat pe toți.',
      'Părinții au fost preveniți din timp asupra schimbărilor.',
      'L-am chemat pe taică-su lui Gigel la discuție.',
      'El a văzut totul cu ochii lui, fără să i se povestească.',
      'Am cumpărat două perechi de pantofi noi.',
    ],
    correctIndices: [0, 2],
    explanation:
      'Apar erori prin dublare de mărci în „celorlator persoane” (corect: „celorlalte persoane”) și „taică-su lui Gigel” (corect: „pe tatăl lui Gigel” sau „pe taică-său”).',
    referenceNote: 'Abateri lingvistice frecvente — Secțiunea 2.2 & Soluții 56, 104',
  },
  {
    id: 'q-m-10',
    source: 'abateri',
    category: 'Etimologie populară',
    question:
      'Marcați forma sau formele acceptate în limba română literară:',
    options: [
      'apă chioară',
      'renumerație',
      'fierăstrău',
      'repercursiune',
      'somnieră',
    ],
    correctIndices: [0, 2],
    explanation:
      'Sunt acceptate în limba literară „apă chioară” și „fierăstrău”. Formele „renumerație”, „repercursiune” și „somnieră” sunt neliterare (corect: remunerație, repercusiune, somieră).',
    referenceNote: 'Abateri lingvistice frecvente — Secțiunea 2.6',
  },
  {
    id: 'q-m-11',
    source: 'abateri',
    category: 'Hipercorectitudine',
    question:
      'Bifați cuvântul sau cuvintele acceptate de norma literară actuală:',
    options: [
      'poplen',
      'dibaci',
      'bleumaren',
      'stafie',
      'veliur',
    ],
    correctIndices: [1, 3],
    explanation:
      '„Dibaci” și „stafie” sunt forme literare (provenite inițial din construcții hipercorecte). „Poplen”, „bleumaren” și „veliur” sunt abateri (corect: poplin, bleumarin, velur).',
    referenceNote: 'Abateri lingvistice frecvente — Secțiunea 2.7',
  },
  {
    id: 'q-m-12',
    source: 'greseli',
    category: 'Ortografie și exprimare',
    question:
      'Selectați enunțul corect / enunțurile corecte din lista de mai jos:',
    options: [
      'Toți acești siniștri miniștri au golit visteria statului.',
      'Nu m-aș risca să aleg lucrările nereușite ale doi colegi iluștrii.',
      'Și-a pierdut cunoștința și nu s-a mai gândit la repercusiuni.',
      'Toți acești siniștri miniștrii au golit visteria statului.',
      'Nu aș risca să aleg lucrările nereușite ale doi colegi iluștri.',
    ],
    correctIndices: [0, 2],
    explanation:
      'Sunt corecte „Toți acești siniștri miniștri...” și „Și-a pierdut cunoștința... repercusiuni”. „M-aș risca” este greșit (corect: „Nu aș risca”), iar „ale doi colegi iluștri” este greșit (corect: „a doi colegi iluștri”).',
    referenceNote: 'Soluțiile corecte — Exercițiile 28, 64, 65',
  },
  {
    id: 'q-m-13',
    source: 'greseli',
    category: 'Ortografie',
    question:
      'Bifați enunțul sau enunțurile în care toate cuvintele sunt scrise corect:',
    options: [
      'De fapt, Ileana îi înșală încrederea întrucâtva.',
      'Pasă-mi-te era un om vindicativ, nu-și ierta de loc dușmanii.',
      'Nu face dinadins ce spune el, este de ajuns că nu ascultă întru totul de nimeni.',
      'E bine să îl ajuți pe un seamăn al tău, nu doar să vorbești într-una despre el.',
      'Dealtfel, trei lei nu sunt o avere pentru nici unul.',
    ],
    correctIndices: [0, 2],
    explanation:
      'Corecte: „De fapt”, „întrucâtva”, „dinadins”, „de ajuns”, „întru totul”. Greșite: „Pasă-mi-te / de loc” (corect: pasămite, deloc), „într-una” (corect: întruna) și „Dealtfel / nici unul” (corect: de altfel, niciunul).',
    referenceNote: 'Soluțiile corecte — Exercițiile 11, 16, 39, 78, 96',
  },
  {
    id: 'q-m-14',
    source: 'abateri',
    category: 'Exprimare corectă',
    question:
      'Selectați construcția sau construcțiile care respectă norma literară a limbii române:',
    options: [
      'Ce părere ai de îndrăzneala lui?',
      'Calculează în funcție de capacitatea rezervorului.',
      'S-a interesat despre activitatea cercului literar.',
      'Vreau să știu părerea ta despre acest roman.',
      'Avionul a survolat peste stadion.',
    ],
    correctIndices: [1, 3],
    explanation:
      'Corecte sunt „în funcție de” (nu „funcție de”) și „părerea ta despre” (nu „de” sau „legat de”). Se spune corect „s-a interesat de activitatea...”, iar „a survola” nu se combină cu „peste” („a survola stadionul”).',
    referenceNote: 'Abateri lingvistice frecvente — Secțiunea 2.8',
  },
  {
    id: 'q-m-15',
    source: 'ambele',
    category: 'Contaminații',
    question:
      'Identificați enunțul sau enunțurile lipsite de contaminații sau forme hibride:',
    options: [
      'Deși era bolnav, pelerinul a continuat pelerinajul.',
      'La tribunal au fost audiați un juristconsult și doi martori.',
      'În cele din urmă, s-a ajuns la un acord cu federația.',
      'Făcând abstracție de la regulă, arbitrul a reluat jocul.',
      'Am cumpărat halviță proaspătă de la târg.',
    ],
    correctIndices: [0, 2],
    explanation:
      '„Pelerin / pelerinaj” și „acord” sunt corecte. „Juristconsult” (corect: jurisconsult), „abstracție de la regulă” (contaminație cu „excepție de la regulă”) și „halviță” (corect: alviță) sunt abateri.',
    referenceNote: 'Abateri lingvistice frecvente — Secțiunea 2.5',
  },
  {
    id: 'q-m-16',
    source: 'greseli',
    category: 'Ortografie',
    question:
      'Identificați enunțul sau enunțurile scrise integral corect:',
    options: [
      'Mi-e foame tare, carevasăzică trebuie să mănânc repede.',
      'Infractorul a fost surprins înjunghiindu-l, dar lui îi este tot una.',
      'El râde ori de câte ori își aduce aminte de trecut, nu se poate bucura pe mutește.',
      'Îi dăduse un advertisment cu privire la lipsa de comfort a casei.',
      'Janbierele erau curate acum, dar lipsea un cranpon.',
    ],
    correctIndices: [0, 2],
    explanation:
      'Corecte: „Mi-e foame”, „carevasăzică” și „râde ori de câte ori... pe mutește”. Greșite: „tot una” (totuna), „advertisment / comfort” (avertisment / confort), „Janbierele / cranpon” (Jambierele / crampon).',
    referenceNote: 'Soluțiile corecte — Exercițiile 37, 38, 44, 46, 68',
  },
  {
    id: 'q-m-17',
    source: 'abateri',
    category: 'Cultisme și clișee',
    question:
      'Bifați enunțul sau enunțurile care folosesc o exprimare firească, fără cultisme sau clișee improprii:',
    options: [
      'Te sun eu înapoi imediat ce ajung acasă.',
      'Poezia începe cu un epitet cromatic sugestiv.',
      'Casa de discuri l-a lansat pe interpret anul trecut.',
      'Ne propunem azi un nou topic: caracterizarea personajului.',
      'Au servit masa în oraș, unde au consumat tot ce și-au dorit.',
    ],
    correctIndices: [1, 2],
    explanation:
      'Corect și firesc este „Poezia începe...” (nu „debutează”) și „Casa de discuri l-a lansat...” (nu „l-a debutat”). „Te sun înapoi”, „topic” (pentru subiect) și „au servit masa... au consumat” sunt cultisme/clișee.',
    referenceNote: 'Abateri lingvistice frecvente — Secțiunea 2.9',
  },
  {
    id: 'q-m-18',
    source: 'greseli',
    category: 'Ortografie și forme normate',
    question:
      'Selectați propoziția sau propozițiile fără nicio greșeală de scriere sau de formă:',
    options: [
      'A cumpărat banane angro, două ridichi și a plătit la casierie cu bani cash.',
      'Ștecherul fripteuzei era defect din fabricație, avea chiar reziduri pe el.',
      'Desenase un asterisc pe caiet, ca să detalieze mai târziu problema.',
      'Îi plăceau pantalonii raiați sau cei din velură, nu cei ecosezi.',
      'Bărbatul incaș și femeile incașe au obiceiuri diferite de ale eschimoșei.',
    ],
    correctIndices: [0, 2],
    explanation:
      'Corecte sunt „ridichi / casierie / cash” și „asterisc”. Greșite: „Ștecherul / fripteuzei / reziduri” (ștecărul, friteuzei, reziduuri), „velură / ecosezi” (velur, ecosez) și „eschimoșei” (eschimosei).',
    referenceNote: 'Soluțiile corecte — Exercițiile 97, 98, 99, 103, 107',
  },
  {
    id: 'q-m-19',
    source: 'abateri',
    category: 'Pleonasm',
    question:
      'Marcați îmbinarea sau îmbinările care constituie pleonasme:',
    options: [
      'panaceu universal',
      'concluzie pertinentă',
      'cutumă orală',
      'atitudine echilibrată',
      'analiză comparativă',
    ],
    correctIndices: [0, 2],
    explanation:
      '„Panaceu” înseamnă remediu universal, iar „cutumă” înseamnă obicei transmis pe cale orală; prin urmare, „panaceu universal” și „cutumă orală” sunt pleonasme.',
    referenceNote: 'Abateri lingvistice frecvente — Secțiunea 2.1.2 & Soluții 48',
  },
  {
    id: 'q-m-20',
    source: 'abateri',
    category: 'Pleonasm',
    question:
      'Selectați construcția sau construcțiile care NU sunt pleonastice:',
    options: [
      'a colabora bine între ei',
      'a preciza clar data întâlnirii',
      'a se retrage înapoi din cursă',
      'a prevedea evoluția fenomenului',
      'a aniversa un număr de ani',
    ],
    correctIndices: [1, 3],
    explanation:
      '„A preciza clar data întâlnirii” și „a prevedea evoluția fenomenului” nu sunt pleonastice. „A colabora între ei”, „a se retrage înapoi” și „a aniversa un număr de ani” sunt pleonasme.',
    referenceNote: 'Abateri lingvistice frecvente — Secțiunea 2.1.1',
  },
  {
    id: 'q-m-21',
    source: 'abateri',
    category: 'Contradicții de sens',
    question:
      'Alegeți construcția sau construcțiile care ilustrează contradicții interne sau improprietăți de sens:',
    options: [
      'Hidroavionul a amerizat în siguranță la ora stabilită.',
      'Are toate șansele să rămână repetent.',
      'Polițiștii au aplicat amenzi șoferilor imprudenți.',
      'Bicicleta cu trei roți era parcată lângă poartă.',
      'Au început negocierile pentru noul contract.',
    ],
    correctIndices: [1, 3],
    explanation:
      '„Are toate șansele să rămână repetent” (șansa are sens pozitiv) și „bicicletă cu trei roți” („bi-” înseamnă două) sunt contradicții interne / improprietăți.',
    referenceNote: 'Abateri lingvistice frecvente — Secțiunile 2.3 & 2.9',
  },
  {
    id: 'q-m-22',
    source: 'abateri',
    category: 'Etimologie populară',
    question:
      'Selectați cuvântul sau cuvintele care reprezintă forme corecte în limba română standard:',
    options: [
      'filigran',
      'intrigatoriu',
      'șezlong',
      'scrumbieră',
      'pantomină',
    ],
    correctIndices: [0, 2],
    explanation:
      '„Filigran” și „șezlong” sunt formele literare corecte. „Intrigatoriu” (interogatoriu), „scrumbieră” (scrumieră) și „pantomină” (pantomimă) sunt etimologii populare greșite.',
    referenceNote: 'Abateri lingvistice frecvente — Secțiunea 2.6',
  },
];
