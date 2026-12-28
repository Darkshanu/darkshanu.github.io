// अपना सरकारी रिजल्ट हिंदी — आधिकारिक सरकारी परीक्षा व भर्ती पोर्टल डेटा
// नया अपडेट जोड़ने के लिए नीचे SR_ITEMS में बस एक नया ऑब्जेक्ट जोड़ दें।

window.SR_CATEGORIES = [
  { id: "result", label: "रिजल्ट (Result)", short: "रिजल्ट" },
  { id: "admit-card", label: "एडमिट कार्ड (Admit Card)", short: "एडमिट कार्ड" },
  { id: "latest-job", label: "लेटेस्ट जॉब्स (Latest Jobs)", short: "लेटेस्ट जॉब्स" },
  { id: "answer-key", label: "आंसर की (Answer Key)", short: "आंसर की" },
  { id: "syllabus", label: "सिलेबस (Syllabus)", short: "सिलेबस" },
  { id: "admission", label: "एडमिशन (Admission)", short: "एडमिशन" },
  { id: "yojana", label: "सरकारी योजना व कार्ड (Yojana & Card)", short: "सरकारी योजना" }
];

window.SR_ITEMS = [
  // === RESULT ===
  {
    id: "res-ssc",
    category: "result",
    org: "SSC",
    title: "SSC (CGL, CHSL, GD, MTS) आधिकारिक रिजल्ट पोर्टल",
    officialUrl: "https://ssc.gov.in/",
    highlight: true,
    summary: "कर्मचारी चयन आयोग (SSC) की सभी परीक्षाओं के टियर-1, टियर-2 और अंतिम परिणाम एवं मेरिट लिस्ट PDF।",
    steps: [
      "ssc.gov.in आधिकारिक वेबसाइट खोलें।",
      "मेनू से Result सेक्शन चुनें।",
      "अपनी परीक्षा (CGL/CHSL/GD/MTS) चुनकर मेरिट PDF डाउनलोड करें।",
      "PDF में Ctrl+F दबाकर अपना रोल नंबर खोजें।"
    ],
    docs: ["रोल नंबर", "रजिस्ट्रेशन नंबर", "जन्म तिथि"]
  },
  {
    id: "res-upsc",
    category: "result",
    org: "UPSC",
    title: "UPSC (IAS, NDA, CDS, CAPF) फाइनल एवं लिखित रिजल्ट",
    officialUrl: "https://upsc.gov.in/",
    highlight: false,
    summary: "संघ लोक सेवा आयोग द्वारा जारी सिविल सेवा, NDA, CDS, CAPF और अन्य परीक्षाओं के आधिकारिक परिणाम।",
    steps: [
      "upsc.gov.in खोलकर Examination → Active Results पर जाएं।",
      "संबंधित परीक्षा के Written/Final Result लिंक पर क्लिक करें।",
      "पीडीएफ में अपना रोल नंबर व नाम जांचें।"
    ],
    docs: ["UPSC रोल नंबर", "प्रवेश पत्र"]
  },
  {
    id: "res-rrb",
    category: "result",
    org: "Railway RRB",
    title: "Railway RRB (NTPC, Group D, ALP, JE) रिजल्ट व कटऑफ",
    officialUrl: "https://indianrailways.gov.in/",
    highlight: false,
    summary: "रेलवे भर्ती बोर्ड (RRB) के सभी ज़ोन के CBT परिणाम, नॉर्मलाइज्ड स्कोरकार्ड और कटऑफ अंक।",
    steps: [
      "अपने क्षेत्रीय RRB ज़ोन की आधिकारिक वेबसाइट चुनें।",
      "CEN नंबर के अनुसार Result / Scorecard लिंक खोलें।",
      "रजिस्ट्रेशन नंबर व जन्म तिथि से लॉगिन करके स्कोरकार्ड सेव करें।"
    ],
    docs: ["RRB रजिस्ट्रेशन नंबर", "जन्म तिथि"]
  },
  {
    id: "res-ibps",
    category: "result",
    org: "IBPS",
    title: "IBPS PO / Clerk / SO / RRB बैंकिंग रिजल्ट पोर्टल",
    officialUrl: "https://www.ibps.in/",
    highlight: false,
    summary: "बैंकिंग प्रारंभिक, मुख्य परीक्षा और प्रोविजनल अलॉटमेंट के आधिकारिक परिणाम।",
    steps: [
      "ibps.in खोलें और CRP PO/Clerk/RRB सेक्शन पर जाएं।",
      "Click here to view Result Status पर क्लिक करें।",
      "रजिस्ट्रेशन नंबर व पासवर्ड/DOB दर्ज करके स्थिति देखें।"
    ],
    docs: ["रजिस्ट्रेशन नंबर / रोल नंबर", "पासवर्ड या जन्म तिथि"]
  },
  {
    id: "res-uppolice",
    category: "result",
    org: "UP Police",
    title: "UP Police भर्ती बोर्ड रिजल्ट व चयन सूची",
    officialUrl: "https://uppbpb.gov.in/",
    highlight: false,
    summary: "उत्तर प्रदेश पुलिस भर्ती एवं प्रोन्नति बोर्ड (UPPRPB) के कांस्टेबल, SI एवं अन्य परीक्षा परिणाम।",
    steps: [
      "uppbpb.gov.in आधिकारिक वेबसाइट खोलें।",
      "लेटेस्ट नोटिस बोर्ड से परिणाम लिंक खोलें।",
      "पंजीकरण संख्या व जन्म तिथि दर्ज कर परिणाम डाउनलोड करें।"
    ],
    docs: ["पंजीकरण संख्या", "जन्म तिथि"]
  },
  {
    id: "res-nta",
    category: "result",
    org: "NTA",
    title: "NTA (NEET UG, JEE Main, CUET) स्कोरकार्ड व रिजल्ट",
    officialUrl: "https://nta.ac.in/",
    highlight: false,
    summary: "राष्ट्रीय परीक्षा एजेंसी द्वारा आयोजित सभी प्रवेश परीक्षाओं के आधिकारिक स्कोरकार्ड और परसेंटाइल।",
    steps: [
      "nta.ac.in या संबंधित परीक्षा पोर्टल खोलें।",
      "Application Number व जन्म तिथि से लॉगिन करें।",
      "Score Card डाउनलोड कर प्रिंट निकाल लें।"
    ],
    docs: ["Application Number", "जन्म तिथि / पासवर्ड"]
  },

  // === ADMIT CARD ===
  {
    id: "adm-ssc",
    category: "admit-card",
    org: "SSC",
    title: "SSC एग्जाम सिटी स्लिप और ई-एडमिट कार्ड डाउनलोड",
    officialUrl: "https://ssc.gov.in/",
    highlight: true,
    summary: "SSC की सभी परीक्षाओं के प्रवेश पत्र, परीक्षा तिथि, शिफ्ट और केंद्र की जानकारी।",
    steps: [
      "ssc.gov.in पर अपने OTR रजिस्ट्रेशन से लॉगिन करें।",
      "Admit Card टैब खोलें।",
      "अपनी परीक्षा चुनकर PDF प्रवेश पत्र डाउनलोड करें।"
    ],
    docs: ["OTR रजिस्ट्रेशन नंबर", "पासवर्ड", "मूल फोटो पहचान पत्र"]
  },
  {
    id: "adm-upsc",
    category: "admit-card",
    org: "UPSC",
    title: "UPSC ई-एडमिट कार्ड (IAS, NDA, CDS, CAPF)",
    officialUrl: "https://upsc.gov.in/",
    highlight: false,
    summary: "संघ लोक सेवा आयोग के आधिकारिक ई-प्रवेश पत्र एवं परीक्षा निर्देश।",
    steps: [
      "upsc.gov.in → e-Admit Cards लिंक खोलें।",
      "रजिस्ट्रेशन आईडी या रोल नंबर विकल्प चुनें।",
      "प्रवेश पत्र के सभी पृष्ठ A4 साइज में प्रिंट करें।"
    ],
    docs: ["रजिस्ट्रेशन आईडी / रोल नंबर", "मूल फोटो आईडी"]
  },
  {
    id: "adm-rrb",
    category: "admit-card",
    org: "Railway RRB",
    title: "Railway RRB ई-कॉल लेटर व एग्जाम सिटी इंटिमेशन",
    officialUrl: "https://www.rrbapply.gov.in/",
    highlight: false,
    summary: "रेलवे भर्ती परीक्षा के सिटी स्लिप, फ्री ट्रैवल पास और ई-कॉल लेटर डाउनलोड।",
    steps: [
      "rrbapply.gov.in या अपने ज़ोन की RRB वेबसाइट खोलें।",
      "पंजीकरण संख्या व जन्म तिथि से लॉगिन करें।",
      "परीक्षा केंद्र की जानकारी और कॉल लेटर डाउनलोड करें।"
    ],
    docs: ["पंजीकरण संख्या", "जन्म तिथि", "आधार / मूल पहचान पत्र"]
  },
  {
    id: "adm-sbi",
    category: "admit-card",
    org: "SBI",
    title: "SBI (PO / Clerk / SO) कॉल लेटर व साक्षात्कार पत्र",
    officialUrl: "https://sbi.co.in/web/careers",
    highlight: false,
    summary: "स्टेट बैंक ऑफ इंडिया भर्ती परीक्षाओं के प्रारंभिक, मुख्य और इंटरव्यू कॉल लेटर।",
    steps: [
      "sbi.co.in/web/careers खोलें।",
      "Current Openings में अपनी भर्ती चुनें।",
      "Download Call Letter पर क्लिक करके लॉगिन करें।"
    ],
    docs: ["रजिस्ट्रेशन नंबर", "पासवर्ड / जन्म तिथि"]
  },
  {
    id: "adm-nta",
    category: "admit-card",
    org: "NTA",
    title: "NTA एडमिट कार्ड (CUET UG, NEET UG, JEE Main)",
    officialUrl: "https://nta.ac.in/",
    highlight: false,
    summary: "केंद्रीय प्रवेश परीक्षाओं के सिटी स्लिप और हॉल टिकट।",
    steps: [
      "संबंधित NTA पोर्टल (cuet / neet / jeemain) खोलें।",
      "एप्लिकेशन नंबर व DOB दर्ज कर एडमिट कार्ड डाउनलोड करें।",
      "रिपोर्टिंग टाइम व ड्रेस कोड निर्देश ध्यान से पढ़ें।"
    ],
    docs: ["Application Number", "DOB", "वैध फोटो पहचान पत्र"]
  },

  // === LATEST JOB ===
  {
    id: "job-ssc",
    category: "latest-job",
    org: "SSC",
    title: "SSC ऑनलाइन भर्ती पोर्टल (CGL, CHSL, GD, MTS, JE)",
    officialUrl: "https://ssc.gov.in/",
    highlight: true,
    summary: "केंद्र सरकार के विभिन्न मंत्रालयों एवं विभागों में नई भर्तियों के नोटिफिकेशन और ऑनलाइन आवेदन।",
    steps: [
      "ssc.gov.in पर One Time Registration (OTR) पूरा करें।",
      "Apply सेक्शन में चालू नोटिफिकेशन चुनें।",
      "आवेदन भरने से पहले आधिकारिक PDF की पात्रता व अंतिम तिथि जांचें।"
    ],
    docs: ["10वीं/12वीं/स्नातक प्रमाण पत्र", "फोटो व हस्ताक्षर", "जाति/आय प्रमाण पत्र (यदि लागू हो)"]
  },
  {
    id: "job-rrb",
    category: "latest-job",
    org: "Railway RRB",
    title: "Railway RRB केंद्रीकृत भर्ती आवेदन पोर्टल",
    officialUrl: "https://www.rrbapply.gov.in/",
    highlight: true,
    summary: "भारतीय रेलवे में ALP, Technician, NTPC, JE और Group D भर्ती आवेदन।",
    steps: [
      "rrbapply.gov.in पर नया अकाउंट बनाएं।",
      "अपना पसंदीदा RRB ज़ोन और पद चुनें।",
      "आवेदन सबमिट कर कन्फर्मेशन पेज सुरक्षित रखें।"
    ],
    docs: ["शैक्षणिक योग्यता प्रमाण पत्र", "ITI / डिप्लोमा (पद अनुसार)", "पहचान पत्र"]
  },
  {
    id: "job-upsc",
    category: "latest-job",
    org: "UPSC",
    title: "UPSC ऑनलाइन आवेदन पोर्टल (IAS, IPS, NDA, CDS)",
    officialUrl: "https://upsconline.nic.in/",
    highlight: false,
    summary: "संघ लोक सेवा आयोग की सभी राजपत्रित और रक्षा सेवाओं की भर्तियां।",
    steps: [
      "upsconline.nic.in पर OTR रजिस्ट्रेशन करें।",
      "नवीनतम परीक्षा नोटिफिकेशन के अनुसार फॉर्म भरें।",
      "शुल्क भुगतान के बाद एप्लिकेशन प्रिंट सुरक्षित रखें।"
    ],
    docs: ["OTR आईडी", "स्नातक/12वीं विवरण", "फोटो आईडी एवं हस्ताक्षर"]
  },
  {
    id: "job-ibps",
    category: "latest-job",
    org: "IBPS",
    title: "IBPS राष्ट्रीयकृत एवं ग्रामीण बैंक भर्ती पोर्टल",
    officialUrl: "https://www.ibps.in/",
    highlight: false,
    summary: "PO, Clerk, Specialist Officer और Regional Rural Bank (RRB) की वार्षिक भर्तियां।",
    steps: [
      "ibps.in पर संबंधित CRP नोटिफिकेशन पढ़ें।",
      "New Registration से विवरण भरकर डॉक्यूमेंट अपलोड करें।",
      "हस्तलिखित घोषणा (Handwritten Declaration) मानक के अनुसार अपलोड करें।"
    ],
    docs: ["स्नातक डिग्री", "फोटो, सिग्नेचर, अंगूठे का निशान", "हस्तलिखित घोषणा"]
  },
  {
    id: "job-sbi",
    category: "latest-job",
    org: "SBI",
    title: "SBI करियर — प्रोबेशनरी ऑफिसर, क्लर्क व SO भर्ती",
    officialUrl: "https://sbi.co.in/web/careers",
    highlight: false,
    summary: "भारतीय स्टेट बैंक की सभी नियमित और विशेषज्ञ पद भर्तियों के आधिकारिक लिंक।",
    steps: [
      "sbi.co.in/web/careers पर Current Openings देखें।",
      "आधिकारिक विज्ञापन PDF डाउनलोड करके योग्यता जांचें।",
      "Apply Online पर क्लिक कर पंजीकरण करें।"
    ],
    docs: ["डिग्री प्रमाण पत्र", "फोटो व सिग्नेचर", "वैध ईमेल व मोबाइल नंबर"]
  },
  {
    id: "job-uppolice",
    category: "latest-job",
    org: "UP Police",
    title: "UP Police एवं राज्य पुलिस भर्ती पोर्टल (UPPRPB)",
    officialUrl: "https://uppbpb.gov.in/",
    highlight: false,
    summary: "पुलिस कांस्टेबल, सब-इंस्पेक्टर, रेडियो ऑपरेटर एवं लिपिक संवर्ग भर्तियां।",
    steps: [
      "uppbpb.gov.in खोलकर नवीनतम विज्ञप्ति पढ़ें।",
      "शारीरिक मानक (PST/PET) व आयु सीमा की पुष्टि करें।",
      "ऑनलाइन आवेदन समय सीमा से पहले पूरा करें।"
    ],
    docs: ["10वीं/12वीं/स्नातक प्रमाण पत्र", "निवास व जाति प्रमाण पत्र", "आधार कार्ड"]
  },

  // === ANSWER KEY ===
  {
    id: "ak-ssc",
    category: "answer-key",
    org: "SSC",
    title: "SSC प्रोविजनल एवं फाइनल आंसर की / रिस्पॉन्स शीट",
    officialUrl: "https://ssc.gov.in/",
    highlight: true,
    summary: "SSC परीक्षा की उत्तर कुंजी, रिस्पॉन्स शीट और ऑनलाइन आपत्ति (Objection) दर्ज करने का पोर्टल।",
    steps: [
      "ssc.gov.in पर लॉगिन करके Answer Key सेक्शन खोलें।",
      "अपनी रिस्पॉन्स शीट PDF सेव करें।",
      "यदि कोई उत्तर गलत लगे तो प्रमाण सहित आपत्ति दर्ज करें।"
    ],
    docs: ["रोल नंबर", "पासवर्ड", "सही उत्तर का मानक संदर्भ"]
  },
  {
    id: "ak-nta",
    category: "answer-key",
    org: "NTA",
    title: "NTA (NEET / JEE / CUET) आंसर की व चैलेंज विंडो",
    officialUrl: "https://nta.ac.in/",
    highlight: false,
    summary: "परीक्षा के बाद आधिकारिक प्रोविजनल उत्तर कुंजी और प्रश्न-पत्र चुनौती प्रक्रिया।",
    steps: [
      "संबंधित NTA पोर्टल खोलें।",
      "Application Number और जन्म तिथि से लॉगिन करें।",
      "Answer Key Challenge विकल्प चुनकर उत्तरों का मिलान करें।"
    ],
    docs: ["Application Number", "DOB", "संदर्भ प्रमाण PDF"]
  },
  {
    id: "ak-upsc",
    category: "answer-key",
    org: "UPSC",
    title: "UPSC आधिकारिक उत्तर कुंजी (Answer Keys) संग्रह",
    officialUrl: "https://upsc.gov.in/",
    highlight: false,
    summary: "संघ लोक सेवा आयोग की सिविल सेवा, NDA, CDS व अन्य परीक्षाओं की आधिकारिक उत्तर कुंजी।",
    steps: [
      "upsc.gov.in खोलें → Examination → Answer Keys पर जाएं।",
      "परीक्षा वर्ष के अनुसार पेपर-वाइज PDF डाउनलोड करें।"
    ],
    docs: ["कोई लॉगिन आवश्यक नहीं (सीधा PDF)"]
  },
  {
    id: "ak-uppolice",
    category: "answer-key",
    org: "UP Police",
    title: "UP Police लिखित परीक्षा आंसर की एवं आपत्ति पोर्टल",
    officialUrl: "https://uppbpb.gov.in/",
    highlight: false,
    summary: "UPPRPB लिखित परीक्षाओं की आधिकारिक उत्तर कुंजी और ऑनलाइन आपत्ति लिंक।",
    steps: [
      "uppbpb.gov.in के नोटिस सेक्शन में Answer Key चुनें।",
      "रजिस्ट्रेशन नंबर व जन्म तिथि से लॉगिन करें।"
    ],
    docs: ["पंजीकरण संख्या", "जन्म तिथि"]
  },

  // === SYLLABUS ===
  {
    id: "syl-ssc",
    category: "syllabus",
    org: "SSC",
    title: "SSC (CGL, CHSL, GD, MTS) नवीनतम सिलेबस व पैटर्न",
    officialUrl: "https://ssc.gov.in/",
    highlight: true,
    summary: "गणित, रीजनिंग, सामान्य जागरूकता और अंग्रेजी/हिंदी के आधिकारिक विषयवार सिलेबस।",
    steps: [
      "ssc.gov.in पर संबंधित परीक्षा का Notice PDF डाउनलोड करें।",
      "Notice के Scheme of Examination भाग में पूरा सिलेबस देखें।"
    ],
    docs: ["सामान्य विषय: GK, Maths, Reasoning, English/Hindi"]
  },
  {
    id: "syl-upsc",
    category: "syllabus",
    org: "UPSC",
    title: "UPSC सिविल सेवा (Prelims, Mains & Optional) सिलेबस",
    officialUrl: "https://upsc.gov.in/",
    highlight: false,
    summary: "प्रारंभिक (GS + CSAT), मुख्य परीक्षा (GS 1–4, निबंध) और वैकल्पिक विषयों का विस्तृत पैटर्न।",
    steps: [
      "upsc.gov.in → Examination → Revised Syllabus and Scheme खोलें।",
      "आधिकारिक PDF डाउनलोड कर तैयारी योजना बनाएं।"
    ],
    docs: ["आधिकारिक NCERT + मानक संदर्भ पुस्तकें"]
  },
  {
    id: "syl-rrb",
    category: "syllabus",
    org: "Railway RRB",
    title: "Railway RRB (NTPC, Group D, ALP) सिलेबस गाइड",
    officialUrl: "https://indianrailways.gov.in/",
    highlight: false,
    summary: "CBT-1, CBT-2 सामान्य विज्ञान, गणित, सामान्य बुद्धिमत्ता एवं करंट अफेयर्स विषय सूची।",
    steps: [
      "अपने CEN नोटिफिकेशन PDF के Syllabus भाग को खोलें।",
      "पिछले वर्षों के प्रश्नपत्रों के साथ अभ्यास करें।"
    ],
    docs: ["मुख्य विषय: Science, Maths, Reasoning, Current Affairs"]
  },
  {
    id: "syl-ibps",
    category: "syllabus",
    org: "IBPS / SBI",
    title: "बैंकिंग परीक्षा (PO / Clerk / RRB) हिंदी सिलेबस व पैटर्न",
    officialUrl: "https://www.ibps.in/",
    highlight: false,
    summary: "Prelims व Mains में Quantitative Aptitude, Reasoning, English/Hindi व Banking Awareness।",
    steps: [
      "ibps.in से संबंधित CRP सूचना पुस्तिका डाउनलोड करें।",
      "सेक्शनल टाइमिंग व निगेटिव मार्किंग नियम समझें।"
    ],
    docs: ["मुख्य विषय: Quant, Reasoning, English, Banking GA"]
  },

  // === ADMISSION ===
  {
    id: "add-cuet",
    category: "admission",
    org: "NTA CUET",
    title: "CUET UG — केंद्रीय विश्वविद्यालय ऑनलाइन एडमिशन पोर्टल",
    officialUrl: "https://cuet.nta.nic.in/",
    highlight: true,
    summary: "DU, BHU, JNU एवं अन्य केंद्रीय विश्वविद्यालयों में स्नातक प्रवेश हेतु आधिकारिक पोर्टल।",
    steps: [
      "cuet.nta.nic.in खोलकर Information Bulletin पढ़ें।",
      "अपनी पसंद के विषय व विश्वविद्यालय चुनकर आवेदन करें।"
    ],
    docs: ["कक्षा 10/12 अंकतालिका", "फोटो/हस्ताक्षर", "श्रेणी प्रमाण पत्र (यदि लागू)"]
  },
  {
    id: "add-neet",
    category: "admission",
    org: "NTA NEET",
    title: "NEET UG — मेडिकल (MBBS / BDS / AYUSH) प्रवेश परीक्षा",
    officialUrl: "https://neet.nta.nic.in/",
    highlight: true,
    summary: "राष्ट्रीय पात्रता सह प्रवेश परीक्षा के आवेदन, एडमिट कार्ड, उत्तर कुंजी और परिणाम।",
    steps: [
      "neet.nta.nic.in पर आधिकारिक बुलेटिन पढ़ें।",
      "आवेदन प्रक्रिया समय सीमा में पूरी कर पुष्टि पृष्ठ सेव करें।"
    ],
    docs: ["कक्षा 10/12 विवरण", "पासपोर्ट व पोस्टकार्ड फोटो", "वैध आईडी प्रूफ"]
  },
  {
    id: "add-jee",
    category: "admission",
    org: "NTA JEE",
    title: "JEE Main — NIT, IIIT एवं इंजीनियरिंग प्रवेश पोर्टल",
    officialUrl: "https://jeemain.nta.nic.in/",
    highlight: false,
    summary: "जेईई मेन सेशन-1 व सेशन-2 आवेदन, सिटी स्लिप, एडमिट कार्ड व परिणाम।",
    steps: [
      "jeemain.nta.nic.in पर पंजीकरण करें।",
      "शैक्षणिक विवरण भरकर आवेदन शुल्क जमा करें।"
    ],
    docs: ["कक्षा 10/12 प्रमाण पत्र", "फोटो/सिग्नेचर", "आधार विवरण"]
  },
  {
    id: "add-nsp",
    category: "admission",
    org: "NSP",
    title: "National Scholarship Portal — छात्रवृत्ति ऑनलाइन आवेदन",
    officialUrl: "https://scholarships.gov.in/",
    highlight: false,
    summary: "केंद्र व राज्य सरकार की प्री-मैट्रिक व पोस्ट-मैट्रिक छात्रवृत्ति योजनाओं के लिए आधिकारिक पोर्टल।",
    steps: [
      "scholarships.gov.in पर OTR रजिस्ट्रेशन करें।",
      "पात्र छात्रवृत्ति योजना चुनकर बैंक व कॉलेज विवरण दर्ज करें।"
    ],
    docs: ["आय/जाति प्रमाण पत्र", "बोनाफाइड कॉलेज सर्टिफिकेट", "बैंक पासबुक"]
  },

  // === SARKARI YOJANA & CARD ===
  {
    id: "yoj-cm-kamal",
    category: "yojana",
    org: "UP Govt",
    title: "CM KAMAL योजना (UP) — ऑनलाइन आवेदन, पात्रता व ₹20,000 अनुदान",
    officialUrl: "https://cmkamal.up.gov.in/",
    highlight: true,
    summary: "मुख्यमंत्री कर्मशील आत्मनिर्भर महिला लाभ योजना (उत्तर प्रदेश): पात्र महिलाओं (आयु 18–60 वर्ष, परिवार से एक महिला) को दो किस्तों में कुल ₹20,000 का सीधा अनुदान (DBT) और ₹5 लाख से ₹10 लाख तक का ब्याज-मुक्त व गारंटी-मुक्त व्यवसाय ऋण।",
    steps: [
      "आधिकारिक पोर्टल cmkamal.up.gov.in खोलें।",
      "पंजीकरण (Registration) पर क्लिक कर आधार e-KYC और मोबाइल OTP सत्यापन पूरा करें।",
      "व्यक्तिगत विवरण, UP वोटर आईडी व DBT-सक्रिय बैंक खाता जानकारी भरें।",
      "आवश्यक दस्तावेज़ अपलोड कर आवेदन सबमिट करें और आवेदन संख्या सुरक्षित रखें।",
      "पात्रता व अंतिम नियम हमेशा आधिकारिक पोर्टल पर जारी दिशा-निर्देशों से जांचें।"
    ],
    docs: [
      "आधार कार्ड (मोबाइल नंबर लिंक)",
      "UP वोटर आईडी कार्ड (EPIC)",
      "DBT-सक्रिय बैंक पासबुक / कैंसल्ड चेक",
      "निवास प्रमाण पत्र (Domicile)",
      "आय प्रमाण पत्र (गैर-आयकरदाता)",
      "राशन कार्ड एवं पासपोर्ट साइज फोटो",
      "जाति प्रमाण पत्र / SHG कार्ड (यदि लागू हो)"
    ]
  },
  {
    id: "yoj-ayushman",
    category: "yojana",
    org: "NHA PM-JAY",
    title: "आयुष्मान कार्ड (PM-JAY) — पात्रता चेक, e-KYC व मुफ्त कार्ड डाउनलोड",
    officialUrl: "https://beneficiary.nha.gov.in/",
    highlight: true,
    summary: "आयुष्मान भारत प्रधानमंत्री जन आरोग्य योजना (PM-JAY): राष्ट्रीय स्वास्थ्य प्राधिकरण (NHA) का आधिकारिक लाभार्थी पोर्टल। यहाँ अपना नाम/पात्रता जांचें, ऑनलाइन आधार e-KYC पूरी करें और डिजिटल आयुष्मान कार्ड PDF में मुफ्त डाउनलोड करें।",
    steps: [
      "आधिकारिक लाभार्थी पोर्टल beneficiary.nha.gov.in खोलें।",
      "Beneficiary विकल्प चुनें और मोबाइल नंबर + OTP से लॉगिन करें।",
      "अपना राज्य, जिला और आधार/परिवार आईडी/राशन कार्ड से सूची में नाम खोजें।",
      "यदि e-KYC पेंडिंग हो तो ऑनलाइन आधार e-KYC पूरी करें।",
      "स्वीकृत होने पर Download Card पर क्लिक करके PDF कार्ड सेव करें।"
    ],
    docs: [
      "आधार कार्ड (OTP के लिए लिंक मोबाइल नंबर)",
      "राशन कार्ड / परिवार आईडी / PM-JAY पत्र",
      "सक्रिय मोबाइल नंबर"
    ]
  },
  {
    id: "yoj-myscheme",
    category: "yojana",
    org: "Govt of India",
    title: "myScheme — केंद्र व राज्य सरकार की सभी योजनाएं एक जगह खोजें",
    officialUrl: "https://www.myscheme.gov.in/",
    highlight: false,
    summary: "भारत सरकार का आधिकारिक योजना खोज पोर्टल जहाँ उम्र, राज्य व आय के अनुसार पात्र सरकारी योजनाओं की जानकारी मिलती है।",
    steps: [
      "myscheme.gov.in खोलें और Find Schemes for You पर क्लिक करें।",
      "अपना राज्य, आयु और श्रेणी चुनकर पात्र योजनाओं की सूची देखें।"
    ],
    docs: ["लॉगिन के बिना भी योजनाएं खोज सकते हैं"]
  },
  {
    id: "yoj-pmkisan",
    category: "yojana",
    org: "PM-KISAN",
    title: "PM-KISAN सम्मान निधि — लाभार्थी स्थिति, e-KYC व नया पंजीकरण",
    officialUrl: "https://pmkisan.gov.in/",
    highlight: false,
    summary: "किसान सम्मान निधि की किस्त की स्थिति (Beneficiary Status), e-KYC और नया ऑनलाइन पंजीकरण।",
    steps: [
      "pmkisan.gov.in खोलकर Farmers Corner पर जाएं।",
      "Know Your Status या e-KYC चुनकर रजिस्ट्रेशन नंबर / आधार दर्ज करें।"
    ],
    docs: ["आधार कार्ड", "जमीन के कागज़ (खतौनी)", "बैंक खाता विवरण"]
  }
];
