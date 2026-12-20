/**
 * MIK Voice Studio — Canonical Voice Registry & 10-Modulation Matrix
 * 16 character categories × 5 distinct voices each = 80 Andhra-style Telugu voices.
 * Every voice supports all 10 expressive modulations (800 voice × modulation presets).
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
      description: 'Warm, affectionate phrasing with soft rounded endings.',
      promptCue: 'warm affectionate East/West Godavari Telugu accent with soft rhythmic phrasing and polite tone'
    },
    {
      id: 'guntur_crisp',
      label: 'Guntur Crisp',
      teluguLabel: 'గుంటూరు స్పష్టత',
      description: 'Clear, punchy, expressive dialogue delivery ideal for drama.',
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

  // 16 distinct character categories covering every requested age/gender & separate middle-aged groups
  const MIK_CATEGORIES = [
    {
      id: 'child_boy',
      label: 'Child Boy',
      teluguLabel: 'చిన్న అబ్బాయి',
      ageRange: '8–10 yrs',
      ageGroup: 'child',
      gender: 'male',
      accent: '#38BDF8',
      baseVoices: { edge: 'te-IN-MohanNeural', azure: 'te-IN-MohanNeural', sarvam: 'meera', google: 'te-IN-Standard-B' },
      sample: 'అమ్మా నేను హోమ్‌వర్క్ అంతా అయిపోయాను ఇప్పుడే స్నేహితులతో క్రికెట్ ఆడుకోవడానికి వెళ్లనా!'
    },
    {
      id: 'child_girl',
      label: 'Child Girl',
      teluguLabel: 'చిన్న అమ్మాయి',
      ageRange: '8–10 yrs',
      ageGroup: 'child',
      gender: 'female',
      accent: '#F472B6',
      baseVoices: { edge: 'te-IN-ShrutiNeural', azure: 'te-IN-ShrutiNeural', sarvam: 'pavithra', google: 'te-IN-Standard-A' },
      sample: 'నాన్నా నాకు ఈరోజు స్కూల్లో బహుమతి వచ్చిందండీ తొందరగా ఇంటికి వచ్చి నా డ్రాయింగ్ చూడండి!'
    },
    {
      id: 'teen_boy',
      label: 'Young Boy (Teen)',
      teluguLabel: 'యువ కుర్రాడు',
      ageRange: '13–17 yrs',
      ageGroup: 'youth',
      gender: 'male',
      accent: '#2DD4BF',
      baseVoices: { edge: 'te-IN-MohanNeural', azure: 'te-IN-MohanNeural', sarvam: 'arvind', google: 'te-IN-Standard-B' },
      sample: 'అరేయ్ బస్సు మిస్ అవుతుందేమో త్వరగా రా మచ్చా ఈరోజు మ్యాచ్ ఫైనల్స్ చూడాలి.'
    },
    {
      id: 'teen_girl',
      label: 'Young Girl (Teen)',
      teluguLabel: 'యువతి / అమ్మాయి',
      ageRange: '13–17 yrs',
      ageGroup: 'youth',
      gender: 'female',
      accent: '#FB7185',
      baseVoices: { edge: 'te-IN-ShrutiNeural', azure: 'te-IN-ShrutiNeural', sarvam: 'maitreyi', google: 'te-IN-Standard-A' },
      sample: 'అక్కా ఈ కొత్త డ్రెస్ నాకు బాగుందా చెప్పు నిజంగానే ఫంక్షన్‌కి వేసుకెళ్లాలా?'
    },
    {
      id: 'student_male',
      label: 'Male Student',
      teluguLabel: 'విద్యార్థి',
      ageRange: '18–23 yrs',
      ageGroup: 'student',
      gender: 'male',
      accent: '#60A5FA',
      baseVoices: { edge: 'te-IN-MohanNeural', azure: 'te-IN-MohanNeural', sarvam: 'arvind', google: 'te-IN-Wavenet-B' },
      sample: 'సర్ ఈ ప్రాజెక్ట్ రిపోర్ట్ రాత్రంతా కూర్చుని పూర్తి చేశాను ఒక్కసారి చూసి మీ సలహా చెప్పగలరా?'
    },
    {
      id: 'student_female',
      label: 'Female Student',
      teluguLabel: 'విద్యార్థిని',
      ageRange: '18–23 yrs',
      ageGroup: 'student',
      gender: 'female',
      accent: '#C084FC',
      baseVoices: { edge: 'te-IN-ShrutiNeural', azure: 'te-IN-ShrutiNeural', sarvam: 'meera', google: 'te-IN-Wavenet-A' },
      sample: 'హాయ్ అందరికీ రేపటి సెమినార్ నోట్స్ అన్నీ రెడీగా ఉన్నాయి కాపీ కావాలంటే ఇప్పుడే తీసుకోండి.'
    },
    {
      id: 'married_man',
      label: 'Married Man',
      teluguLabel: 'గృహస్థుడు',
      ageRange: '28–42 yrs',
      ageGroup: 'adult',
      gender: 'male',
      accent: '#F5A623',
      baseVoices: { edge: 'te-IN-MohanNeural', azure: 'te-IN-MohanNeural', sarvam: 'amol', google: 'te-IN-Wavenet-B' },
      sample: 'ఏమండీ ఆఫీస్ నుంచి వస్తూనే కూరగాయలు తెస్తాను ఇంకేమైనా కావాల్సి ఉంటే ఇప్పుడే మెసేజ్ పెట్టండి.'
    },
    {
      id: 'married_woman',
      label: 'Married Woman',
      teluguLabel: 'గృహిణి',
      ageRange: '26–40 yrs',
      ageGroup: 'adult',
      gender: 'female',
      accent: '#FB923C',
      baseVoices: { edge: 'te-IN-ShrutiNeural', azure: 'te-IN-ShrutiNeural', sarvam: 'pavithra', google: 'te-IN-Wavenet-A' },
      sample: 'మీరు ఎప్పుడొస్తారో చెప్పకుండానే కూర్చోబెట్టారు భోజనం చల్లారిపోతుంది త్వరగా వచ్చేయండీ.'
    },
    {
      id: 'middle_man_family',
      label: 'Middle-Aged Man · Family',
      teluguLabel: 'మధ్యవయస్కుడు · కుటుంబం',
      ageRange: '43–58 yrs',
      ageGroup: 'middle',
      gender: 'male',
      accent: '#EAB308',
      baseVoices: { edge: 'te-IN-MohanNeural', azure: 'te-IN-MohanNeural', sarvam: 'amol', google: 'te-IN-Standard-B' },
      sample: 'చూడు నాన్నా డబ్బు సంపాదించడం ఒక్కటే కాదు అందరితో మంచిగా బతకడం కూడా అంతే ముఖ్యం.'
    },
    {
      id: 'middle_man_authority',
      label: 'Middle-Aged Man · Urban',
      teluguLabel: 'మధ్యవయస్కుడు · అధికారి',
      ageRange: '43–58 yrs',
      ageGroup: 'middle',
      gender: 'male',
      accent: '#10B981',
      baseVoices: { edge: 'te-IN-MohanNeural', azure: 'te-IN-MohanNeural', sarvam: 'arjun', google: 'te-IN-Wavenet-B' },
      sample: 'ఇక్కడ ఏ పనీ అజాగ్రత్తగా జరగడానికి వీల్లేదు సాయంత్రం లోపల ప్రతి వివరం నా టేబుల్ మీద ఉండాలి.'
    },
    {
      id: 'middle_man_rustic',
      label: 'Middle-Aged Man · Rural Andhra',
      teluguLabel: 'మధ్యవయస్కుడు · గ్రామీణం',
      ageRange: '43–58 yrs',
      ageGroup: 'middle',
      gender: 'male',
      accent: '#D97706',
      baseVoices: { edge: 'te-IN-MohanNeural', azure: 'te-IN-MohanNeural', sarvam: 'amol', google: 'te-IN-Standard-B' },
      sample: 'ఏంటయ్యా పొద్దున్నే పొలం దగ్గరికి రాకుండా ఇక్కడే నిల్చున్నావ్ వాన పడేటట్టు ఉంది పద!'
    },
    {
      id: 'middle_woman_warm',
      label: 'Middle-Aged Woman · Warm',
      teluguLabel: 'మధ్యవయస్కురాలు · ఆప్యాయత',
      ageRange: '42–56 yrs',
      ageGroup: 'middle',
      gender: 'female',
      accent: '#F59E0B',
      baseVoices: { edge: 'te-IN-ShrutiNeural', azure: 'te-IN-ShrutiNeural', sarvam: 'arfa', google: 'te-IN-Wavenet-A' },
      sample: 'రా అమ్మాయి లోపలికి రా వేడివేడిగా కాఫీ పెట్టాను కాసేపు కూర్చుని మనసులో మాట చెప్పు.'
    },
    {
      id: 'middle_woman_pro',
      label: 'Middle-Aged Woman · Sharp',
      teluguLabel: 'మధ్యవయస్కురాలు · వృత్తి నిపుణ',
      ageRange: '42–56 yrs',
      ageGroup: 'middle',
      gender: 'female',
      accent: '#14B8A6',
      baseVoices: { edge: 'te-IN-ShrutiNeural', azure: 'te-IN-ShrutiNeural', sarvam: 'maitreyi', google: 'te-IN-Standard-A' },
      sample: 'నిజం చెప్పాలంటే ఈ నిర్ణయం వల్ల అందరికీ మేలు జరుగుతుంది అనవసరమైన ఆలస్యం చేయకండి.'
    },
    {
      id: 'middle_woman_expressive',
      label: 'Middle-Aged Woman · Expressive',
      teluguLabel: 'మధ్యవయస్కురాలు · చురుకు',
      ageRange: '42–56 yrs',
      ageGroup: 'middle',
      gender: 'female',
      accent: '#EC4899',
      baseVoices: { edge: 'te-IN-ShrutiNeural', azure: 'te-IN-ShrutiNeural', sarvam: 'meera', google: 'te-IN-Wavenet-A' },
      sample: 'ఓహో అలాగా నాకు ముందే తెలుసు ఆ సంగతి పక్కింటి సుబ్బలక్ష్మి గారు నిన్నే చెప్పారు!'
    },
    {
      id: 'grandfather',
      label: 'Grandfather',
      teluguLabel: 'తాతయ్య',
      ageRange: '70+ yrs',
      ageGroup: 'elder',
      gender: 'male',
      accent: '#94A3B8',
      baseVoices: { edge: 'te-IN-MohanNeural', azure: 'te-IN-MohanNeural', sarvam: 'arjun', google: 'te-IN-Standard-B' },
      sample: 'అబ్బాయి మా కాలంలో ఇన్ని సదుపాయాలు లేకపోయినా అందరం ఒకే ఇంట్లో ప్రేమగా బతికేవాళ్లం రా.'
    },
    {
      id: 'grandmother',
      label: 'Grandmother',
      teluguLabel: 'నాన్నమ్మ / అమ్మమ్మ',
      ageRange: '70+ yrs',
      ageGroup: 'elder',
      gender: 'female',
      accent: '#E2E8F0',
      baseVoices: { edge: 'te-IN-ShrutiNeural', azure: 'te-IN-ShrutiNeural', sarvam: 'arfa', google: 'te-IN-Standard-A' },
      sample: 'ఓయమ్మా కడుపు నిండా తిన్నావా లేదా ఒంట్లో శక్తి ఉండాలంటే వేళకి ఇంత అన్నం తినాలి తల్లీ.'
    }
  ];

  // Raw voice roster — 5 distinct voices per category (16 × 5 = 80 voices)
  const VOICE_SEEDS = {
    child_boy: [
      ['chintu', 'Chintu', 'చింటు', 'coastal_andhra', 'Bright mischievous 8-year-old', { pitch: 6.8, rate: 1.12, lowGain: -6, midGain: 2, highGain: 4.5, breath: 0.04, warmth: -2 }],
      ['bittu', 'Bittu', 'బిట్టు', 'guntur_crisp', 'Playful energetic schoolboy', { pitch: 6.1, rate: 1.18, lowGain: -5, midGain: 3, highGain: 3.5, breath: 0.02, warmth: -1 }],
      ['nani', 'Nani', 'నాని', 'godavari', 'Innocent sweet-voiced kid', { pitch: 7.4, rate: 1.04, lowGain: -6.5, midGain: 1.5, highGain: 4, breath: 0.08, warmth: 0 }],
      ['kittu', 'Kittu', 'కిట్టు', 'krishna_neutral', 'Curious storyteller boy', { pitch: 5.5, rate: 1.08, lowGain: -4.5, midGain: 2.5, highGain: 2.8, breath: 0.04, warmth: -0.5 }],
      ['bunty', 'Bunty', 'బంటి', 'coastal_andhra', 'Lively sporty 10-year-old', { pitch: 5.0, rate: 1.15, lowGain: -4, midGain: 3.5, highGain: 3.2, breath: 0.05, warmth: -1 }]
    ],
    child_girl: [
      ['chinni', 'Chinni', 'చిన్ని', 'godavari', 'Cheerful bubbly 8-year-old', { pitch: 5.8, rate: 1.1, lowGain: -5.5, midGain: 2.5, highGain: 5, breath: 0.06, warmth: 0 }],
      ['buji', 'Bujji', 'బుజ్జి', 'coastal_andhra', 'Sweet affectionate younger girl', { pitch: 6.4, rate: 1.04, lowGain: -6, midGain: 1.5, highGain: 4.2, breath: 0.1, warmth: 0.5 }],
      ['pinky', 'Pinky', 'పింకీ', 'guntur_crisp', 'Chatty bright schoolgirl', { pitch: 5.2, rate: 1.17, lowGain: -5, midGain: 3.5, highGain: 4.8, breath: 0.03, warmth: -1 }],
      ['lalli', 'Lalli', 'లల్లి', 'krishna_neutral', 'Gentle polite 9-year-old', { pitch: 4.8, rate: 1.02, lowGain: -4.5, midGain: 2, highGain: 3.8, breath: 0.07, warmth: 0.5 }],
      ['ammu', 'Ammu', 'అమ్ము', 'godavari', 'Playful curious 10-year-old', { pitch: 4.4, rate: 1.13, lowGain: -4, midGain: 2.8, highGain: 4, breath: 0.05, warmth: 0 }]
    ],
    teen_boy: [
      ['teja', 'Teja', 'తేజ', 'guntur_crisp', 'Confident breezy teen', { pitch: 2.6, rate: 1.12, lowGain: -2.5, midGain: 2.5, highGain: 2.5, breath: 0.04, warmth: -0.5 }],
      ['sai', 'Sai', 'సాయి', 'coastal_andhra', 'Friendly neighborhood boy', { pitch: 2.0, rate: 1.06, lowGain: -2, midGain: 1.8, highGain: 1.8, breath: 0.03, warmth: 0.5 }],
      ['vamsi', 'Vamsi', 'వంశీ', 'godavari', 'Lighthearted teasing teen', { pitch: 3.1, rate: 1.1, lowGain: -3, midGain: 2.2, highGain: 3, breath: 0.05, warmth: 0 }],
      ['tarun', 'Tarun', 'తరుణ్', 'krishna_neutral', 'Thoughtful quiet teen', { pitch: 1.5, rate: 0.99, lowGain: -1, midGain: 1, highGain: 1.2, breath: 0.06, warmth: 1 }],
      ['abhi', 'Abhi', 'అభి', 'guntur_crisp', 'High-energy sports teen', { pitch: 2.2, rate: 1.16, lowGain: -1.8, midGain: 3.2, highGain: 2.8, breath: 0.04, warmth: -0.5 }]
    ],
    teen_girl: [
      ['kavya', 'Kavya', 'కావ్య', 'coastal_andhra', 'Expressive cheerful teen', { pitch: 2.6, rate: 1.08, lowGain: -2.5, midGain: 2.2, highGain: 3.2, breath: 0.06, warmth: 0.5 }],
      ['sravani', 'Sravani', 'శ్రావణి', 'godavari', 'Soft melodic young girl', { pitch: 3.0, rate: 1.02, lowGain: -3, midGain: 1.5, highGain: 3.8, breath: 0.1, warmth: 1 }],
      ['nikitha', 'Nikitha', 'నిఖిత', 'guntur_crisp', 'Witty confident teen', { pitch: 1.9, rate: 1.14, lowGain: -2, midGain: 3, highGain: 2.8, breath: 0.03, warmth: -0.5 }],
      ['harshitha', 'Harshitha', 'హర్షిత', 'krishna_neutral', 'Clear articulate teen', { pitch: 2.2, rate: 1.06, lowGain: -2.2, midGain: 2.4, highGain: 2.6, breath: 0.04, warmth: 0 }],
      ['meghana', 'Meghana', 'మేఘన', 'coastal_andhra', 'Warm sisterly teen', { pitch: 1.5, rate: 1.0, lowGain: -1.5, midGain: 1.8, highGain: 2.2, breath: 0.07, warmth: 1 }]
    ],
    student_male: [
      ['karthik', 'Karthik', 'కార్తీక్', 'krishna_neutral', 'Smart campus leader', { pitch: 0.9, rate: 1.08, lowGain: -0.5, midGain: 2, highGain: 1.8, breath: 0.02, warmth: 0.5 }],
      ['pavan', 'Pavan', 'పవన్', 'guntur_crisp', 'Energetic college buddy', { pitch: 1.4, rate: 1.14, lowGain: -1, midGain: 2.8, highGain: 2.2, breath: 0.03, warmth: 0 }],
      ['sandeep', 'Sandeep', 'సందీప్', 'coastal_andhra', 'Earnest sincere student', { pitch: 0.3, rate: 1.02, lowGain: 0.5, midGain: 1.2, highGain: 1.2, breath: 0.04, warmth: 1.2 }],
      ['manoj', 'Manoj', 'మనోజ్', 'godavari', 'Humorous easygoing guy', { pitch: 1.1, rate: 1.06, lowGain: 0, midGain: 2, highGain: 1.5, breath: 0.05, warmth: 0.8 }],
      ['rohith', 'Rohith', 'రోహిత్', 'krishna_neutral', 'Deep-voiced engineering senior', { pitch: -0.5, rate: 1.0, lowGain: 1.8, midGain: 1.5, highGain: 0.8, breath: 0.02, warmth: 1.5 }]
    ],
    student_female: [
      ['ananya', 'Ananya', 'అనన్య', 'krishna_neutral', 'Crisp modern campus voice', { pitch: 1.2, rate: 1.08, lowGain: -1, midGain: 2.2, highGain: 2.5, breath: 0.04, warmth: 0.5 }],
      ['divya', 'Divya', 'దివ్య', 'coastal_andhra', 'Warm approachable friend', { pitch: 0.8, rate: 1.03, lowGain: -0.5, midGain: 1.8, highGain: 2, breath: 0.06, warmth: 1 }],
      ['spandana', 'Spandana', 'స్పందన', 'godavari', 'Poetic expressive student', { pitch: 1.6, rate: 1.0, lowGain: -1.5, midGain: 1.5, highGain: 2.8, breath: 0.08, warmth: 0.8 }],
      ['pooja', 'Pooja', 'పూజ', 'guntur_crisp', 'Quick sharp debater', { pitch: 0.6, rate: 1.14, lowGain: -0.8, midGain: 3, highGain: 2.4, breath: 0.02, warmth: -0.2 }],
      ['keerthi', 'Keerthi', 'కీర్తి', 'coastal_andhra', 'Balanced calm scholar', { pitch: 0.2, rate: 1.01, lowGain: 0, midGain: 1.4, highGain: 1.6, breath: 0.05, warmth: 1 }]
    ],
    married_man: [
      ['ramesh', 'Ramesh', 'రమేష్', 'coastal_andhra', 'Caring everyday husband', { pitch: -0.4, rate: 1.0, lowGain: 1.2, midGain: 1.6, highGain: 0.8, breath: 0.02, warmth: 1.5 }],
      ['suresh', 'Suresh', 'సురేష్', 'krishna_neutral', 'Balanced working professional', { pitch: -0.9, rate: 1.03, lowGain: 1.8, midGain: 1.8, highGain: 1.0, breath: 0.01, warmth: 1.2 }],
      ['mahesh', 'Mahesh', 'మహేష్', 'guntur_crisp', 'Passionate decisive family man', { pitch: -1.3, rate: 1.06, lowGain: 2.2, midGain: 2.6, highGain: 1.2, breath: 0.02, warmth: 1.0 }],
      ['prasad', 'Prasad', 'ప్రసాద్', 'godavari', 'Warm affectionate storyteller', { pitch: -0.2, rate: 0.96, lowGain: 1.5, midGain: 1.2, highGain: 0.5, breath: 0.04, warmth: 2.0 }],
      ['srinivas', 'Srinivas', 'శ్రీనివాస్', 'coastal_andhra', 'Calm steady anchor', { pitch: -1.6, rate: 0.98, lowGain: 2.8, midGain: 1.5, highGain: 0.4, breath: 0.01, warmth: 2.2 }]
    ],
    married_woman: [
      ['padma', 'Padma', 'పద్మ', 'coastal_andhra', 'Warm loving homemaker', { pitch: 0.1, rate: 0.99, lowGain: 0.5, midGain: 1.6, highGain: 1.4, breath: 0.05, warmth: 1.6 }],
      ['swathi', 'Swathi', 'స్వాతి', 'krishna_neutral', 'Balanced working wife', { pitch: -0.2, rate: 1.04, lowGain: 0.8, midGain: 2, highGain: 1.8, breath: 0.03, warmth: 1.0 }],
      ['bhavani', 'Bhavani', 'భవాని', 'guntur_crisp', 'Lively spirited spouse', { pitch: 0.4, rate: 1.07, lowGain: 0, midGain: 2.6, highGain: 2, breath: 0.03, warmth: 0.6 }],
      ['madhavi', 'Madhavi', 'మాధవి', 'godavari', 'Gentle polite mother', { pitch: -0.5, rate: 0.95, lowGain: 1.2, midGain: 1.2, highGain: 1.2, breath: 0.08, warmth: 2.0 }],
      ['jyothi', 'Jyothi', 'జ్యోతి', 'coastal_andhra', 'Clear empathetic speaker', { pitch: -0.7, rate: 1.01, lowGain: 1.4, midGain: 1.8, highGain: 1.0, breath: 0.04, warmth: 1.4 }]
    ],
    middle_man_family: [
      ['venkat', 'Venkat', 'వెంకట్', 'coastal_andhra', 'Kind mentoring father', { pitch: -1.8, rate: 0.94, lowGain: 3.0, midGain: 1.5, highGain: 0.2, breath: 0.03, warmth: 2.5 }],
      ['murali', 'Murali', 'మురళి', 'godavari', 'Gentle soft-spoken uncle', { pitch: -1.4, rate: 0.92, lowGain: 2.6, midGain: 1.2, highGain: 0, breath: 0.05, warmth: 2.8 }],
      ['satyanarayana', 'Satyanarayana', 'సత్యనారాయణ', 'coastal_andhra', 'Wise respected elder brother', { pitch: -2.2, rate: 0.91, lowGain: 3.6, midGain: 1.6, highGain: -0.4, breath: 0.02, warmth: 3.0 }],
      ['raghav', 'Raghav', 'రాఘవ్', 'krishna_neutral', 'Steady caring parent', { pitch: -1.9, rate: 0.97, lowGain: 3.2, midGain: 2, highGain: 0.5, breath: 0.02, warmth: 2.2 }],
      ['narayana', 'Narayana', 'నారాయణ', 'godavari', 'Affectionate humorous dad', { pitch: -1.2, rate: 0.98, lowGain: 2.4, midGain: 1.8, highGain: 0.6, breath: 0.04, warmth: 2.4 }]
    ],
    middle_man_authority: [
      ['krishna_murthy', 'Krishna Murthy', 'కృష్ణమూర్తి', 'krishna_neutral', 'Commanding senior officer', { pitch: -2.8, rate: 0.93, lowGain: 4.5, midGain: 2.5, highGain: 0.5, breath: 0, warmth: 2.2 }],
      ['prakash', 'Prakash Rao', 'ప్రకాష్ రావు', 'guntur_crisp', 'Sharp corporate director', { pitch: -2.4, rate: 0.99, lowGain: 3.8, midGain: 3.2, highGain: 1.2, breath: 0, warmth: 1.6 }],
      ['jagadish', 'Jagadish', 'జగదీష్', 'coastal_andhra', 'Composed judge / principal', { pitch: -3.1, rate: 0.89, lowGain: 4.8, midGain: 2, highGain: -0.2, breath: 0.01, warmth: 2.6 }],
      ['subbarao', 'Subba Rao', 'సుబ్బారావు', 'guntur_crisp', 'Stern outspoken leader', { pitch: -2.2, rate: 1.02, lowGain: 3.5, midGain: 3.5, highGain: 1.4, breath: 0.02, warmth: 1.4 }],
      ['ramakrishna', 'Ramakrishna', 'రామకృష్ణ', 'krishna_neutral', 'Measured dignified mentor', { pitch: -2.6, rate: 0.91, lowGain: 4.2, midGain: 2.2, highGain: 0.2, breath: 0.01, warmth: 2.8 }]
    ],
    middle_man_rustic: [
      ['apparao', 'Appa Rao', 'అప్పారావు', 'godavari', 'Hearty rural farmer', { pitch: -1.7, rate: 0.96, lowGain: 3.4, midGain: 2.8, highGain: 0.4, rasp: 0.16, breath: 0.04, warmth: 2.2 }],
      ['seetaram', 'Seetaram', 'సీతారాం', 'guntur_crisp', 'Bold village headman', { pitch: -2.5, rate: 0.94, lowGain: 4.2, midGain: 3.4, highGain: 0.8, rasp: 0.22, breath: 0.03, warmth: 1.8 }],
      ['veerabhadra', 'Veerabhadra', 'వీరభద్ర', 'coastal_andhra', 'Gritty seasoned villager', { pitch: -2.9, rate: 0.9, lowGain: 4.6, midGain: 2.6, highGain: -0.4, rasp: 0.28, breath: 0.05, warmth: 2.0 }],
      ['chinna_rao', 'Chinna Rao', 'చిన్నారావు', 'godavari', 'Cheeky rustic neighbor', { pitch: -1.1, rate: 1.02, lowGain: 2.2, midGain: 2.4, highGain: 0.8, rasp: 0.12, breath: 0.05, warmth: 2.0 }],
      ['koteswara', 'Koteswara Rao', 'కోటేశ్వరరావు', 'guntur_crisp', 'Earthy candid craftsman', { pitch: -2.0, rate: 0.95, lowGain: 3.6, midGain: 3.0, highGain: 0.4, rasp: 0.18, breath: 0.04, warmth: 2.2 }]
    ],
    middle_woman_warm: [
      ['annapurna', 'Annapurna', 'అన్నపూర్ణ', 'godavari', 'Nurturing motherly warmth', { pitch: -1.2, rate: 0.93, lowGain: 2.4, midGain: 1.4, highGain: 0.4, breath: 0.06, warmth: 2.8 }],
      ['sujatha', 'Sujatha', 'సుజాత', 'coastal_andhra', 'Kind comforting aunt', { pitch: -0.9, rate: 0.95, lowGain: 1.8, midGain: 1.6, highGain: 0.8, breath: 0.05, warmth: 2.4 }],
      ['kalyani', 'Kalyani', 'కల్యాణి', 'krishna_neutral', 'Soft patient listener', { pitch: -1.5, rate: 0.91, lowGain: 2.6, midGain: 1.2, highGain: 0.2, breath: 0.07, warmth: 2.6 }],
      ['saraswathi', 'Saraswathi', 'సరస్వతి', 'godavari', 'Traditional graceful tone', { pitch: -1.0, rate: 0.92, lowGain: 2.0, midGain: 1.5, highGain: 0.6, breath: 0.05, warmth: 2.5 }],
      ['aruna', 'Aruna', 'అరుణ', 'coastal_andhra', 'Calm reassuring voice', { pitch: -1.7, rate: 0.94, lowGain: 2.8, midGain: 1.6, highGain: 0.0, breath: 0.04, warmth: 2.8 }]
    ],
    middle_woman_pro: [
      ['vasudha', 'Vasudha', 'వసుధ', 'krishna_neutral', 'Authoritative school principal', { pitch: -1.6, rate: 0.98, lowGain: 2.8, midGain: 2.6, highGain: 1.4, breath: 0.01, warmth: 1.5 }],
      ['revathi', 'Revathi', 'రేవతి', 'guntur_crisp', 'Sharp analytical executive', { pitch: -1.1, rate: 1.04, lowGain: 1.8, midGain: 3.2, highGain: 2.0, breath: 0.01, warmth: 1.0 }],
      ['nirmala', 'Nirmala', 'నిర్మల', 'krishna_neutral', 'Poised newsroom presenter', { pitch: -1.4, rate: 1.01, lowGain: 2.4, midGain: 2.4, highGain: 1.6, breath: 0.02, warmth: 1.8 }],
      ['shailaja', 'Shailaja', 'శైలజ', 'coastal_andhra', 'Direct no-nonsense doctor', { pitch: -1.9, rate: 0.99, lowGain: 3.0, midGain: 2.8, highGain: 1.2, breath: 0.01, warmth: 1.6 }],
      ['hemalatha', 'Hemalatha', 'హేమలత', 'guntur_crisp', 'Assertive lawyer / advisor', { pitch: -1.3, rate: 1.02, lowGain: 2.2, midGain: 3.0, highGain: 1.8, breath: 0.01, warmth: 1.2 }]
    ],
    middle_woman_expressive: [
      ['subbalakshmi', 'Subbalakshmi', 'సుబ్బలక్ష్మి', 'godavari', 'Dramatic lively storyteller', { pitch: -0.4, rate: 1.06, lowGain: 1.0, midGain: 2.8, highGain: 2.2, breath: 0.04, warmth: 1.4 }],
      ['parvathi', 'Parvathi', 'పార్వతి', 'guntur_crisp', 'Quick-tongued candid neighbor', { pitch: -0.6, rate: 1.1, lowGain: 1.2, midGain: 3.4, highGain: 2.4, breath: 0.03, warmth: 1.0 }],
      ['varalakshmi', 'Varalakshmi', 'వరలక్ష్మి', 'coastal_andhra', 'Animated festival host', { pitch: -0.1, rate: 1.04, lowGain: 0.8, midGain: 2.4, highGain: 2.0, breath: 0.05, warmth: 1.6 }],
      ['kanthamma', 'Kanthamma', 'కాంతమ్మ', 'guntur_crisp', 'Spunky outspoken elder aunt', { pitch: -1.1, rate: 1.03, lowGain: 2.0, midGain: 3.2, highGain: 1.5, rasp: 0.12, breath: 0.04, warmth: 1.5 }],
      ['pushpa', 'Pushpa', 'పుష్ప', 'godavari', 'Warm chatty shopkeeper', { pitch: -0.8, rate: 1.05, lowGain: 1.5, midGain: 2.5, highGain: 1.6, breath: 0.05, warmth: 1.8 }]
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

  const MIK_VOICES = [];
  MIK_CATEGORIES.forEach((cat) => {
    const list = VOICE_SEEDS[cat.id] || [];
    list.forEach((entry, idx) => {
      const [slug, name, teluguName, dialect, persona, acoustic] = entry;
      const num = String(idx + 1).padStart(2, '0');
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
        accent: cat.accent,
        dialect,
        persona,
        sampleDialogue: cat.sample,
        acoustic: Object.assign(
          { pitch: 0, rate: 1.0, lowGain: 0, midGain: 0, highGain: 0, breath: 0.04, warmth: 1.0, rasp: 0, tremolo: 0, volume: 1.0 },
          acoustic
        ),
        providerHints: Object.assign({}, cat.baseVoices)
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

  /**
   * Computes final blended DSP parameters from a voice baseline + chosen modulation + intensity (0..1) + manual overrides.
   */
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
    return {
      app: 'MIK voice studio',
      version: '1.0.0',
      language: 'te-IN',
      style: 'Andhra Telugu',
      counts: {
        categories: MIK_CATEGORIES.length,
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
