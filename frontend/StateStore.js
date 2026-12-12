export class StateStore {
    constructor() {
      this.theme = 'pharma'; // 'light' | 'dark' | 'pharma'
      this.lang = localStorage.getItem('pharmaverify-lang') === 'bn' ? 'bn' : 'en'; // 'en' | 'bn'
      this.currentUser = null;
      this.authMode = 'login';
      this.selectedRole = 'consumer';
      this.currentTab = 'home';
  
      // Verification Pipeline State
      this.currentSample = null;
      this.isClarityPassed = false;
  
      // Filled from persistent database records on app startup.
      this.auditLogs = [];
      this.auditLogCount = 0;
      this.incidentReports = [];
      this.incidentReportCount = 0;
      this.counterfeitLotCount = 0;
      this.counterfeitReports = [];
      this.latestPrediction = null;

      // Illustrative catalog for browsing; entries are not verified records.
      this.galleryReferences = [
        {
          maker: 'Square Pharmaceuticals',
          products: [
            { name: 'Napa Extra', href: 'https://medex.com.bd/index.php/brands/10592/napa-extra-500-mg-tablet/en', image: 'https://medex.com.bd/storage/images/packaging/napa-extra-500-mg-tablet-46174620412-i1-S6ON0Cv84Db8DclIKRNt.webp', source: 'MedEx' },
            { name: 'Seclo 20mg', href: 'https://medex.com.bd/brands/1958/seclo-20-mg-ec-capsule', image: 'https://medex.com.bd/storage/images/packaging/seclo-20-mg-capsule-86285846171-i1-lUXWj4eP5tZMT3MfhLGJ.jpg', source: 'MedEx' },
            { name: 'Ace Plus 500mg', href: 'https://medex.com.bd/index.php/brands/10557/ace-plus-500-mg-tablet/en', image: 'https://medex.com.bd/storage/images/packaging/ace-plus-500-mg-tablet-94190812997-i1-262BmBeqPiu3RGuLpLNF.jpg', source: 'MedEx' }
          ]
        },
        {
          maker: 'Beximco Pharma',
          products: [
            { name: 'Napa 500mg', href: 'https://medex.com.bd/brands/10452/napa-500-mg-tablet/en', image: 'https://medex.com.bd/storage/images/packaging/napa-500-mg-tablet-95324450053-i1-jtmMTho0xPmKADM1kMTq.jpg', source: 'MedEx' },
            { name: 'Neoceptin R', href: 'https://beximcopharma.com/products/brand-details/neoceptin-r', image: 'https://beximco-pharma.com/cdn/bpl/product/img/neoceptin-R-1.jpg', source: 'Beximco Pharma' },
            { name: 'Azithrocin', href: 'https://medex.com.bd/index.php/brands/8607/azithrocin-500-mg-tablet', image: 'https://medex.com.bd/storage/images/packaging/azithrocin-500-mg-tablet-46523356028-i1-J8G6X4anvtDPazcltI55.jpg', source: 'MedEx' }
          ]
        },
        {
          maker: 'Incepta & Renata',
          products: [
            { name: 'Pantonix 20mg', href: 'https://medex.com.bd/brands/2199/pantonix-20-mg-ec-tablet', image: 'https://medex.com.bd/storage/images/packaging/pantonix-20-mg-tablet-34156233910-i1-yGufaHTMYvSr01Zdjhw1.webp', source: 'MedEx' },
            { name: 'Maxpro 20mg', href: 'https://medex.com.bd/brands/2076/maxpro-20-mg-ec-tablet/en', image: 'https://medex.com.bd/storage/images/packaging/maxpro-20-mg-tablet-11414064409-i1-pVhK0C8pZNFoIMztwlWS.jpg', source: 'MedEx' },
            { name: 'Fexo 120mg', href: 'https://medex.com.bd/index.php/brands/12095/fexo-120-mg-tablet', image: 'https://medex.com.bd/storage/images/packaging/fexo-120-mg-tablet-92743495869-i1-jotY79QLruvIFSVRvvSu.jpg', source: 'MedEx' }
          ]
        }
      ];
  
      // Test Presets
      this.presets = {
        authentic: {
          name: 'Napa Extra (Authentic)',
          brand: 'Napa Extra®',
          batch: 'NPE-9204A',
          mfd: '01/2026',
          exp: '12/2028',
          sharpness: 145,
          glare: 8,
          distance: 0.24,
          confidence: '98.4%',
          status: 'AUTHENTIC',
          imageUrl: 'https://placehold.co/400x260/064e3b/ffffff?text=Napa+Extra+Authentic+Foil'
        },
        counterfeit: {
          name: 'Seclo 20mg (Counterfeit)',
          brand: 'Seclo® 20mg',
          batch: 'SEC-3319-FAKE',
          mfd: '03/2026',
          exp: '03/2029',
          sharpness: 122,
          glare: 10,
          distance: 1.48,
          confidence: '94.2%',
          status: 'COUNTERFEIT',
          imageUrl: 'https://placehold.co/400x260/881337/ffffff?text=Counterfeit+Seclo+Disparity'
        },
        blurry: {
          name: 'Blurry Capture Test',
          brand: 'Unknown Blister',
          batch: 'UNREADABLE',
          mfd: '--',
          exp: '--',
          sharpness: 42,
          glare: 6,
          distance: 0,
          confidence: '0%',
          status: 'BLURRY',
          imageUrl: 'https://placehold.co/400x260/334155/ffffff?text=Blurry+Unfocused+Image'
        },
        glare: {
          name: 'Foil Glare Test',
          brand: 'Ace Plus',
          batch: 'OVEREXPOSED',
          mfd: '--',
          exp: '--',
          sharpness: 130,
          glare: 38,
          distance: 0,
          confidence: '0%',
          status: 'GLARE',
          imageUrl: 'https://placehold.co/400x260/475569/ffffff?text=Excessive+Metallic+Glare'
        }
      };
  
      // Medical Safety Tips
      this.adviceTips = [
        "Always verify that pharmaceutical blister foils do not exhibit blurred typography or compromised aluminum seals.",
        "Check that the manufacturing date precedes the expiry date and batch code matches DGDA records.",
        "Store medicine away from humid bathroom cabinets or direct sunlight to prevent chemical degradation.",
        "Never consume capsules if the blister pocket foil has pinholes or mismatched font kerning."
      ];
  
      // English & Bangla Translations
      this.i18n = {
        en: {
          appTagline: "MobileNetV2 medicine packaging image classifier",
          navHome: "Home & Overview",
          navVerify: "Verify Blister Pack",
          navHistory: "Audit Log & Heatmap",
          navManufacturer: "Golden Gallery",
          navRegulator: "DGDA Surveillance",
          heroBadge: "MobileNetV2 Binary Image Classifier",
          heroTitle1: "Stop Counterfeit Medicines",
          heroTitle2: "At The Retail Counter.",
          heroDesc: "Upload a clear medicine-packaging photo for the trained MobileNetV2 model to score as AUTHENTIC or COUNTERFEIT. The output is a model prediction from the image, not a batch-record lookup.",
          heroBtnVerify: "Scan Blister Packaging Now",
          heroBtnDemo: "Open Verification Lab",
          heroMetric1: "Model input size",
          heroMetric2: "Authentic / Counterfeit",
          heroMetric3: "Decision threshold",
          archTitle: "Model Inference Pipeline",
          p1Title: "Medicine Package Check",
          p1Desc: "Read printed text and reject images that do not look like medicine packaging.",
          p2Title: "Image Resize",
          p2Desc: "Resize to the model's 224×224 RGB input shape.",
          p3Title: "MobileNetV2",
          p3Desc: "The supplied trained model extracts image features.",
          p4Title: "Sigmoid Score",
          p4Desc: "One output score maps to Authentic probability.",
          p5Title: "Classification",
          p5Desc: "A 0.50 threshold selects Authentic or Counterfeit.",
          verifySectionHeader: "Packaging Verification Lab",
          verifySectionSub: "Upload a real medicine-packaging image. Preset pictures are placeholders and are not used for model predictions.",
          notMedicinePackage: "This doesn't look like medicine packaging. Please upload a clear photo of the medicine package with its printed name or dosage.",
          testPresets: "Placeholder UI samples (not model input):",
          imgAcquisition: "1. Capture or Upload Image",
          uploadPrompt: "Tap to Capture Photo or Upload Image",
          uploadFormatHint: "Supports Smartphone Camera & Gallery (JPG/PNG)",
          clarityTitle: "Image upload checks",
          sharpness: "Image format:",
          glare: "Image size (max 12 MB):",
          btnVerifyAction: "Verify Medicine Packaging",
          idleHeader: "MobileNetV2 Model Ready",
          idleDesc: "Upload a real medicine-packaging photo. The model returns Authentic and Counterfeit probabilities from the image.",
          procTitle: "Classifying Packaging Image...",
          adviceBadge: "Basic Medical & Storage Advice",
          confScore: "Confidence",
          ocrSection: "Classifier output",
          trendAlertTitle: "Regional Alerts & Trends:",
          saveLogBtn: "Save to Log History",
          reportDgdaBtn: "Report Suspicious Incident",
          historyTitle: "Verification Log History & Suspicious Incidents",
          historySub: "Saved image predictions, loaded from the database.",
          mapTitle: "Bangladesh Cluster Alerts",
          goldenTitle: "Manufacturer Golden Gallery Registry"
        },
        bn: {
          appTagline: "মোবাইলনেটভি২ ওষুধের প্যাকেজিং ছবি শ্রেণিবিন্যাস ব্যবস্থা",
          navHome: "হোম ও বিবরণ",
          navVerify: "ওষুধ যাচাই করুন",
          navHistory: "অডিট লগ ও ম্যাপ",
          navManufacturer: "গোল্ডেন গ্যালারি",
          navRegulator: "ডিজিডিএ নজরদারি",
          heroBadge: "মোবাইলনেটভি২ বাইনারি ইমেজ ক্লাসিফায়ার",
          heroTitle1: "নকল ওষুধ প্রতিরোধ করুন",
          heroTitle2: "দোকানের কাউন্টারেই তাৎক্ষণিক।",
          heroDesc: "ওষুধের প্যাকেজিংয়ের পরিষ্কার ছবি আপলোড করুন। প্রশিক্ষিত মোবাইলনেটভি২ মডেল ছবিটিকে আসল বা নকল হিসেবে শ্রেণিবিন্যাস করবে। এটি ব্যাচ নম্বরের সরকারি রেকর্ড যাচাই করে না।",
          heroBtnVerify: "এখনই ওষুধ স্ক্যান করুন",
          heroBtnDemo: "যাচাইকরণ ল্যাব খুলুন",
          heroMetric1: "মডেলের ইনপুট সাইজ",
          heroMetric2: "আসল / নকল",
          heroMetric3: "সিদ্ধান্তের থ্রেশহোল্ড",
          archTitle: "মডেল ইনফারেন্স ধাপ",
          p1Title: "ওষুধের প্যাকেট যাচাই",
          p1Desc: "প্যাকেটের লেখা পড়ে ওষুধের প্যাকেট নয়—এমন ছবি বাদ দেওয়া হয়।",
          p2Title: "ছবির আকার পরিবর্তন",
          p2Desc: "মডেলের ২২৪×২২৪ RGB ইনপুটে রিসাইজ করা হয়।",
          p3Title: "মোবাইলনেটভি২",
          p3Desc: "প্রশিক্ষিত মডেলটি ছবির বৈশিষ্ট্য বিশ্লেষণ করে।",
          p4Title: "সিগময়েড স্কোর",
          p4Desc: "একটি স্কোর থেকে আসল ওষুধের সম্ভাবনা পাওয়া যায়।",
          p5Title: "শ্রেণিবিন্যাস",
          p5Desc: "০.৫০ থ্রেশহোল্ডে আসল বা নকল শ্রেণি নির্ধারণ হয়।",
          verifySectionHeader: "প্যাকেজিং যাচাইকরণ ল্যাব",
          verifySectionSub: "ওষুধের প্যাকেজিংয়ের আসল ছবি আপলোড করুন। নমুনার ছবিগুলো শুধু ডেমো, মডেল ইনপুট নয়।",
          notMedicinePackage: "এটি ওষুধের প্যাকেট বলে মনে হচ্ছে না। ওষুধের নাম বা মাত্রা স্পষ্ট দেখা যায়—এমন প্যাকেটের ছবি আবার আপলোড করুন।",
          testPresets: "ডেমো নমুনা (মডেল ইনপুট নয়):",
          imgAcquisition: "১. ছবি তুলুন বা আপলোড করুন",
          uploadPrompt: "ছবি তুলতে বা আপলোড করতে এখানে ট্যাপ করুন",
          uploadFormatHint: "মোবাইল ক্যামেরা ও গ্যালারি সাপোর্টেড (JPG/PNG)",
          clarityTitle: "ছবি আপলোড পরীক্ষা",
          sharpness: "ছবির ফরম্যাট:",
          glare: "ছবির সাইজ (সর্বোচ্চ ১২ MB):",
          btnVerifyAction: "ওষুধের প্যাকেজিং যাচাই করুন",
          idleHeader: "মোবাইলনেটভি২ মডেল প্রস্তুত",
          idleDesc: "ওষুধের প্যাকেজিংয়ের আসল ছবি আপলোড করুন। মডেল ছবির ভিত্তিতে আসল ও নকলের সম্ভাবনা দেখাবে।",
          procTitle: "প্যাকেজিং ছবি শ্রেণিবিন্যাস হচ্ছে...",
          adviceBadge: "প্রাথমিক চিকিৎসা ও সংরক্ষণ পরামর্শ",
          confScore: "নির্ভুলতা",
          ocrSection: "মডেলের ফলাফল",
          trendAlertTitle: "আঞ্চলিক সতর্কবার্তা ও প্রবণতা:",
          saveLogBtn: "লগ ইতিহাসে সংরক্ষণ করুন",
          reportDgdaBtn: "সন্দেহজনক ঘটনা রিপোর্ট করুন",
          historyTitle: "যাচাইকরণের ইতিহাস ও সন্দেহজনক ঘটনা",
          historySub: "ডেটাবেসে সংরক্ষিত ওষুধের ছবির শ্রেণিবিন্যাসের ইতিহাস।",
          mapTitle: "বাংলাদেশ ক্লাস্টার সতর্কতা",
          goldenTitle: "অনুমোদিত ওষুধ প্রস্তুতকারক গোল্ডেন গ্যালারি"
        }
      };
    }
  }
