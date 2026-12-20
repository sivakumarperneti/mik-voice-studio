/**
 * MIK Voice Studio — Telugu Language, Script, Grammar & Literature Engine
 * Provides deep Telugu script understanding (అచ్చులు, హల్లులు, గుణింతాలు, ఒత్తులు),
 * Telugu number-to-words conversion (0–crores, ₹, time), loanword & Tenglish-to-Telugu
 * conversion, ZWJ/sandhi cleanup, and curated Andhra literature & village samples.
 */

(function (global) {
  'use strict';

  // Telugu Unicode ranges & phonetic classes
  const INDEPENDENT_VOWELS = new Set(['అ','ఆ','ఇ','ఈ','ఉ','ఊ','ఋ','ౠ','ఌ','ౡ','ఎ','ఏ','ఐ','ఒ','ఓ','ఔ']);
  const VOWEL_SIGNS = new Set(['ా','ి','ీ','ు','ూ','ృ','ౄ','ె','ే','ై','ొ','ో','ౌ']);
  const VIRAMA = '్';
  const YOGAVAHA = new Set(['ం','ః','ఁ']);
  const CONSONANTS = new Set([
    'క','ఖ','గ','ఘ','ఙ',
    'చ','ఛ','జ','ఝ','ఞ',
    'ట','ఠ','డ','ఢ','ణ',
    'త','థ','ద','ధ','న',
    'ప','ఫ','బ','భ','మ',
    'య','ర','ఱ','ల','ళ','ఴ','వ','శ','ష','స','హ'
  ]);

  // Digits & Telugu numbers (0–99, hundreds, thousands, lakhs, crores)
  const ONES = [
    '', 'ఒకటి', 'రెండు', 'మూడు', 'నాలుగు', 'ఐదు', 'ఆరు', 'ఏడు', 'ఎనిమిది', 'తొమ్మిది',
    'పది', 'పదకొండు', 'పన్నెండు', 'పదమూడు', 'పధ్నాలుగు', 'పదిహేను', 'పదహారు', 'పదిహేడు', 'పద్దెనిమిది', 'పంతొమ్మిది'
  ];
  const TENS = [
    '', '', 'ఇరవై', 'ముప్పై', 'నలభై', 'యాభై', 'అరవై', 'డెబ్బై', 'ఎనభై', 'తొంభై'
  ];

  function numberToTeluguWords(num) {
    let n = Math.floor(Number(num));
    if (!Number.isFinite(n)) return String(num);
    if (n === 0) return 'సున్నా';
    if (n < 0) return `మైనస్ ${numberToTeluguWords(-n)}`;
    if (n < 20) return ONES[n];
    if (n < 100) {
      const t = Math.floor(n / 10);
      const r = n % 10;
      return r ? `${TENS[t]} ${ONES[r]}` : TENS[t];
    }
    if (n < 1000) {
      const h = Math.floor(n / 100);
      const r = n % 100;
      const hWord = h === 1 ? 'వంద' : `${ONES[h]} వందల`;
      const prefix = h === 1 && r > 0 ? 'నూట' : hWord;
      return r ? `${prefix} ${numberToTeluguWords(r)}` : (h === 1 ? 'వంద' : `${ONES[h]} వందలు`);
    }
    if (n < 100000) {
      const th = Math.floor(n / 1000);
      const r = n % 1000;
      const prefix = th === 1 ? 'వెయ్యి' : `${numberToTeluguWords(th)} వేల`;
      if (r === 0) return th === 1 ? 'వెయ్యి' : `${numberToTeluguWords(th)} వేలు`;
      return `${th === 1 ? 'వెయ్యి' : prefix} ${numberToTeluguWords(r)}`;
    }
    if (n < 10000000) {
      const lk = Math.floor(n / 100000);
      const r = n % 100000;
      const prefix = lk === 1 ? 'లక్ష' : `${numberToTeluguWords(lk)} లక్షల`;
      return r ? `${prefix} ${numberToTeluguWords(r)}` : (lk === 1 ? 'ఒక లక్ష' : `${numberToTeluguWords(lk)} లక్షలు`);
    }
    const cr = Math.floor(n / 10000000);
    const r = n % 10000000;
    const prefix = cr === 1 ? 'కోటి' : `${numberToTeluguWords(cr)} కోట్ల`;
    return r ? `${prefix} ${numberToTeluguWords(r)}` : (cr === 1 ? 'ఒక కోటి' : `${numberToTeluguWords(cr)} కోట్లు`);
  }

  // Common English/studio/village loanwords & Roman Tenglish -> crisp native Telugu script
  const TENGLISH_DICT = {
    // Family & village roles
    'amma': 'అమ్మ', 'ammaa': 'అమ్మా', 'nanna': 'నాన్న', 'nannaa': 'నాన్నా',
    'bujji': 'బుజ్జి', 'kodalu': 'కోడలు', 'koduku': 'కొడుకు', 'kodukaa': 'కొడుకా',
    'babai': 'బాబాయ్', 'babayya': 'బాబయ్య', 'sarpanch': 'సర్పంచ్', 'divya': 'దివ్య',
    'chanti': 'చంటి', 'pakkinti': 'పక్కింటి', 'aunty': 'ఆంటీ', 'uncle': 'అంకుల్',
    'thatha': 'తాతయ్య', 'thatayya': 'తాతయ్య', 'bamma': 'బామ్మ', 'ammamma': 'అమ్మమ్మ',
    'nannamma': 'నాన్నమ్మ', 'akka': 'అక్క', 'anna': 'అన్న', 'chelli': 'చెల్లి',
    'tammudu': 'తమ్ముడు', 'atthamma': 'అత్తమ్మ', 'atthayya': 'అత్తయ్య', 'mamayya': 'మామయ్య',
    'aaya': 'ఆయా', 'watchman': 'వాచ్‌మ్యాన్', 'teacher': 'టీచర్', 'student': 'స్టూడెంట్',
    // Everyday village & modern studio words
    'school': 'స్కూల్', 'shool': 'స్కూల్', 'schoolki': 'స్కూల్‌కి', 'schoollo': 'స్కూల్లో',
    'college': 'కాలేజ్', 'office': 'ఆఫీస్', 'homework': 'హోమ్‌వర్క్', 'class': 'క్లాస్',
    'test': 'టెస్ట్', 'exam': 'ఎగ్జామ్', 'marks': 'మార్కులు', 'prize': 'బహుమతి',
    'tea': 'టీ', 'stall': 'స్టాల్', 'coffee': 'కాఫీ', 'tiffin': 'టిఫిన్',
    'idli': 'ఇడ్లీ', 'dosa': 'దోసె', 'bus': 'బస్సు', 'auto': 'ఆటో', 'bike': 'బైక్',
    'phone': 'ఫోన్', 'mobile': 'మొబైల్', 'message': 'మెసేజ్', 'video': 'వీడియో',
    'reel': 'రీల్', 'reels': 'రీల్స్', 'viral': 'వైరల్', 'trending': 'ట్రెండింగ్',
    'youtube': 'యూట్యూబ్', 'instagram': 'ఇన్‌స్టాగ్రామ్', 'business': 'బిజినెస్',
    'idea': 'ఐడియా', 'startup': 'స్టార్టప్', 'influencer': 'ఇన్‌ఫ్లుయెన్సర్',
    'doctor': 'డాక్టర్', 'hospital': 'హాస్పిటల్', 'medicine': 'మందులు', 'police': 'పోలీస్',
    'market': 'మార్కెట్', 'money': 'డబ్బు', 'time': 'సమయం', 'work': 'పని',
    'village': 'ఊరు', 'city': 'నగరం', 'cricket': 'క్రికెట్', 'match': 'మ్యాచ్',
    'game': 'ఆట', 'party': 'పార్టీ', 'function': 'ఫంక్షన్', 'festival': 'పండుగ',
    'rain': 'వాన', 'water': 'నీళ్లు', 'food': 'భోజనం', 'home': 'ఇల్లు', 'house': 'ఇల్లు',
    'friend': 'స్నేహితుడు', 'friends': 'ఫ్రెండ్స్', 'family': 'కుటుంబం',
    'hello': 'హలో', 'hi': 'హాయ్', 'hey': 'ఏయ్', 'bye': 'బై', 'ok': 'సరే', 'okay': 'సరే',
    'yes': 'అవును', 'no': 'కాదు', 'please': 'దయచేసి', 'sorry': 'క్షమించండి', 'thanks': 'ధన్యవాదాలు',
    'thank': 'ధన్యవాదాలు', 'sir': 'సర్', 'madam': 'మేడమ్', 'good': 'మంచి', 'bad': 'చెడ్డ',
    'morning': 'ఉదయం', 'evening': 'సాయంత్రం', 'night': 'రాత్రి', 'today': 'ఈరోజు',
    'tomorrow': 'రేపు', 'yesterday': 'నిన్న', 'now': 'ఇప్పుడు', 'later': 'తర్వాత',
    // Common spoken Tenglish phrases/words users type
    'nenu': 'నేను', 'nen': 'నేను', 'nuvvu': 'నువ్వు', 'nuv': 'నువ్వు', 'meeru': 'మీరు',
    'memu': 'మేము', 'manam': 'మనం', 'vadu': 'వాడు', 'aame': 'ఆమె', 'athanu': 'అతను',
    'ee': 'ఈ', 'aa': 'ఆ', 'roju': 'రోజు', 'roj': 'రోజు', 'eeroju': 'ఈరోజు', 'eroju': 'ఈరోజు',
    'em': 'ఏం', 'emi': 'ఏమి', 'enti': 'ఏంటి', 'enduku': 'ఎందుకు', 'ekkada': 'ఎక్కడ',
    'eppudu': 'ఎప్పుడు', 'ela': 'ఎలా', 'bagunnara': 'బాగున్నారా', 'bagundi': 'బాగుంది',
    'baga': 'బాగా', 'chala': 'చాలా', 'konchem': 'కొంచెం', 'tvaraga': 'త్వరగా',
    'ra': 'రా', 'randi': 'రండి', 'po': 'పో', 'vellu': 'వెళ్లు', 'vellanu': 'వెళ్లాను',
    'vellaan': 'వెళ్లాను', 'velthunna': 'వెళ్తున్నాను', 'vasthunna': 'వస్తున్నాను',
    'vachanu': 'వచ్చాను', 'vacchindi': 'వచ్చింది', 'chesanu': 'చేశాను', 'cheppu': 'చెప్పు',
    'cheppandi': 'చెప్పండి', 'vinu': 'విను', 'vinandi': 'వినండి', 'chudu': 'చూడు',
    'chudandi': 'చూడండి', 'kurchondi': 'కూర్చోండి', 'thinnava': 'తిన్నావా', 'tinnava': 'తిన్నావా',
    'thinnanu': 'తిన్నాను', 'undi': 'ఉంది', 'unna': 'ఉన్నాను', 'unnam': 'ఉన్నాము',
    'unnaru': 'ఉన్నారు', 'ledu': 'లేదు', 'leru': 'లేరు', 'kadhu': 'కాదు', 'kadu': 'కాదు',
    'avunu': 'అవును', 'manchi': 'మంచి', 'pedda': 'పెద్ద', 'chinna': 'చిన్న',
    'intiki': 'ఇంటికి', 'intlo': 'ఇంట్లో', 'oorlo': 'ఊరిలో', 'daggara': 'దగ్గర',
    'namaskaram': 'నమస్కారం', 'namaskaramandi': 'నమస్కారమండీ', 'arey': 'అరేయ్',
    'ayyo': 'అయ్యో', 'abbaa': 'అబ్బా', 'oho': 'ఓహో', 'ala': 'అలా', 'alaga': 'అలాగా',
    'nijama': 'నిజమా', 'nijam': 'నిజం', 'nijangane': 'నిజంగానే', 'sare': 'సరే',
    'emandi': 'ఏమండీ', 'garu': 'గారు', 'naaku': 'నాకు', 'neeku': 'నీకు', 'meeku': 'మీకు',
    'manaki': 'మనకి', 'athaniki': 'అతనికి', 'aameki': 'ఆమెకి', 'ki': 'కి', 'lo': 'లో',
    'nunchi': 'నుంచి', 'kosam': 'కోసం', 'gurinchi': 'గురించి', 'matladali': 'మాట్లాడాలి',
    'thappakunda': 'తప్పకుండా', 'pillalu': 'పిల్లలు', 'manam': 'మనం', 'andariki': 'అందరికీ',
    'andaru': 'అందరూ', 'follow': 'ఫాలో', 'subscribe': 'సబ్‌స్క్రైబ్', 'like': 'లైక్',
    'share': 'షేర్', 'comment': 'కామెంట్', 'channel': 'ఛానల్', 'story': 'కథ',
    'dialogue': 'డైలాగ్', 'drama': 'నాటకం', 'news': 'వార్త', 'plan': 'ప్రణాళిక',
    'ready': 'సిద్ధం', 'fast': 'త్వరగా', 'stop': 'ఆగు', 'wait': 'ఆగండి',
    'come': 'రండి', 'go': 'వెళ్లండి', 'look': 'చూడండి', 'listen': 'వినండి',
    'emme': 'అమ్మా', 'kai': 'కి'
  };

  // Classic Telugu Literature, Padyalu, Samethalu (Proverbs) & Natural Village Dialogues
  const LITERATURE_LIBRARY = [
    {
      id: 'lit_vemana_1',
      category: 'Classic Padyam (వేమన)',
      title: 'ఉప్పు కప్పురంబు — Vemana',
      text: 'ఉప్పు కప్పురంబు ఒక్క పోలిక నుండు, చూడ చూడ రుచుల జాడ వేరు. పురుషులందు పుణ్యపురుషులు వేరయా, విశ్వదాభిరామ వినుర వేమ!'
    },
    {
      id: 'lit_sumathi_1',
      category: 'Classic Padyam (సుమతి)',
      title: 'అప్పిచ్చువాడు — Sumathi',
      text: 'అప్పిచ్చువాడు, వైద్యుడు, ఎప్పుడు ఎడతెగక పారు ఏరును, ద్విజుడున్... చొప్పడిన యూర నుండుము, చొప్పడకున్నట్టి యూరు చొరకుము సుమతీ.'
    },
    {
      id: 'lit_vemana_2',
      category: 'Classic Padyam (వేమన)',
      title: 'గంగిగోవు పాలు — Vemana',
      text: 'గంగిగోవు పాలు గరిటెడైనను చాలు, కడివెడైననేమి ఖరము పాలు? భక్తి కలుగు కూడు పట్టెడైనను చాలు, విశ్వదాభిరామ వినుర వేమ!'
    },
    {
      id: 'proverb_1',
      category: 'Andhra Sametha (సామెత)',
      title: 'చెరువు నీళ్లు — Village Wisdom',
      text: 'మన పెద్దలు ఎప్పుడూ ఒక మంచి మాట చెబుతారు... ఏ పని చేసినా మనసు పెట్టి చేస్తేనే ఫలితం బాగుంటుంది. తొందరపడితే, పనులన్నీ తలకిందులవుతాయి!'
    },
    {
      id: 'proverb_2',
      category: 'Andhra Sametha (సామెత)',
      title: 'ఇంటికన్న గుడి పదిలం',
      text: 'చూడు నాన్నా, "ఇల్లు గెలిచి రచ్చ గెలవాలి" అంటారు! అందుకే ముందు మన కుటుంబంలో అందరితో ప్రేమగా మాట్లాడడం నేర్చుకోవాలి.'
    },
    {
      id: 'village_bujji_school',
      category: 'Village Story Scene',
      title: 'Bujji School Morning',
      text: 'అమ్మా, ఈరోజు నేను స్కూల్‌కి తొందరగా వెళ్లాను! దివ్య టీచర్ నా కథ విని చాలా మెచ్చుకున్నారు. సాయంత్రం నాన్నమ్మకు కూడా వినిపిస్తాను!'
    },
    {
      id: 'village_teastall',
      category: 'Village Story Scene',
      title: 'Tea Stall Babai Morning',
      text: 'రాండి బాబూ, వేడివేడి అల్లం టీ పోస్తాను! నిన్న రాత్రి సర్పంచ్ గారి ఇంటి దగ్గర జరిగిన పంచాయతీ సంగతి విన్నారా? అబ్బా, ఊరంతా ఇదే మాట!'
    },
    {
      id: 'village_aunty_gossip',
      category: 'Village Story Scene',
      title: 'Pakkinti Aunty Whisper',
      text: 'ఓయమ్మా, ఒక్క నిమిషం ఇటు రా... పక్కవీధిలో చంటి పెట్టిన వీడియోకి లక్ష వ్యూస్ వచ్చాయట! నిజంగా, మన ఊరు పేరు మారుమోగిపోతుంది.'
    },
    {
      id: 'modern_chanti_reel',
      category: 'Modern Andhra',
      title: 'Chanti Creator Intro',
      text: 'నమస్కారం ఫ్రెండ్స్, నేను మీ చంటిని! ఈరోజు మన గ్రామం నుంచి ఒక కొత్త బిజినెస్ ఐడియాతో మీ ముందుకు వచ్చాను. చివరి వరకు చూడండి, లైక్ చేయండి!'
    },
    {
      id: 'emotional_family',
      category: 'Emotional Drama',
      title: 'Amma & Koduku Heartfelt',
      text: 'ఎన్ని కష్టాలు వచ్చినా, మనం ఒకరికొకరు తోడుగా ఉంటే చాలురా నాన్నా. డబ్బు ఈరోజు ఉంటుంది, రేపు పోతుంది... కానీ మమకారం ఎప్పటికీ నిలుస్తుంది.'
    }
  ];

  // Andhra Telugu compound/sandhi readability smoothers (keeps pronunciation crisp & authentic)
  const SANDHI_FIXES = [
    [/స్కూల్\s*కి/g, 'స్కూల్‌కి'],
    [/స్కూల్\s*లో/g, 'స్కూల్లో'],
    [/హోమ్\s*వర్క్/g, 'హోమ్‌వర్క్'],
    [/వాచ్\s*మ్యాన్/g, 'వాచ్‌మ్యాన్'],
    [/టీ\s*స్టాల్/g, 'టీ స్టాల్'],
    [/ఫేస్\s*బుక్/g, 'ఫేస్‌బుక్'],
    [/యూ\s*ట్యూబ్/g, 'యూట్యూబ్'],
    [/ఇన్\s*స్టాగ్రామ్/g, 'ఇన్‌స్టాగ్రామ్'],
    [/పోస్ట్\s*మ్యాన్/g, 'పోస్ట్‌మ్యాన్'],
    [/అయి\s*పోయింది/g, 'అయిపోయింది'],
    [/చేసు\s*కున్నాను/g, 'చేసుకున్నాను'],
    [/చెప్ప\s*లేకపోయాను/g, 'చెప్పలేకపోయాను']
  ];

  /**
   * Converts Roman Tenglish / mixed English words into proper Telugu script.
   */
  function convertTenglishToTelugu(input) {
    if (!input) return '';
    let text = String(input);
    // Replace known words with case-insensitive matching while preserving punctuation
    text = text.replace(/\b[A-Za-z][A-Za-z']*\b/g, (word) => {
      const lower = word.toLowerCase();
      return TENGLISH_DICT[lower] || word;
    });
    return text;
  }

  /**
   * Converts numeric tokens (₹ amounts, clock times, integers) to spoken Telugu words.
   */
  function normalizeNumbersToTelugu(input) {
    let text = String(input || '');
    // Currency ₹500 or Rs. 500 (proper Telugu oblique plural: వందల/వేల/లక్షల/కోట్ల రూపాయలు)
    text = text.replace(/(?:₹|Rs\.?\s*)(\d+)/gi, (_, num) => {
      const words = numberToTeluguWords(num)
        .replace(/వందలు$/, 'వందల')
        .replace(/వేలు$/, 'వేల')
        .replace(/లక్షలు$/, 'లక్షల')
        .replace(/కోట్లు$/, 'కోట్ల');
      return `${words} రూపాయలు`;
    });
    // Percentages 50%
    text = text.replace(/(\d+)\s*%/g, (_, num) => `${numberToTeluguWords(num)} శాతం`);
    // Simple times e.g. 6:30 or 10:00
    text = text.replace(/\b(\d{1,2}):(\d{2})\b/g, (_, h, m) => {
      const hr = numberToTeluguWords(Number(h));
      const mn = Number(m);
      if (mn === 0) return `${hr} గంటలకు`;
      if (mn === 30) return `${hr}న్నరకు`;
      return `${hr} గంటల ${numberToTeluguWords(mn)} నిమిషాలకు`;
    });
    // Standalone integers (up to 9 digits)
    text = text.replace(/\b(\d{1,9})\b/g, (_, num) => numberToTeluguWords(num));
    return text;
  }

  // Andhra Telugu A-Z Vocative / Calling Vowel Lengthening (సంబోధన దీర్ఘం / ప్లుతం)
  // Short form (subject/possessive: "మా అమ్మ ఇంట్లో ఉంది") vs Long stressed form (calling: "అమ్మా, ఇటు రా!")
  const VOCATIVE_MAP = {
    'అమ్మ': 'అమ్మా', 'నాన్న': 'నాన్నా', 'అక్క': 'అక్కా', 'అన్న': 'అన్నా',
    'చెల్లి': 'చెల్లీ', 'తమ్ముడు': 'తమ్ముడూ', 'తల్లి': 'తల్లీ', 'బిడ్డ': 'బిడ్డా',
    'బుజ్జి': 'బుజ్జీ', 'దివ్య': 'దివ్యా', 'చంటి': 'చంటీ', 'కోడలు': 'కోడలూ',
    'కొడుకు': 'కొడుకా', 'బాబాయ్': 'బాబాయీ', 'బాబయ్య': 'బాబయ్యా',
    'తాతయ్య': 'తాతయ్యా', 'తాత': 'తాతా', 'బామ్మ': 'బామ్మా',
    'అమ్మమ్మ': 'అమ్మమ్మా', 'నాన్నమ్మ': 'నాన్నమ్మా',
    'అత్తయ్య': 'అత్తయ్యా', 'అత్తమ్మ': 'అత్తమ్మా', 'మామయ్య': 'మామయ్యా',
    'మామ': 'మామా', 'పెద్దమ్మ': 'పెద్దమ్మా', 'చిన్నమ్మ': 'చిన్నమ్మా',
    'పిన్ని': 'పిన్నీ', 'బావ': 'బావా', 'వదిన': 'వదినా', 'పాప': 'పాపా',
    'సారు': 'సారూ', 'టీచర్': 'టీచరూ', 'గురువు': 'గురువా',
    'లక్ష్మి': 'లక్ష్మీ', 'సీత': 'సీతా', 'పద్మ': 'పద్మా', 'స్వాతి': 'స్వాతీ',
    'కళ్యాణి': 'కళ్యాణీ', 'సుజాత': 'సుజాతా', 'సాయి': 'సాయీ', 'తేజ': 'తేజా',
    'పిల్లలు': 'పిల్లలూ', 'ఫ్రెండ్స్': 'ఫ్రెండ్స్', 'మిత్రులారా': 'మిత్రులారా',
    'నాని': 'నానీ', 'చింటు': 'చింటూ', 'కిట్టు': 'కిట్టూ', 'బంటి': 'బంటీ',
    'కావ్య': 'కావ్యా', 'శ్రావణి': 'శ్రావణీ', 'రమేష్': 'రమేష్', 'రాజు': 'రాజూ',
    'బాబు': 'బాబూ', 'అయ్యా': 'అయ్యా', 'అమ్మాయి': 'అమ్మాయీ', 'అబ్బాయి': 'అబ్బాయీ',
    'స్నేహితులు': 'స్నేహితులూ', 'అందరు': 'అందరూ', 'అందరికీ': 'అందరికీ'
  };

  // Grammatical connectors where long Telugu sentences breathe naturally (Sarvam reference rhythm)
  const CLAUSE_BREAK_BEFORE = [
    'కాబట్టి', 'అందుకే', 'అందువల్ల', 'లేకపోతే', 'ఎందుకంటే', 'తర్వాత', 'అయితే', 'కానీ'
  ];

  // Words that indicate POSSESSIVE/SUBJECT (NOT a direct vocative call!)
  const NON_VOCATIVE_PREV = new Set([
    'మా', 'మీ', 'నా', 'నీ', 'వాడి', 'ఆమె', 'అతని', 'వాళ్ల', 'మన', 'ఒక', 'ఈ', 'ఆ', 'పాత', 'కొత్త', 'మంచి'
  ]);

  // Andhra greeting & emotional-press openers that need a crisp breath release comma (like Sarvam reference!)
  const BREATH_AFTER_OPENERS = [
    'నమస్కారం', 'నమస్కారమండీ', 'హాయ్ ఫ్రెండ్స్', 'హలో', 'రాండి రాండి', 'రండి రండి',
    'ఏమండీ', 'అయ్యో', 'అబ్బా', 'ఓయమ్మా', 'ఓహో', 'అరేయ్', 'అమ్మో', 'నిజం చెప్పాలంటే',
    'సరే', 'చూడు', 'చూడండి', 'వినండి', 'విను', 'దయచేసి', 'అయితే', 'కానీ', 'అసలు'
  ];

  // Interrogative cues for natural rising Telugu question release (?)
  const QUESTION_END_PATTERNS = [
    /(?:బాగున్నారా|తిన్నావా|తిన్నారా|వెళ్లనా|వస్తావా|వస్తారా|చెప్పారా|చెబుతావా|చెప్పుతావా|తెలుసా|నిజమా|అలాగా|ఏమైంది|ఏంటి సంగతి|ఏంటండీ|ఎక్కడికి|ఎప్పుడు|ఎందుకు|ఎలా|ఉందా|ఉన్నారా|లేదా|చేస్తావా|చేయనా|రావా|పోదామా)$/
  ];

  // A–Z Andhra Telugu Phonetics Knowledge Reference (used in UI & Gemini/LLM acting prompts)
  const ANDHRA_PHONETIC_RULES = [
    { rule: 'Vocative Lengthening (సంబోధన దీర్ఘం)', example: 'మా అమ్మ (short) vs అమ్మా, ఇటు రా! (long call)' },
    { rule: 'Long-Distance Call (ప్లుతం)', example: 'yelling/calling holds the final vowel: అమ్మా..., బుజ్జీ...' },
    { rule: 'Semantic Breath Pauses (యతి/విరామం)', example: 'నమస్కారం, సర్వం AI కి స్వాగతం. (crisp short release)' },
    { rule: 'Question Lift Release (ప్రశ్నార్థక విన్యాసం)', example: 'బాగున్నారా? తిన్నావా? (natural rising pitch tail)' },
    { rule: 'Andhra Honorific Flow (గౌరవ వాచకాలు)', example: 'ఏమండీ, రాండి బాబూ, తల్లీ, గారూ (soft warm release)' },
    { rule: 'Mahaprana & Retroflex Clarity', example: 'ఖ/ఘ/ఛ/ఝ/ఠ/ఢ/థ/ధ/ఫ/భ and ట/డ/ణ/ళ/ష pressed cleanly' }
  ];

  /**
   * Applies authentic Andhra Pradesh context-aware Telugu phonetics:
   * - Lengthens vocative calls (అమ్మ → అమ్మా, బుజ్జి → బుజ్జీ, నాన్న → నాన్నా) ONLY when calling
   * - Keeps short vowels for possessives/subjects (మా అమ్మ, నా నాన్న)
   * - Adds natural Sarvam-reference-style breath commas & question lift (?)
   * - Returns both transformed text AND exact human-readable rule tags applied.
   */
  function applyAndhraPhonetics(rawText, options = {}) {
    let text = String(rawText || '').trim();
    if (!text) return { text: '', notes: [] };
    const notes = [];
    const modulationId = options.modulationId || 'natural';
    const isCallingMod = modulationId === 'yelling' || modulationId === 'excited' || modulationId === 'weeping';

    // 1. Context-aware vocative vowel lengthening (check word position + previous possessive token)
    const tokens = text.split(/(\s+)/);
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (!tok || /^\s+$/.test(tok)) continue;
      const m = tok.match(/^([^\u0C00-\u0C7F]*)([\u0C00-\u0C7F]+)([^\u0C00-\u0C7F]*)$/);
      if (!m) continue;
      const [, pre, word, post] = m;
      const lengthened = VOCATIVE_MAP[word];
      if (!lengthened || lengthened === word) continue;

      // Find previous non-whitespace word
      let prevWord = '';
      for (let j = i - 1; j >= 0; j--) {
        if (!/^\s+$/.test(tokens[j]) && tokens[j]) {
          prevWord = tokens[j].replace(/[^\u0C00-\u0C7F]/g, '');
          break;
        }
      }
      // Find next non-whitespace word
      let nextWord = '';
      for (let j = i + 1; j < tokens.length; j++) {
        if (!/^\s+$/.test(tokens[j]) && tokens[j]) {
          nextWord = tokens[j].replace(/[^\u0C00-\u0C7F]/g, '');
          break;
        }
      }

      const isFirstToken = prevWord === '';
      const isPossessive = NON_VOCATIVE_PREV.has(prevWord);
      const hasPunctCall = /[,!…]$/.test(post);
      const afterExclaim = ['ఓయమ్మా', 'అరేయ్', 'హేయ్', 'హలో', 'రండి', 'రాండి', 'రా', 'ఇటు', 'ఒక'].includes(prevWord);
      const followedByCallCue = ['ఇటు', 'రా', 'రండి', 'ఇక్కడికి', 'విను', 'వినండి', 'చూడు', 'చూడండి', 'నాకు', 'నువ్వు', 'మీరు', 'ఎక్కడ', 'తొందరగా', 'త్వరగా'].includes(nextWord);

      const shouldLengthen = !isPossessive && (
        hasPunctCall ||
        afterExclaim ||
        (isFirstToken && (followedByCallCue || isCallingMod)) ||
        (isCallingMod && nextWord !== 'గారు' && nextWord !== 'అంటే')
      );

      if (shouldLengthen) {
        const commaTail = (isFirstToken || afterExclaim || isCallingMod) && !post ? ',' : post;
        tokens[i] = `${pre}${lengthened}${commaTail}`;
        notes.push(`${word} → ${lengthened}${commaTail ? ' (call+release)' : ' (vocative)'}`);
      }
    }
    text = tokens.join('');

    // 2. Natural breath comma after Andhra greetings / emotional presses (matches Sarvam reference cadence)
    BREATH_AFTER_OPENERS.forEach((opener) => {
      const re = new RegExp(`(^|\\s)(${opener})(\\s+)(?![,!?.])`, 'g');
      const next = text.replace(re, (_, lead, w, sp) => {
        if (notes.length < 6) notes.push(`${w}, (breath pause)`);
        return `${lead}${w},${sp}`;
      });
      text = next;
    });

    // 2.5 Natural clause-break breath comma inside long Telugu sentences (8+ words)
    if (text.split(/\s+/).length >= 8) {
      CLAUSE_BREAK_BEFORE.forEach((conn) => {
        const re = new RegExp(`([^,!?.])\\s+(${conn})(\\s+)`, 'g');
        text = text.replace(re, (_, before, w, sp) => {
          if (notes.length < 8) notes.push(`, ${w} (clause breath)`);
          return `${before}, ${w}${sp}`;
        });
      });
    }

    // 3. Long-distance yelling sustain cue (press + pause release)
    if (modulationId === 'yelling') {
      text = text.replace(/([\u0C00-\u0C7F]+),(\s+)/, '$1...$2');
    }

    // 4. Question-lift release (?) when interrogative phrase lacks punctuation
    if (!/[?!.]$/.test(text)) {
      const hitQ = QUESTION_END_PATTERNS.some((p) => p.test(text));
      if (hitQ) {
        text = `${text}?`;
        notes.push('? (question lift)');
      }
    }

    // Deduplicate commas/whitespace
    text = text.replace(/,{2,}/g, ',').replace(/,\s*([.?!])/g, '$1').replace(/[ \t]{2,}/g, ' ').trim();
    return { text, notes };
  }

  /**
   * Full Telugu text understanding & normalization pipeline for proper pronunciation.
   */
  function prepareTeluguSpeech(rawText, options = {}) {
    let text = String(rawText || '').trim();
    if (!text) return '';

    // Optionally convert mixed English/Tenglish words to Telugu script
    if (options.convertTenglish !== false) {
      text = convertTenglishToTelugu(text);
    }

    // Expand abbreviations & numbers into proper spoken Telugu
    text = text
      .replace(/\bDr\.\s*/gi, 'డాక్టర్ ')
      .replace(/\bMr\.\s*/gi, 'శ్రీ ')
      .replace(/\bMrs\.\s*/gi, 'శ్రీమతి ')
      .replace(/\bMs\.\s*/gi, 'కుమారి ')
      .replace(/\bNo\.\s*/gi, 'నంబర్ ')
      .replace(/\bAM\b/gi, 'ఉదయం')
      .replace(/\bPM\b/gi, 'సాయంత్రం');

    text = normalizeNumbersToTelugu(text);

    // Apply sandhi & compound readability fixes
    SANDHI_FIXES.forEach(([pat, rep]) => {
      text = text.replace(pat, rep);
    });

    // Apply Andhra context-aware phonetics (vocative lengthening, breath commas, question lift)
    if (options.andhraPhonetics !== false) {
      text = applyAndhraPhonetics(text, options).text;
    }

    // Clean invisible artifacts while keeping valid ZWNJ between Telugu virama and consonant
    text = text.replace(/\u200B|\uFEFF/g, '');
    text = text.replace(/[ \t]{2,}/g, ' ').trim();
    return text;
  }

  /**
   * Analyzes Telugu Unicode script deeply: counts aksharas, vowels, consonants,
   * gunintalu (vowel signs), ottulu (conjuncts), and checks for untransliterated English.
   */
  function analyzeTeluguScript(rawText) {
    const text = String(rawText || '');
    const chars = Array.from(text);
    let teluguChars = 0;
    let latinChars = 0;
    let vowels = 0;
    let consonants = 0;
    let gunintalu = 0;
    let ottulu = 0;
    let yogavaha = 0;
    let aksharas = 0;

    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      const code = ch.codePointAt(0);
      if (code >= 0x0C00 && code <= 0x0C7F) {
        teluguChars++;
        if (INDEPENDENT_VOWELS.has(ch)) { vowels++; aksharas++; }
        else if (CONSONANTS.has(ch)) {
          consonants++;
          if (i > 0 && chars[i - 1] === VIRAMA) ottulu++;
          else aksharas++;
        } else if (VOWEL_SIGNS.has(ch)) gunintalu++;
        else if (YOGAVAHA.has(ch)) yogavaha++;
      } else if (/[A-Za-z]/.test(ch)) {
        latinChars++;
      }
    }

    const totalLetters = teluguChars + latinChars;
    const purity = totalLetters ? Math.round((teluguChars / totalLetters) * 100) : 100;
    return {
      aksharas,
      vowels,
      consonants,
      gunintalu,
      ottulu,
      yogavaha,
      teluguChars,
      latinChars,
      purity,
      needsTransliteration: latinChars > 0
    };
  }

  /**
   * Splits Telugu text into natural TTS-safe chunks (<= maxLen chars) at clause boundaries.
   */
  function chunkTeluguForTts(text, maxLen = 170) {
    const clean = String(text || '').trim();
    if (!clean) return [];
    if (clean.length <= maxLen) return [clean];

    const words = clean.split(/\s+/);
    const chunks = [];
    let current = '';
    for (const w of words) {
      if ((current + ' ' + w).trim().length <= maxLen) {
        current = (current + ' ' + w).trim();
      } else {
        if (current) chunks.push(current);
        current = w;
      }
    }
    if (current) chunks.push(current);
    return chunks;
  }

  const API = {
    TENGLISH_DICT,
    LITERATURE_LIBRARY,
    ANDHRA_PHONETIC_RULES,
    numberToTeluguWords,
    convertTenglishToTelugu,
    normalizeNumbersToTelugu,
    applyAndhraPhonetics,
    prepareTeluguSpeech,
    analyzeTeluguScript,
    chunkTeluguForTts
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
  global.MIK_TELUGU_LEXICON = API;
})(typeof window !== 'undefined' ? window : globalThis);
