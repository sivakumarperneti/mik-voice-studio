/**
 * MIK Voice Studio — Canonical Voice Registry & 10-Modulation Matrix
 * 13 Main Village Cast categories + 6 Supporting categories = 19 categories × 5 voices = 95 Andhra-style Telugu voices.
 * Every voice supports all 10 expressive modulations (950 voice × modulation presets).
 */

(function (global) {
  'use strict';

  const MIK_DIALECTS = [
    {
      id: 'coastal_andhra',
      label: 'Coastal Andhra',
      teluguLabel: 'కోస్తా ఆంధ్ర',
      description: 'Polite, melodic Godavari–Krishna cadence with natural vowel flow.',
      promptCue: 'authentic Coastal Andhra Telugu accent with smooth melodic flow and courteous natural diction'
    },
    {
      id: 'godavari',
      label: 'Godavari Sweet',
      teluguLabel: 'గోదావరి యాస',
      description: 'Warm, affectionate village phrasing with soft rounded endings.',
      promptCue: 'warm affectionate East/West Godavari village Telugu accent with soft rhythmic phrasing and polite tone'
    },
    {
      id: 'guntur_crisp',
      label: 'Guntur Crisp',
      teluguLabel: 'గుంటూరు స్పష్టత',
      description: 'Clear, punchy, expressive dialogue delivery ideal for village drama.',
      promptCue: 'crisp energetic Guntur Andhra Telugu accent with sharp consonant clarity and expressive dialogue punch'
    },
    {
      id: 'krishna_neutral',
      label: 'Standard Andhra',
      teluguLabel: 'విజయవాడ / ప్రామాణికం',
      description: 'Clean Vijayawada–broadcast standard Telugu for narration & studio work.',
      promptCue: 'clean broadcast-standard Vijayawada Andhra Telugu accent, crystal clear natural pronunciation without pauses'
    }
  ];

  const MIK_MODULATIONS = [
    {
      id: 'natural',
      label: 'Natural',
      teluguLabel: 'సహజం',
      color: '#2DD4BF',
      description: 'Smooth everyday Andhra speech with seamless dialogue flow.',
      dsp: { pitch: 0.0, rate: 1.0, volume: 1.0, lowGain: 0, midGain: 1, highGain: 0.5, tremoloFreq: 0, tremoloDepth: 0, breath: 0, drive: 0, air: 0.08, pauseFactor: 0.15, compress: 0.3 },
      ssml: { rate: '0%', pitch: '0%', volume: 'default', style: 'chat' },
      promptCue: 'in a relaxed, completely natural conversational Andhra Telugu tone with continuous smooth flow and no awkward pauses'
    },
    {
      id: 'angry',
      label: 'Angry',
      teluguLabel: 'కోపం',
      color: '#EF4444',
      description: 'Tight jaw energy, sharp consonant attack, heated firm cadence.',
      dsp: { pitch: 0.8, rate: 1.12, volume: 1.22, lowGain: -1, midGain: 4.5, highGain: 2.5, tremoloFreq: 0, tremoloDepth: 0, breath: 0.05, drive: 0.28, air: 0.04, pauseFactor: 0.05, compress: 0.72 },
      ssml: { rate: '+10%', pitch: '+6%', volume: 'loud', style: 'angry' },
      promptCue: 'with sharp controlled anger, tense vocal energy, forceful stressed Andhra Telugu consonants, and rapid relentless pacing'
    },
    {
      id: 'yelling',
      label: 'Yelling',
      teluguLabel: 'అరుపు',
      color: '#F97316',
      description: 'High projection shout with bright upper-mid punch and wide energy.',
      dsp: { pitch: 2.1, rate: 1.18, volume: 1.38, lowGain: -2.5, midGain: 6.5, highGain: 4.5, tremoloFreq: 6, tremoloDepth: 0.03, breath: 0.08, drive: 0.42, air: 0.22, pauseFactor: 0.0, compress: 0.88 },
      ssml: { rate: '+16%', pitch: '+15%', volume: 'x-loud', style: 'shouting' },
      promptCue: 'yelling loudly across a room with urgent dramatic projection, bright strained voice, calling out in intense Andhra Telugu'
    },
    {
      id: 'smiling',
      label: 'Smiling',
      teluguLabel: 'చిరునవ్వు',
      color: '#F5A623',
      description: 'Bright lifted resonance with audible smile and warm bounce.',
      dsp: { pitch: 1.2, rate: 1.05, volume: 1.06, lowGain: -0.5, midGain: 2.5, highGain: 3.5, tremoloFreq: 0, tremoloDepth: 0, breath: 0.06, drive: 0, air: 0.14, pauseFactor: 0.1, compress: 0.35 },
      ssml: { rate: '+5%', pitch: '+8%', volume: 'default', style: 'cheerful' },
      promptCue: 'with a warm gentle smile audible in the voice, cheerful bright Andhra Telugu intonation, friendly and affectionate flow'
    },
    {
      id: 'weeping',
      label: 'Weeping',
      teluguLabel: 'ఏడుపు',
      color: '#60A5FA',
      description: 'Trembling emotional fragility, breathy sighs, falling cadence.',
      dsp: { pitch: -1.1, rate: 0.86, volume: 0.84, lowGain: 1.5, midGain: -1.5, highGain: -1.0, tremoloFreq: 5.8, tremoloDepth: 0.24, breath: 0.32, drive: 0, air: 0.24, pauseFactor: 0.38, compress: 0.22 },
      ssml: { rate: '-14%', pitch: '-6%', volume: 'soft', style: 'sad' },
      promptCue: 'weeping emotionally with a trembling voice, cracked vulnerable phrasing, holding back tears in heartfelt Andhra Telugu'
    },
    {
      id: 'whispering',
      label: 'Whispering',
      teluguLabel: 'గుసగుస',
      color: '#A78BFA',
      description: 'Intimate hushed close-mic delivery with airy high-mid texture.',
      dsp: { pitch: -0.4, rate: 0.9, volume: 0.62, lowGain: -8.0, midGain: 1.5, highGain: 5.5, tremoloFreq: 0, tremoloDepth: 0, breath: 0.58, drive: 0, air: 0.32, pauseFactor: 0.2, compress: 0.55 },
      ssml: { rate: '-10%', pitch: '-2%', volume: 'x-soft', style: 'whispering' },
      promptCue: 'whispering softly and secretly close to the microphone with intimate breathy hushed Andhra Telugu delivery'
    },
    {
      id: 'sad',
      label: 'Sad',
      teluguLabel: 'బాధ',
      color: '#38BDF8',
      description: 'Subdued warmth, slower contemplative flow, gentle falling ends.',
      dsp: { pitch: -1.6, rate: 0.88, volume: 0.86, lowGain: 2.5, midGain: -1.0, highGain: -3.0, tremoloFreq: 3.4, tremoloDepth: 0.06, breath: 0.14, drive: 0, air: 0.16, pauseFactor: 0.32, compress: 0.25 },
      ssml: { rate: '-12%', pitch: '-8%', volume: 'soft', style: 'sad' },
      promptCue: 'deeply sad and melancholic, subdued gentle pace with soft heartfelt Andhra Telugu emotional weight'
    },
    {
      id: 'excited',
      label: 'Excited',
      teluguLabel: 'ఉత్సాహం',
      color: '#FBBF24',
      description: 'Fast energetic rush, sparkling highs, upbeat rising pitch arcs.',
      dsp: { pitch: 2.3, rate: 1.2, volume: 1.18, lowGain: -1.5, midGain: 3.0, highGain: 4.5, tremoloFreq: 0, tremoloDepth: 0, breath: 0.04, drive: 0.1, air: 0.12, pauseFactor: 0.02, compress: 0.58 },
      ssml: { rate: '+18%', pitch: '+14%', volume: 'loud', style: 'excited' },
      promptCue: 'bursting with joyful excitement and lively energy, brisk continuous Andhra Telugu delivery with sparkling inflection'
    },
    {
      id: 'fearful',
      label: 'Fearful',
      teluguLabel: 'భయం',
      color: '#E879F9',
      description: 'Anxious breathy tension, micro-jitter, hurried cautious pacing.',
      dsp: { pitch: 1.4, rate: 1.15, volume: 0.9, lowGain: -3.5, midGain: 2.0, highGain: 2.5, tremoloFreq: 8.5, tremoloDepth: 0.16, breath: 0.28, drive: 0.05, air: 0.18, pauseFactor: 0.12, compress: 0.42 },
      ssml: { rate: '+12%', pitch: '+9%', volume: 'soft', style: 'terrified' },
      promptCue: 'nervous, frightened and breathless with urgent anxious tremor in natural dramatic Andhra Telugu'
    },
    {
      id: 'commanding',
      label: 'Commanding',
      teluguLabel: 'గంభీరం',
      color: '#34D399',
      description: 'Deep chest resonance, steady authority, measured confident tone.',
      dsp: { pitch: -1.9, rate: 0.94, volume: 1.16, lowGain: 4.5, midGain: 2.0, highGain: 1.0, tremoloFreq: 0, tremoloDepth: 0, breath: 0, drive: 0.14, air: 0.1, pauseFactor: 0.22, compress: 0.65 },
      ssml: { rate: '-5%', pitch: '-9%', volume: 'loud', style: 'serious' },
      promptCue: 'authoritative, calm, dignified and commanding with rich chest resonance in firm dignified Andhra Telugu'
    }
  ];

  // 13 MAIN VILLAGE CAST characters (featured at top) + 6 supporting diverse groups = 19 categories × 5 voices = 95 voices
  const MIK_CATEGORIES = [
    // --- MAIN VILLAGE CAST ---
    {
      id: 'bujji',
      label: 'Bujji (Kid)',
      teluguLabel: 'బుజ్జి · చిన్న పాప',
      ageRange: '8–10 yrs',
      ageGroup: 'child',
      gender: 'female',
      groupTier: 'main',
      accent: '#F472B6',
      baseVoices: { edge: 'te-IN-ShrutiNeural', azure: 'te-IN-ShrutiNeural', sarvam: 'pavithra', google: 'te-IN-Standard-A' },
      sample: 'అమ్మా, నాకు ఈరోజు స్కూల్లో దివ్య టీచర్ బహుమతి ఇచ్చారు! నాన్నమ్మకు కూడా చూపించాలి.',
      sampleTinglish: 'Ammaa, naaku eeroju schoollo Divya teacher bahumathi ichaaru! Naannammaku kooda choopinchaali.'
    },
    {
      id: 'kodalu',
      label: 'Kodalu',
      teluguLabel: 'కోడలు',
      ageRange: '25 yrs',
      ageGroup: 'adult',
      gender: 'female',
      groupTier: 'main',
      accent: '#FB923C',
      baseVoices: { edge: 'te-IN-ShrutiNeural', azure: 'te-IN-ShrutiNeural', sarvam: 'meera', google: 'te-IN-Wavenet-A' },
      sample: 'అత్తయ్యా, వేడివేడిగా కాఫీ పెట్టాను. మీరు కూడా మామయ్యతో కలిసి తాగండి... నేను టిఫిన్ సిద్ధం చేస్తాను.',
      sampleTinglish: 'Atthayyaa, vedi-vedigaa coffee pettaanu. Meeru kooda maamayyatho kalisi thaagandi... nenu tiffin siddham chesthaanu.'
    },
    {
      id: 'koduku',
      label: 'Koduku',
      teluguLabel: 'కొడుకు',
      ageRange: '30 yrs',
      ageGroup: 'adult',
      gender: 'male',
      groupTier: 'main',
      accent: '#F5A623',
      baseVoices: { edge: 'te-IN-MohanNeural', azure: 'te-IN-MohanNeural', sarvam: 'amol', google: 'te-IN-Wavenet-B' },
      sample: 'అమ్మా, నాన్నా... మీరు ఏం కంగారు పడకండి. నేను టీ స్టాల్ బాబాయ్ దగ్గరికి వెళ్లి, సర్పంచ్ గారిని కలిసి, ఇప్పుడే వస్తాను.',
      sampleTinglish: 'Ammaa, naannaa... meeru em kangaaru padakandi. Nenu tea stall baabaayi daggariki velli, sarpanch gaarini kalisi, ippude vasthaanu.'
    },
    {
      id: 'amma',
      label: 'Amma',
      teluguLabel: 'అమ్మ',
      ageRange: '50 yrs',
      ageGroup: 'middle',
      gender: 'female',
      groupTier: 'main',
      accent: '#F59E0B',
      baseVoices: { edge: 'te-IN-ShrutiNeural', azure: 'te-IN-ShrutiNeural', sarvam: 'arfa', google: 'te-IN-Wavenet-A' },
      sample: 'అరేయ్ కొడుకా, పొద్దున్నే ఖాళీ కడుపుతో బయటికి వెళ్లకు రా! కోడలు వేడిగా ఇడ్లీ చేసింది, తిని వెళ్లు.',
      sampleTinglish: 'Arey kodukaa, poddunne khaali kaduputho bayatiki vellaku raa! Kodalu vedigaa idli chesindi, thini vellu.'
    },
    {
      id: 'nanna',
      label: 'Nanna',
      teluguLabel: 'నాన్న',
      ageRange: '55 yrs',
      ageGroup: 'middle',
      gender: 'male',
      groupTier: 'main',
      accent: '#EAB308',
      baseVoices: { edge: 'te-IN-MohanNeural', azure: 'te-IN-MohanNeural', sarvam: 'arjun', google: 'te-IN-Standard-B' },
      sample: 'చూడు నాన్నా, ఊరిలో అందరితో మంచిగా ఉంటేనే మన కుటుంబానికి గౌరవం నిలబడుతుంది. జాగ్రత్తగా మాట్లాడు.',
      sampleTinglish: 'Choodu naannaa, oorilo andaritho manchigaa untene mana kutumbaaniki gauravam nilabaduthundi. Jaagratthagaa maatlaadu.'
    },
    {
      id: 'tea_stall_babai',
      label: 'Tea Stall Babai',
      teluguLabel: 'టీ స్టాల్ బాబాయ్',
      ageRange: '60 yrs',
      ageGroup: 'middle',
      gender: 'male',
      groupTier: 'main',
      accent: '#D97706',
      baseVoices: { edge: 'te-IN-MohanNeural', azure: 'te-IN-MohanNeural', sarvam: 'amol', google: 'te-IN-Standard-B' },
      sample: 'రాండి బాబూ, వేడివేడి అల్లం టీ పోస్తాను! ఊరి విశేషాలన్నీ ఇక్కడే తేలిపోతాయి... చెప్పండి, ఏంటి సంగతి?',
      sampleTinglish: 'Raandi baaboo, vedi-vedi allam tea posthaanu! Oori visheshaalanni ikkade thelipothaayi... cheppandi, enti sangathi?'
    },
    {
      id: 'sarpanch',
      label: 'Sarpanch',
      teluguLabel: 'సర్పంచ్',
      ageRange: '45 yrs',
      ageGroup: 'middle',
      gender: 'male',
      groupTier: 'main',
      accent: '#10B981',
      baseVoices: { edge: 'te-IN-MohanNeural', azure: 'te-IN-MohanNeural', sarvam: 'arjun', google: 'te-IN-Wavenet-B' },
      sample: 'మన ఊరి అభివృద్ధికి ప్రతి ఒక్కరూ సహకరించాలి. ఈరోజు సాయంత్రం, పంచాయతీ దగ్గర అందరూ తప్పకుండా కలవండి!',
      sampleTinglish: 'Mana oori abhivruddhiki prathi okkaroo sahakarinchaali. Eeroju saayanthram, panchaayathi daggara andaroo thappakundaa kalavandi!'
    },
    {
      id: 'divya_teacher',
      label: 'Divya (Teacher)',
      teluguLabel: 'దివ్య · స్కూల్ టీచర్',
      ageRange: '22–25 yrs',
      ageGroup: 'adult',
      gender: 'female',
      groupTier: 'main',
      accent: '#14B8A6',
      baseVoices: { edge: 'te-IN-ShrutiNeural', azure: 'te-IN-ShrutiNeural', sarvam: 'maitreyi', google: 'te-IN-Wavenet-A' },
      sample: 'పిల్లలూ, అందరూ శ్రద్ధగా వినండి! ఈరోజు పాఠం చాలా ఆసక్తికరంగా ఉంటుంది. బుజ్జీ, నువ్వు ముందు వరుసలో కూర్చో.',
      sampleTinglish: 'Pillaloo, andaroo shraddhagaa vinandi! Eeroju paatham chaalaa aasakthikarangaa untundi. Bujjee, nuvvu mundu varusalo koorcho.'
    },
    {
      id: 'chanti',
      label: 'Chanti (Influencer)',
      teluguLabel: 'చంటి · ఇన్‌ఫ్లుయెన్సర్',
      ageRange: '22–27 yrs',
      ageGroup: 'youth',
      gender: 'male',
      groupTier: 'main',
      accent: '#38BDF8',
      baseVoices: { edge: 'te-IN-MohanNeural', azure: 'te-IN-MohanNeural', sarvam: 'arvind', google: 'te-IN-Wavenet-B' },
      sample: 'హాయ్ ఫ్రెండ్స్, నేను మీ చంటిని! మన ఊరి బిజినెస్ ఐడియా ఈరోజు రీల్‌లో వైరల్ అయిపోయింది... వెంటనే ఫాలో కొట్టండి!',
      sampleTinglish: 'Hi friends, nenu mee Chantini! Mana oori business idea eeroju reello viral ayipoyindi... ventane follow kottandi!'
    },
    {
      id: 'pakkinti_aunty',
      label: 'Pakkinti Aunty',
      teluguLabel: 'పక్కింటి ఆంటీ',
      ageRange: '45 yrs',
      ageGroup: 'middle',
      gender: 'female',
      groupTier: 'main',
      accent: '#EC4899',
      baseVoices: { edge: 'te-IN-ShrutiNeural', azure: 'te-IN-ShrutiNeural', sarvam: 'meera', google: 'te-IN-Wavenet-A' },
      sample: 'ఓయమ్మా, నిన్న సాయంత్రం ఏం జరిగిందో తెలుసా? చెవిలో చెప్తాను, ఎవరికీ చెప్పకండి... అసలు ఆ విషయం విని షాకైపోయా!',
      sampleTinglish: 'Oyammaa, ninna saayanthram em jarigindo thelusaa? Chevilo chepthaanu, evarikee cheppakandi... asalu aa vishayam vini shock ayipoyaa!'
    },
    {
      id: 'student_female_16',
      label: 'Female Student (16)',
      teluguLabel: 'విద్యార్థిని (16 ఏళ్లు)',
      ageRange: '16 yrs',
      ageGroup: 'student',
      gender: 'female',
      groupTier: 'main',
      accent: '#C084FC',
      baseVoices: { edge: 'te-IN-ShrutiNeural', azure: 'te-IN-ShrutiNeural', sarvam: 'pavithra', google: 'te-IN-Wavenet-A' },
      sample: 'అక్కా, రేపు టెన్త్ క్లాస్ మాథ్స్ టెస్ట్ ఉందంట! నాకు చాలా భయంగా ఉంది... కొంచెం సహాయం చేస్తావా?',
      sampleTinglish: 'Akkaa, repu tenth class maths test undanta! Naaku chaalaa bhayangaa undi... konchem sahaayam chesthaavaa?'
    },
    {
      id: 'school_watchman',
      label: 'School Watchman',
      teluguLabel: 'స్కూల్ వాచ్‌మ్యాన్',
      ageRange: '50 yrs',
      ageGroup: 'middle',
      gender: 'male',
      groupTier: 'main',
      accent: '#64748B',
      baseVoices: { edge: 'te-IN-MohanNeural', azure: 'te-IN-MohanNeural', sarvam: 'arjun', google: 'te-IN-Standard-B' },
      sample: 'ఏయ్ పిల్లలూ, గేటు దగ్గర ఆగండి! గంట కొట్టాకే లోపలికి వెళ్లాలి. దివ్య టీచర్ వచ్చాకనే రిజిస్టర్ తీస్తాను.',
      sampleTinglish: 'Ey pillaloo, gate daggara aagandi! Ganta kottaake lopaliki vellaali. Divya teacher vachaakane register theesthaanu.'
    },
    {
      id: 'school_aaya',
      label: 'School Aaya',
      teluguLabel: 'స్కూల్ ఆయా',
      ageRange: '40 yrs',
      ageGroup: 'middle',
      gender: 'female',
      groupTier: 'main',
      accent: '#FB7185',
      baseVoices: { edge: 'te-IN-ShrutiNeural', azure: 'te-IN-ShrutiNeural', sarvam: 'arfa', google: 'te-IN-Standard-A' },
      sample: 'రా నాన్నా బుజ్జీ, నీళ్ల సీసా మర్చిపోయావా? ఇదిగో తీసుకో. గది అంతా ఇప్పుడే తుడిచాను, జాగ్రత్తగా నడవమ్మా.',
      sampleTinglish: 'Raa naannaa bujjee, neella seesaa marchipoyaavaa? Idigo theesuko. Gadi anthaa ippude thudichaanu, jaagratthagaa nadavammaa.'
    },

    // --- SUPPORTING & ADDITIONAL DIVERSE VOICES ---
    {
      id: 'child_boy',
      label: 'Child Boy',
      teluguLabel: 'చిన్న అబ్బాయి',
      ageRange: '8–10 yrs',
      ageGroup: 'child',
      gender: 'male',
      groupTier: 'supporting',
      accent: '#38BDF8',
      baseVoices: { edge: 'te-IN-MohanNeural', azure: 'te-IN-MohanNeural', sarvam: 'arvind', google: 'te-IN-Standard-B' },
      sample: 'అమ్మా, నేను హోమ్‌వర్క్ అయిపోయాను! స్నేహితులతో చెరువు గట్టు దగ్గర క్రికెట్ ఆడుకోవడానికి వెళ్లనా?',
      sampleTinglish: 'Ammaa, nenu homework ayipoyaanu! Snehithulatho cheruvu gattu daggara cricket aadukovadaaniki vellanaa?'
    },
    {
      id: 'teen_boy',
      label: 'Young Boy (Teen)',
      teluguLabel: 'యువ కుర్రాడు',
      ageRange: '13–17 yrs',
      ageGroup: 'youth',
      gender: 'male',
      groupTier: 'supporting',
      accent: '#2DD4BF',
      baseVoices: { edge: 'te-IN-MohanNeural', azure: 'te-IN-MohanNeural', sarvam: 'arvind', google: 'te-IN-Standard-B' },
      sample: 'అరేయ్, బస్సు మిస్ అవుతుందేమో! త్వరగా రా మచ్చా, ఈరోజు ఊరి కబడ్డీ మ్యాచ్ ఫైనల్స్ చూడాలి.',
      sampleTinglish: 'Arey, bus miss avuthundemo! Thvaragaa raa machchaa, eeroju oori kabaddi match finals choodaali.'
    },
    {
      id: 'student_male',
      label: 'Male Student',
      teluguLabel: 'విద్యార్థి',
      ageRange: '18–23 yrs',
      ageGroup: 'student',
      gender: 'male',
      groupTier: 'supporting',
      accent: '#60A5FA',
      baseVoices: { edge: 'te-IN-MohanNeural', azure: 'te-IN-MohanNeural', sarvam: 'arvind', google: 'te-IN-Wavenet-B' },
      sample: 'సర్, ఈ ప్రాజెక్ట్ రిపోర్ట్ రాత్రంతా కూర్చుని పూర్తి చేశాను. ఒక్కసారి చూసి, మీ సలహా చెప్పగలరా?',
      sampleTinglish: 'Sir, ee project report raathranthaa koorchuni poorthi chesaanu. Okkasaari choosi, mee salaha cheppagalaraa?'
    },
    {
      id: 'village_extras',
      label: 'Village Extras',
      teluguLabel: 'ఇతర గ్రామ పాత్రలు',
      ageRange: '30–55 yrs',
      ageGroup: 'adult',
      gender: 'male',
      groupTier: 'supporting',
      accent: '#A78BFA',
      baseVoices: { edge: 'te-IN-MohanNeural', azure: 'te-IN-MohanNeural', sarvam: 'amol', google: 'te-IN-Standard-B' },
      sample: 'అయ్యా, ఉత్తరం వచ్చింది, ఇక్కడ సంతకం పెట్టండి! అలాగే, రేపు మార్కెట్ దగ్గర తాజా కూరగాయలు వస్తాయట.',
      sampleTinglish: 'Ayyaa, uttharam vachindi, ikkada santhakam pettandi! Alaage, repu market daggara thaajaa kooragaayalu vasthaayata.'
    },
    {
      id: 'grandfather',
      label: 'Grandfather',
      teluguLabel: 'తాతయ్య',
      ageRange: '70+ yrs',
      ageGroup: 'elder',
      gender: 'male',
      groupTier: 'supporting',
      accent: '#94A3B8',
      baseVoices: { edge: 'te-IN-MohanNeural', azure: 'te-IN-MohanNeural', sarvam: 'arjun', google: 'te-IN-Standard-B' },
      sample: 'అబ్బాయ్, మా కాలంలో ఇన్ని సదుపాయాలు లేకపోయినా... ఊరంతా ఒకే కుటుంబంలా, ప్రేమగా బతికేవాళ్లం రా.',
      sampleTinglish: 'Abbaayi, maa kaalamlo inni sadupaayaalu lekapoyinaa... ooranthaa oke kutumbamlaa, premagaa bathikevaallam raa.'
    },
    {
      id: 'grandmother',
      label: 'Grandmother',
      teluguLabel: 'నాన్నమ్మ / అమ్మమ్మ',
      ageRange: '70+ yrs',
      ageGroup: 'elder',
      gender: 'female',
      groupTier: 'supporting',
      accent: '#E2E8F0',
      baseVoices: { edge: 'te-IN-ShrutiNeural', azure: 'te-IN-ShrutiNeural', sarvam: 'arfa', google: 'te-IN-Standard-A' },
      sample: 'ఓయమ్మా బుజ్జీ, కడుపు నిండా తిన్నావా లేదా? ఒంట్లో శక్తి ఉండాలంటే, వేళకి ఇంత అన్నం తినాలి తల్లీ.',
      sampleTinglish: 'Oyammaa bujjee, kadupu nindaa thinnaavaa ledaa? Ontlo shakthi undaalaante, velaki intha annam thinaali thallee.'
    }
  ];

  // 5 distinct voices per category (19 × 5 = 95 voices)
  const VOICE_SEEDS = {
    bujji: [
      ['bujji', 'Bujji', 'బుజ్జి', 'coastal_andhra', 'Main signature playful 8–10 yr village girl', { pitch: 6.1, rate: 1.09, lowGain: -5.5, midGain: 2.5, highGain: 4.8, breath: 0.06, warmth: 0 }],
      ['bujji_sweet', 'Bujji · Sweet', 'బుజ్జి · ముద్దుగా', 'godavari', 'Soft innocent affectionate Bujji tone', { pitch: 6.6, rate: 1.03, lowGain: -6.0, midGain: 1.8, highGain: 4.2, breath: 0.1, warmth: 0.5 }],
      ['bujji_naughty', 'Bujji · Playful', 'బుజ్జి · అల్లరి', 'guntur_crisp', 'Cheeky giggling mischievous Bujji', { pitch: 5.5, rate: 1.16, lowGain: -5.0, midGain: 3.4, highGain: 4.9, breath: 0.03, warmth: -0.8 }],
      ['bujji_curious', 'Bujji · Curious', 'బుజ్జి · అమాయకం', 'krishna_neutral', 'Question-asking bright schoolgirl tone', { pitch: 5.1, rate: 1.05, lowGain: -4.6, midGain: 2.2, highGain: 3.8, breath: 0.07, warmth: 0.3 }],
      ['bujji_excited', 'Bujji · Bubbly', 'బుజ్జి · ఉల్లాసం', 'godavari', 'High-energy storytelling 10 yr girl', { pitch: 4.7, rate: 1.14, lowGain: -4.2, midGain: 2.8, highGain: 4.5, breath: 0.05, warmth: 0 }]
    ],
    kodalu: [
      ['kodalu', 'Kodalu', 'కోడలు', 'coastal_andhra', 'Main warm respectful 25 yr daughter-in-law', { pitch: 0.6, rate: 1.01, lowGain: -0.2, midGain: 1.8, highGain: 2.0, breath: 0.05, warmth: 1.2 }],
      ['kodalu_gentle', 'Kodalu · Soft', 'కోడలు · మృదువు', 'godavari', 'Shy affectionate newly-married tone', { pitch: 1.0, rate: 0.96, lowGain: -0.6, midGain: 1.4, highGain: 2.4, breath: 0.08, warmth: 1.6 }],
      ['kodalu_smart', 'Kodalu · Smart', 'కోడలు · చురుకు', 'krishna_neutral', 'Clear confident modern village kodalu', { pitch: 0.2, rate: 1.05, lowGain: 0.2, midGain: 2.4, highGain: 2.2, breath: 0.03, warmth: 0.8 }],
      ['kodalu_lively', 'Kodalu · Lively', 'కోడలు · సరదా', 'guntur_crisp', 'Expressive spirited young wife', { pitch: 0.8, rate: 1.08, lowGain: -0.4, midGain: 2.8, highGain: 2.5, breath: 0.03, warmth: 0.6 }],
      ['kodalu_caring', 'Kodalu · Caring', 'కోడలు · ఆప్యాయత', 'coastal_andhra', 'Calm empathetic family pillar tone', { pitch: -0.2, rate: 0.98, lowGain: 0.8, midGain: 1.6, highGain: 1.4, breath: 0.06, warmth: 1.8 }]
    ],
    koduku: [
      ['koduku', 'Koduku', 'కొడుకు', 'coastal_andhra', 'Main grounded caring 30 yr son', { pitch: -0.3, rate: 1.02, lowGain: 1.2, midGain: 1.8, highGain: 1.0, breath: 0.02, warmth: 1.4 }],
      ['koduku_warm', 'Koduku · Devoted', 'కొడుకు · ప్రేమగా', 'godavari', 'Affectionate respectful family son', { pitch: 0.1, rate: 0.97, lowGain: 1.0, midGain: 1.4, highGain: 0.8, breath: 0.04, warmth: 1.8 }],
      ['koduku_bold', 'Koduku · Firm', 'కొడుకు · ధైర్యం', 'guntur_crisp', 'Confident responsible young man', { pitch: -1.0, rate: 1.06, lowGain: 2.0, midGain: 2.6, highGain: 1.4, breath: 0.02, warmth: 1.0 }],
      ['koduku_modern', 'Koduku · Urban', 'కొడుకు · ఆధునికం', 'krishna_neutral', 'Smooth working-professional son', { pitch: -0.7, rate: 1.04, lowGain: 1.5, midGain: 2.0, highGain: 1.2, breath: 0.01, warmth: 1.2 }],
      ['koduku_calm', 'Koduku · Calm', 'కొడుకు · శాంతం', 'coastal_andhra', 'Patient reassuring brother/son', { pitch: -1.2, rate: 0.95, lowGain: 2.4, midGain: 1.5, highGain: 0.6, breath: 0.02, warmth: 2.0 }]
    ],
    amma: [
      ['amma', 'Amma', 'అమ్మ', 'godavari', 'Main loving protective 50 yr village mother', { pitch: -1.3, rate: 0.93, lowGain: 2.4, midGain: 1.6, highGain: 0.5, breath: 0.06, warmth: 2.8 }],
      ['amma_warm', 'Amma · Tender', 'అమ్మ · ఆప్యాయత', 'coastal_andhra', 'Comforting gentle nurturing mom', { pitch: -1.0, rate: 0.91, lowGain: 2.0, midGain: 1.2, highGain: 0.8, breath: 0.07, warmth: 2.6 }],
      ['amma_strict', 'Amma · Strict', 'అమ్మ · కటువు', 'guntur_crisp', 'Firm household discipline Amma', { pitch: -1.7, rate: 0.99, lowGain: 2.8, midGain: 2.8, highGain: 1.2, breath: 0.02, warmth: 1.6 }],
      ['amma_worried', 'Amma · Worried', 'అమ్మ · ఆందోళన', 'godavari', 'Emotional caring motherly concern', { pitch: -0.8, rate: 0.96, lowGain: 1.6, midGain: 1.8, highGain: 0.6, tremolo: 0.04, breath: 0.09, warmth: 2.4 }],
      ['amma_dignified', 'Amma · Wise', 'అమ్మ · గౌరవం', 'krishna_neutral', 'Composed mature 50 yr matriarch', { pitch: -1.9, rate: 0.9, lowGain: 3.0, midGain: 1.6, highGain: 0.2, breath: 0.04, warmth: 3.0 }]
    ],
    nanna: [
      ['nanna', 'Nanna', 'నాన్న', 'coastal_andhra', 'Main steady dignified 55 yr village father', { pitch: -2.2, rate: 0.91, lowGain: 3.6, midGain: 1.8, highGain: 0.2, breath: 0.02, warmth: 2.8 }],
      ['nanna_soft', 'Nanna · Kind', 'నాన్న · ప్రేమ', 'godavari', 'Soft-spoken mentoring father', { pitch: -1.7, rate: 0.89, lowGain: 3.0, midGain: 1.4, highGain: 0.0, breath: 0.04, warmth: 3.0 }],
      ['nanna_stern', 'Nanna · Stern', 'నాన్న · గంభీరం', 'guntur_crisp', 'Strict principled head of family', { pitch: -2.8, rate: 0.95, lowGain: 4.4, midGain: 2.8, highGain: 0.6, breath: 0.01, warmth: 2.2 }],
      ['nanna_rustic', 'Nanna · Rustic', 'నాన్న · రైతు', 'godavari', 'Earthy hardworking village father', { pitch: -2.0, rate: 0.92, lowGain: 3.8, midGain: 2.2, highGain: -0.2, rasp: 0.14, breath: 0.05, warmth: 2.6 }],
      ['nanna_calm', 'Nanna · Wise', 'నాన్న · అనుభవం', 'krishna_neutral', 'Measured philosophical 55 yr dad', { pitch: -2.5, rate: 0.88, lowGain: 4.0, midGain: 1.6, highGain: -0.3, breath: 0.03, warmth: 3.1 }]
    ],
    tea_stall_babai: [
      ['tea_babai', 'Tea Stall Babai', 'టీ స్టాల్ బాబాయ్', 'godavari', 'Main cheerful chatty 60 yr tea master', { pitch: -2.6, rate: 0.94, lowGain: 3.8, midGain: 3.0, highGain: 0.4, rasp: 0.22, breath: 0.06, warmth: 2.4 }],
      ['tea_babai_humour', 'Babai · Humorous', 'బాబాయ్ · హాస్యం', 'guntur_crisp', 'Witty teasing village commentator', { pitch: -2.1, rate: 1.0, lowGain: 3.2, midGain: 3.4, highGain: 0.8, rasp: 0.18, breath: 0.04, warmth: 2.0 }],
      ['tea_babai_raspy', 'Babai · Seasoned', 'బాబాయ్ · గరుకు', 'coastal_andhra', 'Deep gravelly 60 yr old-timer', { pitch: -3.3, rate: 0.88, lowGain: 4.6, midGain: 2.6, highGain: -0.6, rasp: 0.34, tremolo: 0.05, breath: 0.1, warmth: 2.8 }],
      ['tea_babai_warm', 'Babai · Welcoming', 'బాబాయ్ · ఆప్యాయత', 'godavari', 'Friendly neighborhood gossip hub', { pitch: -2.4, rate: 0.91, lowGain: 3.6, midGain: 2.2, highGain: 0.2, rasp: 0.16, breath: 0.07, warmth: 2.8 }],
      ['tea_babai_sharp', 'Babai · Alert', 'బాబాయ్ · చురుకు', 'guntur_crisp', 'Quick outspoken stall owner', { pitch: -1.9, rate: 1.02, lowGain: 3.0, midGain: 3.6, highGain: 1.0, rasp: 0.2, breath: 0.04, warmth: 1.8 }]
    ],
    sarpanch: [
      ['sarpanch', 'Sarpanch', 'సర్పంచ్', 'guntur_crisp', 'Main commanding 45 yr village leader', { pitch: -2.7, rate: 0.95, lowGain: 4.6, midGain: 3.0, highGain: 0.8, breath: 0.01, warmth: 2.2 }],
      ['sarpanch_diplomat', 'Sarpanch · Smooth', 'సర్పంచ్ · మృదువు', 'coastal_andhra', 'Polite persuasive panchayat head', { pitch: -2.1, rate: 0.93, lowGain: 3.8, midGain: 2.2, highGain: 0.6, breath: 0.02, warmth: 2.6 }],
      ['sarpanch_loud', 'Sarpanch · Public', 'సర్పంచ్ · సభ', 'guntur_crisp', 'Oratorical rally/meeting leader voice', { pitch: -2.4, rate: 1.02, lowGain: 4.2, midGain: 3.8, highGain: 1.5, rasp: 0.12, breath: 0.01, warmth: 1.6 }],
      ['sarpanch_stern', 'Sarpanch · Tough', 'సర్పంచ్ · కఠినం', 'krishna_neutral', 'No-nonsense authoritative decision maker', { pitch: -3.2, rate: 0.9, lowGain: 5.0, midGain: 2.8, highGain: 0.2, rasp: 0.16, breath: 0, warmth: 2.4 }],
      ['sarpanch_elderly', 'Sarpanch · Senior', 'సర్పంచ్ · పెద్ద', 'godavari', 'Respected conciliator Sarpanch', { pitch: -2.5, rate: 0.89, lowGain: 4.4, midGain: 2.0, highGain: 0.0, breath: 0.03, warmth: 3.0 }]
    ],
    divya_teacher: [
      ['divya', 'Divya', 'దివ్య', 'krishna_neutral', 'Main crisp warm 22–25 yr school teacher', { pitch: 0.8, rate: 1.0, lowGain: 0.0, midGain: 2.2, highGain: 2.2, breath: 0.04, warmth: 1.2 }],
      ['divya_gentle', 'Divya · Kind', 'దివ్య · ప్రేమ', 'coastal_andhra', 'Patient affectionate primary teacher', { pitch: 1.1, rate: 0.95, lowGain: -0.4, midGain: 1.8, highGain: 2.4, breath: 0.06, warmth: 1.6 }],
      ['divya_strict', 'Divya · Classroom', 'దివ్య · క్రమశిక్షణ', 'guntur_crisp', 'Clear projecting classroom voice', { pitch: 0.3, rate: 1.04, lowGain: 0.5, midGain: 3.0, highGain: 2.4, breath: 0.02, warmth: 0.8 }],
      ['divya_cheerful', 'Divya · Smiling', 'దివ్య · ఉత్సాహం', 'godavari', 'Encouraging playful mentor tone', { pitch: 1.4, rate: 1.03, lowGain: -0.6, midGain: 2.0, highGain: 2.8, breath: 0.05, warmth: 1.2 }],
      ['divya_calm', 'Divya · Story', 'దివ్య · కథ', 'krishna_neutral', 'Articulate narration & lesson reader', { pitch: 0.5, rate: 0.94, lowGain: 0.2, midGain: 1.8, highGain: 1.8, breath: 0.05, warmth: 1.5 }]
    ],
    chanti: [
      ['chanti', 'Chanti', 'చంటి', 'guntur_crisp', 'Main energetic influencer & entrepreneur', { pitch: 1.4, rate: 1.15, lowGain: -1.0, midGain: 3.0, highGain: 2.8, breath: 0.03, warmth: 0.2 }],
      ['chanti_reel', 'Chanti · Viral Reel', 'చంటి · రీల్', 'coastal_andhra', 'Fast upbeat social media host', { pitch: 1.9, rate: 1.2, lowGain: -1.4, midGain: 3.4, highGain: 3.2, breath: 0.04, warmth: -0.2 }],
      ['chanti_pitch', 'Chanti · Pitch', 'చంటి · బిజినెస్', 'krishna_neutral', 'Confident startup founder pitch voice', { pitch: 0.6, rate: 1.08, lowGain: 0.2, midGain: 2.4, highGain: 2.0, breath: 0.02, warmth: 0.8 }],
      ['chanti_funny', 'Chanti · Comedy', 'చంటి · ఫన్', 'godavari', 'Playful witty creator tone', { pitch: 1.6, rate: 1.12, lowGain: -0.8, midGain: 2.8, highGain: 2.6, breath: 0.05, warmth: 0.4 }],
      ['chanti_chill', 'Chanti · Casual', 'చంటి · సహజం', 'coastal_andhra', 'Relaxed friendly vlog talkback', { pitch: 0.9, rate: 1.05, lowGain: 0.0, midGain: 2.0, highGain: 1.8, breath: 0.04, warmth: 1.0 }]
    ],
    pakkinti_aunty: [
      ['pakkinti_aunty', 'Pakkinti Aunty', 'పక్కింటి ఆంటీ', 'godavari', 'Main juicy gossiping 45 yr neighbor', { pitch: -0.3, rate: 1.11, lowGain: 0.8, midGain: 3.4, highGain: 2.5, breath: 0.04, warmth: 1.2 }],
      ['aunty_dramatic', 'Aunty · Dramatic', 'ఆంటీ · ఓవర్', 'guntur_crisp', 'Expressive eyebrow-raising gasps & punch', { pitch: 0.2, rate: 1.14, lowGain: 0.4, midGain: 3.8, highGain: 2.8, breath: 0.03, warmth: 0.8 }],
      ['aunty_whisper', 'Aunty · Secret', 'ఆంటీ · రహస్యం', 'godavari', 'Hushed conspiratorial compound-wall chat', { pitch: -0.8, rate: 1.04, lowGain: 0.0, midGain: 2.6, highGain: 2.2, breath: 0.16, warmth: 1.4 }],
      ['aunty_sharp', 'Aunty · Sarcastic', 'ఆంటీ · చురక', 'guntur_crisp', 'Quick-tongued candid commentator', { pitch: -0.9, rate: 1.09, lowGain: 1.6, midGain: 3.6, highGain: 2.0, rasp: 0.1, breath: 0.03, warmth: 1.2 }],
      ['aunty_sweet', 'Aunty · Fake-Sweet', 'ఆంటీ · తియ్యగా', 'coastal_andhra', 'Polite curious visitor asking questions', { pitch: 0.0, rate: 1.05, lowGain: 1.0, midGain: 2.4, highGain: 1.8, breath: 0.06, warmth: 1.6 }]
    ],
    student_female_16: [
      ['student16', 'Kavya (16)', 'కావ్య (16)', 'coastal_andhra', 'Main bright 16 yr schoolgirl student', { pitch: 2.4, rate: 1.07, lowGain: -2.2, midGain: 2.2, highGain: 3.0, breath: 0.05, warmth: 0.6 }],
      ['student16_shy', 'Sravani (16)', 'శ్రావణి (16)', 'godavari', 'Soft thoughtful 16 yr student', { pitch: 2.8, rate: 1.0, lowGain: -2.8, midGain: 1.6, highGain: 3.4, breath: 0.09, warmth: 1.0 }],
      ['student16_bold', 'Nikitha (16)', 'నిఖిత (16)', 'guntur_crisp', 'Confident class topper teen girl', { pitch: 1.8, rate: 1.13, lowGain: -1.8, midGain: 3.0, highGain: 2.6, breath: 0.03, warmth: -0.2 }],
      ['student16_bubbly', 'Harshitha (16)', 'హర్షిత (16)', 'krishna_neutral', 'Lively friendly classmate voice', { pitch: 2.1, rate: 1.1, lowGain: -2.0, midGain: 2.5, highGain: 2.8, breath: 0.04, warmth: 0.2 }],
      ['student16_sister', 'Meghana (16)', 'మేఘన (16)', 'coastal_andhra', 'Caring older-sister teen voice', { pitch: 1.5, rate: 1.01, lowGain: -1.4, midGain: 1.8, highGain: 2.2, breath: 0.06, warmth: 1.0 }]
    ],
    school_watchman: [
      ['watchman', 'Watchman', 'వాచ్‌మ్యాన్', 'guntur_crisp', 'Main gruff alert 50 yr school watchman', { pitch: -2.9, rate: 0.92, lowGain: 4.4, midGain: 3.2, highGain: 0.4, rasp: 0.28, breath: 0.06, warmth: 2.0 }],
      ['watchman_kind', 'Watchman · Kind', 'వాచ్‌మ్యాన్ · మంచి', 'godavari', 'Friendly caring uncle at school gate', { pitch: -2.2, rate: 0.9, lowGain: 3.8, midGain: 2.2, highGain: 0.2, rasp: 0.16, breath: 0.07, warmth: 2.6 }],
      ['watchman_strict', 'Watchman · Strict', 'వాచ్‌మ్యాన్ · కఠినం', 'guntur_crisp', 'No-entry booming gatekeeper voice', { pitch: -3.4, rate: 0.95, lowGain: 5.0, midGain: 3.6, highGain: 0.6, rasp: 0.34, breath: 0.04, warmth: 1.8 }],
      ['watchman_tired', 'Watchman · Night', 'వాచ్‌మ్యాన్ · అలసట', 'coastal_andhra', 'Low slow late-shift watchman tone', { pitch: -3.1, rate: 0.84, lowGain: 4.2, midGain: 1.6, highGain: -1.0, rasp: 0.26, tremolo: 0.05, breath: 0.12, warmth: 2.8 }],
      ['watchman_rustic', 'Watchman · Rustic', 'వాచ్‌మ్యాన్ · గ్రామీణం', 'coastal_andhra', 'Bold weathered local guard', { pitch: -2.6, rate: 0.93, lowGain: 4.0, midGain: 2.8, highGain: 0.0, rasp: 0.24, breath: 0.05, warmth: 2.2 }]
    ],
    school_aaya: [
      ['aaya', 'School Aaya', 'స్కూల్ ఆయా', 'godavari', 'Main warm hardworking 40 yr school aaya', { pitch: -0.7, rate: 0.98, lowGain: 1.8, midGain: 2.0, highGain: 0.8, breath: 0.06, warmth: 2.2 }],
      ['aaya_motherly', 'Aaya · Motherly', 'ఆయా · ఆప్యాయత', 'coastal_andhra', 'Gentle comforting helper to kids', { pitch: -0.4, rate: 0.94, lowGain: 1.4, midGain: 1.6, highGain: 1.0, breath: 0.08, warmth: 2.6 }],
      ['aaya_brisk', 'Aaya · Active', 'ఆయా · చురుకు', 'guntur_crisp', 'Energetic multitasking caretaker', { pitch: -0.5, rate: 1.06, lowGain: 1.4, midGain: 2.8, highGain: 1.4, breath: 0.04, warmth: 1.6 }],
      ['aaya_chatty', 'Aaya · Friendly', 'ఆయా · సరదా', 'godavari', 'Warm gossipy corridor helper', { pitch: -0.2, rate: 1.04, lowGain: 1.0, midGain: 2.5, highGain: 1.6, breath: 0.05, warmth: 1.8 }],
      ['aaya_firm', 'Aaya · Scolding', 'ఆయా · హెచ్చరిక', 'guntur_crisp', 'Caring-stern voice keeping kids safe', { pitch: -1.2, rate: 1.01, lowGain: 2.2, midGain: 3.0, highGain: 1.2, rasp: 0.1, breath: 0.04, warmth: 1.6 }]
    ],

    // --- SUPPORTING & EXTRA DIVERSE VOICES ---
    child_boy: [
      ['chintu', 'Chintu', 'చింటు', 'coastal_andhra', 'Bright mischievous 8-year-old boy', { pitch: 6.8, rate: 1.12, lowGain: -6, midGain: 2, highGain: 4.5, breath: 0.04, warmth: -2 }],
      ['bittu', 'Bittu', 'బిట్టు', 'guntur_crisp', 'Playful energetic schoolboy', { pitch: 6.1, rate: 1.18, lowGain: -5, midGain: 3, highGain: 3.5, breath: 0.02, warmth: -1 }],
      ['nani', 'Nani', 'నాని', 'godavari', 'Innocent sweet-voiced kid', { pitch: 7.4, rate: 1.04, lowGain: -6.5, midGain: 1.5, highGain: 4, breath: 0.08, warmth: 0 }],
      ['kittu', 'Kittu', 'కిట్టు', 'krishna_neutral', 'Curious storyteller boy', { pitch: 5.5, rate: 1.08, lowGain: -4.5, midGain: 2.5, highGain: 2.8, breath: 0.04, warmth: -0.5 }],
      ['bunty', 'Bunty', 'బంటి', 'coastal_andhra', 'Lively sporty 10-year-old', { pitch: 5.0, rate: 1.15, lowGain: -4, midGain: 3.5, highGain: 3.2, breath: 0.05, warmth: -1 }]
    ],
    teen_boy: [
      ['teja', 'Teja', 'తేజ', 'guntur_crisp', 'Confident breezy teen', { pitch: 2.6, rate: 1.12, lowGain: -2.5, midGain: 2.5, highGain: 2.5, breath: 0.04, warmth: -0.5 }],
      ['sai', 'Sai', 'సాయి', 'coastal_andhra', 'Friendly neighborhood boy', { pitch: 2.0, rate: 1.06, lowGain: -2, midGain: 1.8, highGain: 1.8, breath: 0.03, warmth: 0.5 }],
      ['vamsi', 'Vamsi', 'వంశీ', 'godavari', 'Lighthearted teasing teen', { pitch: 3.1, rate: 1.1, lowGain: -3, midGain: 2.2, highGain: 3, breath: 0.05, warmth: 0 }],
      ['tarun', 'Tarun', 'తరుణ్', 'krishna_neutral', 'Thoughtful quiet teen', { pitch: 1.5, rate: 0.99, lowGain: -1, midGain: 1, highGain: 1.2, breath: 0.06, warmth: 1 }],
      ['abhi', 'Abhi', 'అభి', 'guntur_crisp', 'High-energy sports teen', { pitch: 2.2, rate: 1.16, lowGain: -1.8, midGain: 3.2, highGain: 2.8, breath: 0.04, warmth: -0.5 }]
    ],
    student_male: [
      ['karthik', 'Karthik', 'కార్తీక్', 'krishna_neutral', 'Smart campus leader', { pitch: 0.9, rate: 1.08, lowGain: -0.5, midGain: 2, highGain: 1.8, breath: 0.02, warmth: 0.5 }],
      ['pavan', 'Pavan', 'పవన్', 'guntur_crisp', 'Energetic college buddy', { pitch: 1.4, rate: 1.14, lowGain: -1, midGain: 2.8, highGain: 2.2, breath: 0.03, warmth: 0 }],
      ['sandeep', 'Sandeep', 'సందీప్', 'coastal_andhra', 'Earnest sincere student', { pitch: 0.3, rate: 1.02, lowGain: 0.5, midGain: 1.2, highGain: 1.2, breath: 0.04, warmth: 1.2 }],
      ['manoj', 'Manoj', 'మనోజ్', 'godavari', 'Humorous easygoing guy', { pitch: 1.1, rate: 1.06, lowGain: 0, midGain: 2, highGain: 1.5, breath: 0.05, warmth: 0.8 }],
      ['rohith', 'Rohith', 'రోహిత్', 'krishna_neutral', 'Deep-voiced engineering senior', { pitch: -0.5, rate: 1.0, lowGain: 1.8, midGain: 1.5, highGain: 0.8, breath: 0.02, warmth: 1.5 }]
    ],
    village_extras: [
      ['postman', 'Postman Raju', 'పోస్ట్‌మ్యాన్ రాజు', 'coastal_andhra', 'Cheerful bicycle postman', { pitch: -0.6, rate: 1.04, lowGain: 1.4, midGain: 2.2, highGain: 1.0, breath: 0.04, warmth: 1.4 }],
      ['doctor_rao', 'Dr. Rao', 'డాక్టర్ రావు', 'krishna_neutral', 'Calm reassuring village doctor', { pitch: -1.8, rate: 0.94, lowGain: 3.0, midGain: 1.8, highGain: 0.6, breath: 0.01, warmth: 2.2 }],
      ['priest_sastry', 'Pujari Sastry', 'పూజారి శాస్త్రి', 'godavari', 'Melodic traditional temple priest', { pitch: -1.5, rate: 0.87, lowGain: 3.2, midGain: 1.4, highGain: 0.0, breath: 0.05, warmth: 3.0 }],
      ['auto_srinu', 'Auto Srinu', 'ఆటో శ్రీను', 'guntur_crisp', 'Energetic witty auto driver', { pitch: -0.9, rate: 1.11, lowGain: 2.0, midGain: 3.2, highGain: 1.4, rasp: 0.14, breath: 0.03, warmth: 1.2 }],
      ['kirana_apparao', 'Kirana Appa Rao', 'కిరాణా అప్పారావు', 'godavari', 'Friendly local shopkeeper', { pitch: -1.4, rate: 0.98, lowGain: 2.6, midGain: 2.4, highGain: 0.6, rasp: 0.12, breath: 0.04, warmth: 2.0 }]
    ],
    grandfather: [
      ['ramaiah', 'Ramaiah', 'రామయ్య', 'godavari', 'Loving story-telling Thatha', { pitch: -3.8, rate: 0.82, lowGain: 5.0, midGain: 1.0, highGain: -2.5, rasp: 0.28, tremolo: 0.08, breath: 0.14, warmth: 3.2 }],
      ['subbaiah', 'Subbaiah', 'సుబ్బయ్య', 'coastal_andhra', 'Wise gentle village elder', { pitch: -4.2, rate: 0.8, lowGain: 5.4, midGain: 0.8, highGain: -3.0, rasp: 0.34, tremolo: 0.11, breath: 0.18, warmth: 3.4 }],
      ['venkatarama', 'Venkatarama', 'వెంకట్రామయ్య', 'krishna_neutral', 'Dignified retired professor', { pitch: -3.5, rate: 0.85, lowGain: 4.6, midGain: 1.6, highGain: -1.8, rasp: 0.18, tremolo: 0.05, breath: 0.1, warmth: 3.0 }],
      ['kondaiah', 'Kondaiah', 'కొండయ్య', 'guntur_crisp', 'Spirited gruff grandfather', { pitch: -3.2, rate: 0.88, lowGain: 4.4, midGain: 2.4, highGain: -1.5, rasp: 0.38, tremolo: 0.07, breath: 0.12, warmth: 2.6 }],
      ['surya_rao', 'Surya Rao', 'సూర్యారావు', 'godavari', 'Soft frail 80+ elder', { pitch: -4.6, rate: 0.77, lowGain: 4.2, midGain: 0.2, highGain: -3.8, rasp: 0.32, tremolo: 0.16, breath: 0.22, warmth: 3.5 }]
    ],
    grandmother: [
      ['lakshmamma', 'Lakshmamma', 'లక్ష్మమ్మ', 'godavari', 'Affectionate blessing Bamma', { pitch: -2.8, rate: 0.83, lowGain: 3.6, midGain: 1.2, highGain: -2.2, rasp: 0.24, tremolo: 0.1, breath: 0.15, warmth: 3.2 }],
      ['seethamma', 'Seethamma', 'సీతమ్మ', 'coastal_andhra', 'Warm folk-tale Ammamma', { pitch: -2.5, rate: 0.81, lowGain: 3.2, midGain: 1.0, highGain: -2.6, rasp: 0.28, tremolo: 0.13, breath: 0.18, warmth: 3.4 }],
      ['mangamma', 'Mangamma', 'మంగమ్మ', 'guntur_crisp', 'Feisty sharp-witted grandma', { pitch: -2.2, rate: 0.89, lowGain: 3.0, midGain: 2.4, highGain: -1.2, rasp: 0.32, tremolo: 0.06, breath: 0.12, warmth: 2.6 }],
      ['gangamma', 'Gangamma', 'గంగమ్మ', 'godavari', 'Devotional calm elder', { pitch: -3.2, rate: 0.79, lowGain: 3.8, midGain: 0.6, highGain: -3.0, rasp: 0.26, tremolo: 0.14, breath: 0.2, warmth: 3.5 }],
      ['ratnamma', 'Ratnamma', 'రత్నమ్మ', 'krishna_neutral', 'Dignified family matriarch', { pitch: -2.6, rate: 0.85, lowGain: 3.5, midGain: 1.8, highGain: -1.6, rasp: 0.2, tremolo: 0.07, breath: 0.12, warmth: 3.0 }]
    ]
  };

  // Verified real human-grade neural voice casting per category (5 distinct voices each)
  // Gemini 2.5 Flash TTS (30 voices), Google Cloud Chirp 3 HD te-IN (30 voices), Sarvam Bulbul v3 (37 speakers)
  const NEURAL_CAST_MAP = {
    bujji: {
      gemini: ['Leda', 'Zephyr', 'Laomedeia', 'Autonoe', 'Pulcherrima'],
      sarvam: ['suhani', 'kavya', 'ritu', 'tanya', 'simran']
    },
    kodalu: {
      gemini: ['Aoede', 'Callirrhoe', 'Despina', 'Sulafat', 'Erinome'],
      sarvam: ['priya', 'shruti', 'shreya', 'ishita', 'neha']
    },
    koduku: {
      gemini: ['Achird', 'Puck', 'Algieba', 'Iapetus', 'Umbriel'],
      sarvam: ['shubh', 'rahul', 'aditya', 'rohan', 'dev']
    },
    amma: {
      gemini: ['Vindemiatrix', 'Gacrux', 'Sulafat', 'Kore', 'Achernar'],
      sarvam: ['roopa', 'kavitha', 'rupali', 'pooja', 'shreya']
    },
    nanna: {
      gemini: ['Charon', 'Schedar', 'Sadaltager', 'Alnilam', 'Rasalgethi'],
      sarvam: ['anand', 'ratan', 'ashutosh', 'amit', 'sumit']
    },
    tea_stall_babai: {
      gemini: ['Algenib', 'Zubenelgenubi', 'Enceladus', 'Rasalgethi', 'Sadachbia'],
      sarvam: ['mani', 'gokul', 'vijay', 'kabir', 'ratan']
    },
    sarpanch: {
      gemini: ['Orus', 'Alnilam', 'Charon', 'Sadaltager', 'Iapetus'],
      sarvam: ['varun', 'dev', 'advait', 'aditya', 'ashutosh']
    },
    divya_teacher: {
      gemini: ['Erinome', 'Kore', 'Aoede', 'Zephyr', 'Despina'],
      sarvam: ['shruti', 'neha', 'shreya', 'simran', 'priya']
    },
    chanti: {
      gemini: ['Puck', 'Fenrir', 'Sadachbia', 'Achird', 'Zubenelgenubi'],
      sarvam: ['sunny', 'rehan', 'soham', 'mohit', 'rohan']
    },
    pakkinti_aunty: {
      gemini: ['Pulcherrima', 'Laomedeia', 'Gacrux', 'Callirrhoe', 'Autonoe'],
      sarvam: ['pooja', 'kavya', 'ritu', 'rupali', 'roopa']
    },
    student_female_16: {
      gemini: ['Leda', 'Zephyr', 'Laomedeia', 'Achernar', 'Autonoe'],
      sarvam: ['suhani', 'tanya', 'ishita', 'kavya', 'simran']
    },
    school_watchman: {
      gemini: ['Algenib', 'Orus', 'Enceladus', 'Schedar', 'Alnilam'],
      sarvam: ['gokul', 'mani', 'ratan', 'varun', 'vijay']
    },
    school_aaya: {
      gemini: ['Sulafat', 'Vindemiatrix', 'Gacrux', 'Achernar', 'Despina'],
      sarvam: ['kavitha', 'roopa', 'rupali', 'ishita', 'priya']
    },
    child_boy: {
      gemini: ['Puck', 'Fenrir', 'Achird', 'Sadachbia', 'Zubenelgenubi'],
      sarvam: ['aayan', 'sunny', 'soham', 'rehan', 'mohit']
    },
    teen_boy: {
      gemini: ['Fenrir', 'Puck', 'Achird', 'Umbriel', 'Iapetus'],
      sarvam: ['rohan', 'soham', 'aayan', 'aditya', 'rahul']
    },
    student_male: {
      gemini: ['Iapetus', 'Algieba', 'Achird', 'Schedar', 'Puck'],
      sarvam: ['aditya', 'kabir', 'amit', 'shubh', 'advait']
    },
    village_extras: {
      gemini: ['Zubenelgenubi', 'Sadaltager', 'Rasalgethi', 'Umbriel', 'Schedar'],
      sarvam: ['manan', 'sumit', 'vijay', 'anand', 'mani']
    },
    grandfather: {
      gemini: ['Algenib', 'Enceladus', 'Sadaltager', 'Rasalgethi', 'Schedar'],
      sarvam: ['ratan', 'ashutosh', 'anand', 'gokul', 'mani']
    },
    grandmother: {
      gemini: ['Gacrux', 'Vindemiatrix', 'Achernar', 'Sulafat', 'Despina'],
      sarvam: ['roopa', 'kavitha', 'rupali', 'neha', 'priya']
    }
  };

  // Age-authentic studio vocal-tract calibration (applied cleanly via ffmpeg rubberband!)
  // Ensures 8–10 yr Bujji sounds genuinely like a child (NOT a teenager!), 50–60 yr mature, 70+ elder.
  // Gentle, natural, zero-artifact age calibration (NO metallic robotic shifting!)
  // True character ages come primarily from native actor selection (Sarvam v3 / Gemini 2.5 / Chirp 3 HD).
  const AGE_SCULPT_MAP = {
    bujji: { pitchRatio: 1.18, vocalTractScale: 1.18, highpassHz: 165, formant: 'child', tempo: 1.05, lowDb: -3.0, midDb: 1.0, highDb: 2.0, targetF0: '260–310 Hz (8–10 yr kid)' },
    child_boy: { pitchRatio: 1.19, vocalTractScale: 1.19, highpassHz: 155, formant: 'child', tempo: 1.05, lowDb: -3.0, midDb: 1.0, highDb: 1.8, targetF0: '245–290 Hz (8–10 yr boy)' },
    student_female_16: { pitchRatio: 1.07, vocalTractScale: 1.06, highpassHz: 120, formant: 'preserved', tempo: 1.02, lowDb: -1.0, midDb: 0.5, highDb: 1.0, targetF0: '225–255 Hz (16 yr teen)' },
    teen_boy: { pitchRatio: 1.08, vocalTractScale: 1.06, highpassHz: 0, formant: 'preserved', tempo: 1.02, lowDb: -0.8, midDb: 0.5, highDb: 0.8, targetF0: '140–175 Hz (teen boy)' },
    kodalu: { pitchRatio: 1.00, formant: 'preserved', tempo: 1.00, lowDb: 0.0, midDb: 0.0, highDb: 0.0, targetF0: 'Natural 25 yr woman' },
    divya_teacher: { pitchRatio: 1.01, formant: 'preserved', tempo: 0.99, lowDb: 0.0, midDb: 0.4, highDb: 0.4, targetF0: 'Natural 22–25 yr teacher' },
    koduku: { pitchRatio: 1.00, formant: 'preserved', tempo: 1.00, lowDb: 0.4, midDb: 0.0, highDb: 0.0, targetF0: 'Natural 30 yr man' },
    chanti: { pitchRatio: 1.02, formant: 'preserved', tempo: 1.04, lowDb: 0.0, midDb: 0.6, highDb: 0.6, targetF0: 'Natural young creator' },
    student_male: { pitchRatio: 1.01, formant: 'preserved', tempo: 1.01, lowDb: 0.0, midDb: 0.4, highDb: 0.3, targetF0: 'Natural college male' },
    village_extras: { pitchRatio: 0.98, formant: 'preserved', tempo: 0.98, lowDb: 0.6, midDb: 0.4, highDb: 0.0, targetF0: 'Natural adult villager' },
    school_aaya: { pitchRatio: 0.98, formant: 'preserved', tempo: 0.98, lowDb: 0.8, midDb: 0.4, highDb: 0.0, targetF0: 'Natural 40 yr woman' },
    pakkinti_aunty: { pitchRatio: 0.98, formant: 'preserved', tempo: 1.02, lowDb: 0.4, midDb: 0.8, highDb: 0.4, targetF0: 'Natural 45 yr woman' },
    sarpanch: { pitchRatio: 0.96, formant: 'preserved', tempo: 0.96, lowDb: 1.4, midDb: 0.8, highDb: 0.0, targetF0: 'Natural 45 yr leader' },
    amma: { pitchRatio: 0.95, formant: 'preserved', tempo: 0.96, lowDb: 1.4, midDb: 0.6, highDb: -0.4, targetF0: 'Natural 50 yr mother' },
    nanna: { pitchRatio: 0.95, formant: 'preserved', tempo: 0.95, lowDb: 1.8, midDb: 0.6, highDb: -0.4, targetF0: 'Natural 55 yr father' },
    school_watchman: { pitchRatio: 0.94, formant: 'preserved', tempo: 0.94, lowDb: 2.0, midDb: 1.0, highDb: -0.6, targetF0: 'Natural 50 yr guard' },
    tea_stall_babai: { pitchRatio: 0.93, formant: 'preserved', tempo: 0.95, lowDb: 2.2, midDb: 1.0, highDb: -0.8, targetF0: 'Natural 60 yr uncle' },
    grandfather: { pitchRatio: 0.90, formant: 'preserved', tempo: 0.88, lowDb: 2.6, midDb: 0.6, highDb: -1.6, targetF0: 'Natural 70+ elder' },
    grandmother: { pitchRatio: 0.92, formant: 'preserved', tempo: 0.89, lowDb: 2.2, midDb: 0.6, highDb: -1.4, targetF0: 'Natural 70+ elder' }
  };

  const MIK_VOICES = [];
  MIK_CATEGORIES.forEach((cat) => {
    const list = VOICE_SEEDS[cat.id] || [];
    const cast = NEURAL_CAST_MAP[cat.id] || {};
    const ageSculpt = AGE_SCULPT_MAP[cat.id] || { pitchRatio: 1.0, formant: 'preserved', tempo: 1.0, lowDb: 0, midDb: 0, highDb: 0, targetF0: 'natural adult' };
    list.forEach((entry, idx) => {
      const [slug, name, teluguName, dialect, persona, acoustic] = entry;
      const num = String(idx + 1).padStart(2, '0');
      const geminiVoice = (cast.gemini && cast.gemini[idx]) || (cat.gender === 'female' ? 'Aoede' : 'Charon');
      const sarvamVoice = (cast.sarvam && cast.sarvam[idx]) || (cat.gender === 'female' ? 'shruti' : 'shubh');
      const googleChirp = `te-IN-Chirp3-HD-${geminiVoice}`;
      const googleStd = cat.gender === 'female'
        ? (idx % 2 === 0 ? 'te-IN-Standard-A' : 'te-IN-Standard-C')
        : (idx % 2 === 0 ? 'te-IN-Standard-B' : 'te-IN-Standard-D');
      // Small per-variation pitch micro-offset so all 5 voices in a role sound distinct!
      const varOffsets = [0.0, 0.03, -0.03, 0.015, -0.02];
      const varRatio = Number((ageSculpt.pitchRatio * (1 + (varOffsets[idx] || 0))).toFixed(3));
      MIK_VOICES.push({
        id: `${cat.id}_${num}_${slug}`,
        name,
        teluguName,
        categoryId: cat.id,
        categoryLabel: cat.label,
        categoryTelugu: cat.teluguLabel,
        ageGroup: cat.ageGroup,
        ageRange: cat.ageRange,
        gender: cat.gender,
        groupTier: cat.groupTier || 'supporting',
        isMainCast: cat.groupTier === 'main',
        accent: cat.accent,
        dialect,
        persona,
        sampleDialogue: cat.sample,
        sampleTinglish: cat.sampleTinglish || cat.sample,
        ageSculpt: Object.assign({}, ageSculpt, { pitchRatio: varRatio }),
        acoustic: Object.assign(
          { pitch: 0, rate: 1.0, lowGain: 0, midGain: 0, highGain: 0, breath: 0.04, warmth: 1.0, rasp: 0, tremolo: 0, volume: 1.0 },
          acoustic
        ),
        providerHints: {
          gemini: geminiVoice,
          google: googleChirp,
          googleStandard: googleStd,
          sarvam: sarvamVoice,
          sarvamModel: 'bulbul:v3',
          edge: cat.gender === 'female' ? 'te-IN-ShrutiNeural' : 'te-IN-MohanNeural',
          azure: cat.gender === 'female' ? 'te-IN-ShrutiNeural' : 'te-IN-MohanNeural'
        }
      });
    });
  });

  function getVoiceById(id) {
    return MIK_VOICES.find((v) => v.id === id) || MIK_VOICES[0];
  }

  function getModulationById(id) {
    return MIK_MODULATIONS.find((m) => m.id === id) || MIK_MODULATIONS[0];
  }

  function getDialectById(id) {
    return MIK_DIALECTS.find((d) => d.id === id) || MIK_DIALECTS[0];
  }

  function getCategoryById(id) {
    return MIK_CATEGORIES.find((c) => c.id === id) || MIK_CATEGORIES[0];
  }

  function computeEffectiveDsp(voice, modulation, intensity = 0.85, overrides = {}) {
    const base = voice.acoustic || {};
    const mod = (modulation && modulation.dsp) || {};
    const k = Math.max(0, Math.min(1, Number(intensity)));

    const pitchSemitones = (base.pitch || 0) + (mod.pitch || 0) * k + (overrides.pitchOffset || 0);
    const rate = Math.max(0.62, Math.min(1.55, (base.rate || 1.0) * (1 + ((mod.rate || 1.0) - 1) * k) * (overrides.rateScale || 1.0)));
    const volume = Math.max(0.35, Math.min(1.55, (base.volume || 1.0) * (1 + ((mod.volume || 1.0) - 1) * k)));
    const lowGain = (base.lowGain || 0) + (mod.lowGain || 0) * k + (overrides.warmthOffset || 0);
    const midGain = (base.midGain || 0) + (mod.midGain || 0) * k;
    const highGain = (base.highGain || 0) + (mod.highGain || 0) * k + (overrides.brightnessOffset || 0);
    const tremoloFreq = (mod.tremoloFreq || 0) > 0 ? mod.tremoloFreq : ((base.tremolo || 0) > 0 ? 4.4 : 0);
    const tremoloDepth = Math.min(0.45, (base.tremolo || 0) + (mod.tremoloDepth || 0) * k);
    const breath = Math.min(0.75, (base.breath || 0) + (mod.breath || 0) * k + (overrides.breathOffset || 0));
    const drive = Math.min(0.65, (base.rasp || 0) * 0.55 + (mod.drive || 0) * k);
    const air = Math.min(0.4, (mod.air || 0.08) * k);
    const compress = Math.min(0.95, 0.2 + (mod.compress || 0.3) * k);
    const pauseFactor = overrides.pauseMs !== undefined
      ? Math.max(0, overrides.pauseMs) / 1000
      : (mod.pauseFactor !== undefined ? mod.pauseFactor : 0.12);

    return {
      pitchSemitones: Number(pitchSemitones.toFixed(2)),
      pitchRatio: Number(Math.pow(2, pitchSemitones / 12).toFixed(4)),
      rate: Number(rate.toFixed(3)),
      volume: Number(volume.toFixed(3)),
      lowGain: Number(lowGain.toFixed(2)),
      midGain: Number(midGain.toFixed(2)),
      highGain: Number(highGain.toFixed(2)),
      tremoloFreq: Number(tremoloFreq.toFixed(2)),
      tremoloDepth: Number(tremoloDepth.toFixed(3)),
      breath: Number(breath.toFixed(3)),
      drive: Number(drive.toFixed(3)),
      air: Number(air.toFixed(3)),
      compress: Number(compress.toFixed(3)),
      pauseFactor: Number(pauseFactor.toFixed(3)),
      pauseMs: Math.round(pauseFactor * 1000)
    };
  }

  function exportManifest() {
    const mainCategories = MIK_CATEGORIES.filter((c) => c.groupTier === 'main').length;
    return {
      app: 'MIK voice studio',
      version: '2.2.0',
      language: 'te-IN',
      style: 'Andhra Telugu Village Studio',
      counts: {
        categories: MIK_CATEGORIES.length,
        mainVillageCategories: mainCategories,
        supportingCategories: MIK_CATEGORIES.length - mainCategories,
        voices: MIK_VOICES.length,
        modulationsPerVoice: MIK_MODULATIONS.length,
        totalPresets: MIK_VOICES.length * MIK_MODULATIONS.length
      },
      dialects: MIK_DIALECTS,
      modulations: MIK_MODULATIONS,
      categories: MIK_CATEGORIES,
      voices: MIK_VOICES
    };
  }

  const API = {
    MIK_DIALECTS,
    MIK_MODULATIONS,
    MIK_CATEGORIES,
    MIK_VOICES,
    getVoiceById,
    getModulationById,
    getDialectById,
    getCategoryById,
    computeEffectiveDsp,
    exportManifest
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
  global.MIK_VOICE_DATA = API;
})(typeof window !== 'undefined' ? window : globalThis);
