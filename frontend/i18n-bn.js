// Bangla translation for every English string the app shows.
// BanglaTranslator swaps visible text, placeholders, titles and aria-labels when Bangla is
// selected, keeps translating content rendered later (tables, toasts, admin panel), and
// restores the original English when the language is switched back.

const BN = {
  // Header, navigation, roles
  'MobileNetV2 medicine packaging image classifier': 'ওষুধের প্যাকেজিং ছবি যাচাই ব্যবস্থা',
  'Log out': 'লগ আউট',
  'Log In': 'লগ ইন',
  'Register': 'নিবন্ধন',
  'ADMIN': 'অ্যাডমিন',
  'CONSUMER': 'ভোক্তা',
  'PHARMACIST': 'ফার্মাসিস্ট',
  'DRUG OFFICER': 'ড্রাগ অফিসার',
  'MANUFACTURER': 'প্রস্তুতকারক',
  'Consumer': 'ভোক্তা',
  'Pharmacist': 'ফার্মাসিস্ট',
  'Drug Officer': 'ড্রাগ অফিসার',
  'Admin': 'অ্যাডমিন',
  'Manufacturer': 'প্রস্তুতকারক',
  'Consumers': 'ভোক্তা',
  'Pharmacists': 'ফার্মাসিস্ট',
  'Drug Officers': 'ড্রাগ অফিসার',
  'Admins': 'অ্যাডমিন',
  'Light Theme': 'লাইট থিম',
  'Dark Theme': 'ডার্ক থিম',
  'Pharma Clinical Theme': 'ফার্মা ক্লিনিক্যাল থিম',
  'Open menu': 'মেনু খুলুন',
  'Home & Overview': 'হোম ও বিবরণ',
  'Home': 'হোম',
  'Verify Pack': 'প্যাক যাচাই',
  'Verify Blister Pack': 'ওষুধ যাচাই করুন',
  'Audit Logs': 'অডিট লগ',
  'Audit Log & Heatmap': 'অডিট লগ ও ম্যাপ',
  'Golden Gallery': 'গোল্ডেন গ্যালারি',
  'DGDA Surveillance': 'ডিজিডিএ নজরদারি',
  'FastAPI Model API:': 'মডেল সার্ভিস:',
  'local inference': 'লোকাল ইনফারেন্স',
  'Notification': 'বিজ্ঞপ্তি',
  'Action performed.': 'কাজটি সম্পন্ন হয়েছে।',
  'Alert': 'সতর্কতা',
  'Notice': 'নোটিশ',
  'Success': 'সফল',

  // Role navigation labels
  'Consumer Home': 'ভোক্তা হোম',
  'Verify Medicine': 'ওষুধ যাচাই',
  'My Checks': 'আমার যাচাই',
  'Medicine Gallery': 'ওষুধের গ্যালারি',
  'Safety Information': 'নিরাপত্তা তথ্য',
  'Pharmacy Desk': 'ফার্মেসি ডেস্ক',
  'Check a Pack': 'প্যাক যাচাই',
  'Pharmacy Log': 'ফার্মেসি লগ',
  'Pack Gallery': 'প্যাক গ্যালারি',
  'Safety Alerts': 'নিরাপত্তা সতর্কতা',
  'Officer Overview': 'অফিসার ওভারভিউ',
  'Inspect a Pack': 'প্যাক পরিদর্শন',
  'National Scan Log': 'জাতীয় স্ক্যান লগ',
  'Reference Gallery': 'রেফারেন্স গ্যালারি',
  'Admin Overview': 'অ্যাডমিন ওভারভিউ',
  'Verify a Pack': 'প্যাক যাচাই',
  'All Scans': 'সব স্ক্যান',
  'Surveillance': 'নজরদারি',
  'User Management': 'ব্যবহারকারী ব্যবস্থাপনা',

  // Hero (all roles)
  'MobileNetV2 Binary Image Classifier': 'এআই ছবি যাচাই',
  'Check Your Medicine': 'আপনার ওষুধ যাচাই করুন',
  'Before You Take It.': 'সেবনের আগেই।',
  'Take a clear photo of the medicine packaging to get an AI image check. A prediction is a screening aid and does not replace advice from a healthcare professional.': 'এআই যাচাইয়ের জন্য ওষুধের প্যাকেটের একটি পরিষ্কার ছবি তুলুন। এই ফলাফল প্রাথমিক যাচাই মাত্র; এটি চিকিৎসকের বা ফার্মাসিস্টের পরামর্শের বিকল্প নয়।',
  'Check a Medicine Pack': 'ওষুধের প্যাক যাচাই করুন',
  'View My Checks': 'আমার যাচাই দেখুন',
  'Verify at the Counter': 'কাউন্টারেই যাচাই করুন',
  'Support Safer Dispensing.': 'নিরাপদ ওষুধ বিতরণ নিশ্চিত করুন।',
  'Capture a clear image of a medicine pack for an AI image screening. Review the result with your professional checks before dispensing.': 'এআই যাচাইয়ের জন্য ওষুধের প্যাকের পরিষ্কার ছবি তুলুন। ওষুধ দেওয়ার আগে ফলাফলটি আপনার পেশাগত যাচাইয়ের সাথে মিলিয়ে নিন।',
  'Start Package Check': 'প্যাকেট যাচাই শুরু করুন',
  'Open Pharmacy Log': 'ফার্মেসি লগ খুলুন',
  'Drug Officer Workspace': 'ড্রাগ অফিসার ওয়ার্কস্পেস',
  'Review Medicine Signals.': 'ওষুধের সতর্কসংকেত পর্যালোচনা করুন।',
  'Inspect packaging with the image classifier, review cross-account scan records, and use the surveillance workspace to follow up through official procedures.': 'ছবি যাচাই ব্যবস্থায় প্যাকেজিং পরিদর্শন করুন, সব অ্যাকাউন্টের স্ক্যান রেকর্ড দেখুন এবং সরকারি নিয়মে পরবর্তী পদক্ষেপের জন্য নজরদারি ওয়ার্কস্পেস ব্যবহার করুন।',
  'Inspect a Medicine Pack': 'ওষুধের প্যাক পরিদর্শন করুন',
  'Review National Scan Log': 'জাতীয় স্ক্যান লগ দেখুন',
  'System Administration': 'সিস্টেম প্রশাসন',
  'Manage Users & Oversight.': 'ব্যবহারকারী ও তত্ত্বাবধান ব্যবস্থাপনা।',
  'Manage Consumer, Pharmacist, Drug Officer and Admin accounts, review every saved scan and incident report, and keep the verification system running.': 'ভোক্তা, ফার্মাসিস্ট, ড্রাগ অফিসার ও অ্যাডমিন অ্যাকাউন্ট পরিচালনা করুন, সংরক্ষিত প্রতিটি স্ক্যান ও ঘটনার রিপোর্ট দেখুন এবং যাচাই ব্যবস্থা সচল রাখুন।',
  'Manage Users': 'ব্যবহারকারী পরিচালনা',
  'Review All Scans': 'সব স্ক্যান দেখুন',
  'Model input size': 'মডেলের ইনপুট সাইজ',
  '2 classes': '২টি শ্রেণি',
  'Authentic / Counterfeit': 'আসল / নকল',
  'Decision threshold': 'সিদ্ধান্তের সীমা',
  'Model:': 'মডেল:',
  'sigmoid output': 'সিগময়েড আউটপুট',
  'Scan Blister Packaging Now': 'এখনই ওষুধ স্ক্যান করুন',
  'Open Verification Lab': 'যাচাইকরণ ল্যাব খুলুন',
  'Stop Counterfeit Medicines': 'নকল ওষুধ প্রতিরোধ করুন',
  'At The Retail Counter.': 'দোকানের কাউন্টারেই।',

  // Work option cards
  'Your work options': 'আপনার কাজের বিকল্প',
  'Check a medicine': 'ওষুধ যাচাই করুন',
  'Upload a clear package photo and review its AI screening result.': 'প্যাকেটের পরিষ্কার ছবি আপলোড করে এআই যাচাইয়ের ফলাফল দেখুন।',
  'Your check history': 'আপনার যাচাইয়ের ইতিহাস',
  'See only the scans saved from your account.': 'শুধু আপনার অ্যাকাউন্ট থেকে সংরক্ষিত স্ক্যান দেখুন।',
  'If something looks wrong': 'কিছু সন্দেহজনক মনে হলে',
  'Do not use a suspicious product. Ask a pharmacist or contact the local medicines authority.': 'সন্দেহজনক ওষুধ ব্যবহার করবেন না। ফার্মাসিস্টের পরামর্শ নিন বা স্থানীয় ওষুধ প্রশাসনের সাথে যোগাযোগ করুন।',
  'Run a package check': 'প্যাকেট যাচাই করুন',
  'Screen a medicine package image before dispensing and review the model result.': 'ওষুধ দেওয়ার আগে প্যাকেটের ছবি যাচাই করে মডেলের ফলাফল দেখুন।',
  'Review pharmacy scans': 'ফার্মেসির স্ক্যান দেখুন',
  'Open the verification log saved by your pharmacist account.': 'আপনার ফার্মাসিস্ট অ্যাকাউন্টে সংরক্ষিত যাচাই লগ খুলুন।',
  'Escalate concerns': 'সমস্যা জানান',
  'Follow your pharmacy and DGDA procedures when packaging or product details look suspicious.': 'প্যাকেজিং বা পণ্যের তথ্য সন্দেহজনক হলে ফার্মেসি ও ডিজিডিএর নিয়ম অনুসরণ করুন।',
  'Inspect packaging': 'প্যাকেজিং পরিদর্শন',
  'Run an image screen as one input to a formal inspection.': 'আনুষ্ঠানিক পরিদর্শনের একটি অংশ হিসেবে ছবি যাচাই করুন।',
  'Review scan activity': 'স্ক্যান কার্যক্রম দেখুন',
  'Review records submitted by consumer and pharmacy accounts.': 'ভোক্তা ও ফার্মেসি অ্যাকাউন্টের জমা দেওয়া রেকর্ড দেখুন।',
  'Surveillance workspace': 'নজরদারি ওয়ার্কস্পেস',
  'Open the DGDA surveillance panel and use official follow-up channels.': 'ডিজিডিএ নজরদারি প্যানেল খুলুন এবং সরকারি মাধ্যমে পরবর্তী পদক্ষেপ নিন।',
  'Manage users': 'ব্যবহারকারী পরিচালনা',
  'Change account roles and activate or deactivate accounts.': 'অ্যাকাউন্টের ভূমিকা পরিবর্তন এবং অ্যাকাউন্ট চালু বা বন্ধ করুন।',
  'Review all scans': 'সব স্ক্যান দেখুন',
  'See scan records and incident reports from every account.': 'সব অ্যাকাউন্টের স্ক্যান রেকর্ড ও ঘটনার রিপোর্ট দেখুন।',
  'Surveillance overview': 'নজরদারি ওভারভিউ',
  'Open the surveillance workspace used by Drug Officers.': 'ড্রাগ অফিসারদের নজরদারি ওয়ার্কস্পেস খুলুন।',

  // Verification lab
  'Packaging Verification Lab': 'প্যাকেজিং যাচাইকরণ ল্যাব',
  'Upload a real medicine-packaging image. Preset pictures are placeholders and are not used for model predictions.': 'ওষুধের প্যাকেটের আসল ছবি আপলোড করুন। নমুনা ছবিগুলো শুধু প্রদর্শনের জন্য, মডেল যাচাইয়ে ব্যবহৃত হয় না।',
  'Placeholder UI samples (not model input):': 'ডেমো নমুনা (মডেল ইনপুট নয়):',
  '✓ Authentic Napa': '✓ আসল নাপা',
  '✕ Fake Seclo': '✕ নকল সেকলো',
  '⚠ Blurry Check': '⚠ ঝাপসা ছবি',
  '✦ Foil Glare': '✦ ফয়েলের প্রতিফলন',
  '1. Capture or Upload Image': '১. ছবি তুলুন বা আপলোড করুন',
  'Awaiting Image': 'ছবির অপেক্ষায়',
  'Tap to Capture Photo or Upload Image': 'ছবি তুলতে বা আপলোড করতে ট্যাপ করুন',
  'Supports Smartphone Camera & Gallery (JPG/PNG)': 'মোবাইল ক্যামেরা ও গ্যালারি সাপোর্টেড (JPG/PNG)',
  '224×224 model input': '২২৪×২২৪ মডেল ইনপুট',
  'Image upload checks': 'ছবি আপলোড পরীক্ষা',
  'Image format:': 'ছবির ফরম্যাট:',
  'Image size (max 12 MB):': 'ছবির সাইজ (সর্বোচ্চ ১২ MB):',
  'Upload needed': 'আপলোড প্রয়োজন',
  'Max 12 MB': 'সর্বোচ্চ ১২ MB',
  '✓ Image ready': '✓ ছবি প্রস্তুত',
  '✕ Upload required': '✕ আপলোড প্রয়োজন',
  'Image is larger than 12 MB. Choose a smaller image.': 'ছবিটি ১২ MB-এর বেশি। ছোট ছবি বেছে নিন।',
  'Upload a real image (JPG, PNG, or another supported image format) to run the model.': 'মডেল চালাতে একটি আসল ছবি (JPG, PNG বা অন্য সমর্থিত ফরম্যাট) আপলোড করুন।',
  'Verify Medicine Packaging': 'ওষুধের প্যাকেজিং যাচাই করুন',
  'MobileNetV2 Model Ready': 'যাচাই মডেল প্রস্তুত',
  'Upload a real medicine-packaging photo. The model returns Authentic and Counterfeit probabilities from the image.': 'ওষুধের প্যাকেটের আসল ছবি আপলোড করুন। মডেল ছবি দেখে আসল ও নকল হওয়ার সম্ভাবনা জানাবে।',
  'Classifying Packaging Image...': 'প্যাকেজিং ছবি যাচাই হচ্ছে...',
  'LIVE IMAGE SCAN': 'লাইভ ছবি স্ক্যান',
  'Analyzing medicine package': 'ওষুধের প্যাকেট বিশ্লেষণ হচ্ছে',
  'Reading visible package text, checking the image, and calculating the model result. This can take several seconds.': 'প্যাকেটের লেখা পড়া, ছবি পরীক্ষা এবং মডেলের ফলাফল হিসাব করা হচ্ছে। কয়েক সেকেন্ড লাগতে পারে।',
  'Read the package text and check that this is medicine packaging': 'প্যাকেটের লেখা পড়ে নিশ্চিত করা হচ্ছে এটি ওষুধের প্যাকেট',
  'Resize the accepted medicine package to 224×224 RGB': 'ছবিটি ২২৪×২২৪ RGB আকারে রূপান্তর',
  'Extract MobileNetV2 image features': 'ছবির বৈশিষ্ট্য বিশ্লেষণ',
  'Calculate the single sigmoid probability score': 'সম্ভাবনার স্কোর হিসাব',
  'Apply the 0.50 Authentic / Counterfeit threshold': '০.৫০ সীমায় আসল / নকল নির্ধারণ',
  'Basic Medical & Storage Advice': 'প্রাথমিক চিকিৎসা ও সংরক্ষণ পরামর্শ',
  'Always check embossed expiry dates and store blister strips in a cool, dry place away from direct sunlight.': 'সবসময় মেয়াদোত্তীর্ণের তারিখ দেখে নিন এবং ওষুধের পাতা সরাসরি রোদ থেকে দূরে ঠান্ডা ও শুকনো জায়গায় রাখুন।',
  'Authentic Medication': 'আসল ওষুধ',
  'AUTHENTIC MEDICATION': 'আসল ওষুধ',
  'Model prediction from the uploaded image.': 'আপলোড করা ছবি থেকে মডেলের পূর্বাভাস।',
  'Confidence': 'নির্ভরযোগ্যতা',
  'Authentic probability': 'আসল হওয়ার সম্ভাবনা',
  '(label 1)': '(লেবেল ১)',
  'Counterfeit probability': 'নকল হওয়ার সম্ভাবনা',
  'Processing Time': 'প্রক্রিয়াকরণের সময়',
  'Classifier output': 'মডেলের ফলাফল',
  'LABEL 1: AUTHENTIC': 'লেবেল ১: আসল',
  'Predicted class': 'পূর্বাভাসিত শ্রেণি',
  'Batch number (OCR)': 'ব্যাচ নম্বর (OCR)',
  'Label 1 score': 'লেবেল ১ স্কোর',
  'OCR reads visible batch text; it does not validate the code against manufacturer records.': 'OCR প্যাকেটে ছাপা ব্যাচ নম্বর পড়ে; এটি প্রস্তুতকারকের রেকর্ডের সাথে মিলিয়ে দেখে না।',
  'Not detected': 'পাওয়া যায়নি',
  'No batch/lot number was detected. Try a sharper, closer photo of the printed code.': 'কোনো ব্যাচ/লট নম্বর পাওয়া যায়নি। ছাপা কোডের আরও কাছ থেকে পরিষ্কার ছবি তুলুন।',
  'Scan is saved to Audit Log automatically': 'স্ক্যান স্বয়ংক্রিয়ভাবে অডিট লগে সংরক্ষিত হয়',
  'Scan saved to Audit Log automatically': 'স্ক্যান স্বয়ংক্রিয়ভাবে অডিট লগে সংরক্ষিত হয়েছে',
  'Scan could not be saved to Audit Log': 'স্ক্যানটি অডিট লগে সংরক্ষণ করা যায়নি',
  'Report Suspicious Incident': 'সন্দেহজনক ঘটনা রিপোর্ট করুন',
  'AUTHENTIC': 'আসল',
  'COUNTERFEIT': 'নকল',
  'Authentic': 'আসল',
  'Counterfeit': 'নকল',

  // History / scans
  'My Medicine Check History': 'আমার ওষুধ যাচাইয়ের ইতিহাস',
  'Only scans saved from your account are shown here.': 'এখানে শুধু আপনার অ্যাকাউন্ট থেকে সংরক্ষিত স্ক্যান দেখানো হয়।',
  'My Incident Reports': 'আমার ঘটনার রিপোর্ট',
  'Pharmacy Verification Log': 'ফার্মেসি যাচাই লগ',
  'This view contains scans saved from your pharmacist account.': 'এখানে আপনার ফার্মাসিস্ট অ্যাকাউন্ট থেকে সংরক্ষিত স্ক্যান রয়েছে।',
  'Pharmacy Incident Reports': 'ফার্মেসির ঘটনার রিপোর্ট',
  'National Verification Log': 'জাতীয় যাচাই লগ',
  'Cross-account scan records for Drug Officer review.': 'ড্রাগ অফিসারের পর্যালোচনার জন্য সব অ্যাকাউন্টের স্ক্যান রেকর্ড।',
  'Drug Officer Incident Review Queue': 'ড্রাগ অফিসারের ঘটনা পর্যালোচনা তালিকা',
  'All Verification Records': 'সব যাচাই রেকর্ড',
  'Cross-account scan records visible to administrators.': 'অ্যাডমিনদের জন্য সব অ্যাকাউন্টের স্ক্যান রেকর্ড।',
  'Incident Review Queue': 'ঘটনা পর্যালোচনা তালিকা',
  'Verification Log History & Suspicious Incidents': 'যাচাইকরণের ইতিহাস ও সন্দেহজনক ঘটনা',
  'Saved image predictions, loaded from the database.': 'ডেটাবেসে সংরক্ষিত ছবি যাচাইয়ের ফলাফল।',
  'Export CSV': 'CSV ডাউনলোড',
  'Reports are stored here for in-app review. This app does not send them outside the system.': 'রিপোর্টগুলো এখানে পর্যালোচনার জন্য সংরক্ষিত থাকে। এই অ্যাপ এগুলো সিস্টেমের বাইরে পাঠায় না।',
  'Submitted': 'জমার সময়',
  'Reporter': 'রিপোর্টকারী',
  'Location': 'স্থান',
  'Batch': 'ব্যাচ',
  'Scan': 'স্ক্যান',
  'Report notes': 'রিপোর্টের বিবরণ',
  'Status': 'অবস্থা',
  'Review': 'পর্যালোচনা',
  'Open': 'খোলা',
  'Reviewing': 'পর্যালোচনাধীন',
  'Resolved': 'সমাধান হয়েছে',
  'Dismissed': 'বাতিল',
  'open': 'খোলা',
  'reviewing': 'পর্যালোচনাধীন',
  'resolved': 'সমাধান হয়েছে',
  'dismissed': 'বাতিল',
  'counterfeit': 'নকল',
  'authentic': 'আসল',
  'Manual report': 'ম্যানুয়াল রিপোর্ট',
  'No incident reports yet.': 'এখনো কোনো ঘটনার রিপোর্ট নেই।',
  'No scan records yet.': 'এখনো কোনো স্ক্যান রেকর্ড নেই।',
  'All': 'সব',
  'Flagged': 'চিহ্নিত',
  'Time': 'সময়',
  'Image': 'ছবি',
  'Batch number': 'ব্যাচ নম্বর',
  'Prediction': 'পূর্বাভাস',
  'Source': 'উৎস',
  'Image model': 'ছবি মডেল',
  'Search image name, prediction, or date...': 'ছবির নাম, ফলাফল বা তারিখ খুঁজুন...',

  // Map, gallery, surveillance
  'Bangladesh Cluster Alerts': 'বাংলাদেশ ক্লাস্টার সতর্কতা',
  'Live': 'লাইভ',
  'DGDA SURVEILLANCE GRID': 'ডিজিডিএ নজরদারি গ্রিড',
  'BD-DIVISIONS': 'বিভাগসমূহ',
  'Dhaka': 'ঢাকা',
  'Chattogram': 'চট্টগ্রাম',
  'Rajshahi': 'রাজশাহী',
  'Tap a city pin to view regional counterfeit statistics.': 'আঞ্চলিক নকল ওষুধের পরিসংখ্যান দেখতে শহরের পিনে ট্যাপ করুন।',
  'Medicine Packaging Reference Gallery': 'ওষুধের প্যাকেজিং রেফারেন্স গ্যালারি',
  'Packaging Reference Gallery': 'প্যাকেজিং রেফারেন্স গ্যালারি',
  'Browse sample package examples. These entries are illustrative and are not verified manufacturer records.': 'নমুনা প্যাকেজের উদাহরণ দেখুন। এগুলো শুধু উদাহরণ, প্রস্তুতকারকের যাচাইকৃত রেকর্ড নয়।',
  'Browse sample package examples while checking medicines. The gallery is illustrative and does not validate batches or manufacturer records.': 'ওষুধ যাচাইয়ের সময় নমুনা প্যাকেজ দেখুন। এই গ্যালারি শুধু উদাহরণ; এটি ব্যাচ বা প্রস্তুতকারকের রেকর্ড যাচাই করে না।',
  'Browse sample package examples to support visual review. These entries are illustrative and are not verified manufacturer records.': 'দৃশ্যমান পর্যালোচনার জন্য নমুনা প্যাকেজ দেখুন। এগুলো শুধু উদাহরণ, প্রস্তুতকারকের যাচাইকৃত রেকর্ড নয়।',
  'Manufacturer Golden Gallery Registry': 'প্রস্তুতকারক গোল্ডেন গ্যালারি',
  'Search medicines or makers': 'ওষুধ বা প্রস্তুতকারক খুঁজুন',
  '12 Templates': '১২টি টেমপ্লেট',
  '8 Templates': '৮টি টেমপ্লেট',
  '14 Templates': '১৪টি টেমপ্লেট',
  'No matching sample products.': 'মিলে যাওয়া কোনো নমুনা পণ্য নেই।',
  'DGDA WORKSPACE · DEMO METRICS': 'ডিজিডিএ ওয়ার্কস্পেস · ডেমো পরিসংখ্যান',
  'Public Medicine Safety Information': 'জনসাধারণের জন্য ওষুধ নিরাপত্তা তথ্য',
  'Use the scan history for checks saved to your account. This sample panel does not publish live recalls or official alerts.': 'আপনার অ্যাকাউন্টে সংরক্ষিত যাচাই দেখতে স্ক্যান ইতিহাস ব্যবহার করুন। এই নমুনা প্যানেল সরাসরি রিকল বা সরকারি সতর্কতা প্রকাশ করে না।',
  'Pharmacy Safety Information': 'ফার্মেসি নিরাপত্তা তথ্য',
  'Use this workspace for sample safety information. Live recall notices and official batch alerts are not connected.': 'নমুনা নিরাপত্তা তথ্যের জন্য এই ওয়ার্কস্পেস ব্যবহার করুন। সরাসরি রিকল নোটিশ ও সরকারি ব্যাচ সতর্কতা যুক্ত নয়।',
  'View Pharmacy Log': 'ফার্মেসি লগ দেখুন',
  'National Post-Market Drug Surveillance': 'জাতীয় বাজার-পরবর্তী ওষুধ নজরদারি',
  'Sample dashboard figures only. Live inspections, recalls, and batch alerts are not connected.': 'শুধু নমুনা পরিসংখ্যান। সরাসরি পরিদর্শন, রিকল ও ব্যাচ সতর্কতা যুক্ত নয়।',
  'Medicine Safety Information': 'ওষুধ নিরাপত্তা তথ্য',
  'Sample dashboard figures only; live information is not connected.': 'শুধু নমুনা পরিসংখ্যান; সরাসরি তথ্য যুক্ত নয়।',
  'Review Scan Log': 'স্ক্যান লগ দেখুন',
  'Flagged Incidents': 'চিহ্নিত ঘটনা',
  'Field Inspections': 'মাঠ পরিদর্শন',
  'Seized Lots': 'জব্দকৃত লট',
  'Model ROC AUC': 'মডেল ROC AUC',

  // Admin panel
  'Admin sections': 'অ্যাডমিন বিভাগ',
  'Users': 'ব্যবহারকারী',
  'Incident Reports': 'ঘটনার রিপোর্ট',
  'Uploaded Images': 'আপলোড করা ছবি',
  'Change account roles and activate or deactivate accounts. Deactivated users cannot sign in.': 'অ্যাকাউন্টের ভূমিকা পরিবর্তন এবং অ্যাকাউন্ট চালু বা বন্ধ করুন। বন্ধ করা অ্যাকাউন্ট দিয়ে লগ ইন করা যায় না।',
  'Search name, email or mobile': 'নাম, ইমেইল বা মোবাইল খুঁজুন',
  'Refresh': 'রিফ্রেশ',
  'Name': 'নাম',
  'Email / Mobile': 'ইমেইল / মোবাইল',
  'Role': 'ভূমিকা',
  'Scans': 'স্ক্যান',
  'Joined': 'যোগদান',
  '(you)': '(আপনি)',
  'Active': 'সক্রিয়',
  'Deactivated': 'নিষ্ক্রিয়',
  'You cannot change your own account': 'আপনি নিজের অ্যাকাউন্ট পরিবর্তন করতে পারবেন না',
  'No users match your search.': 'আপনার অনুসন্ধানের সাথে কোনো ব্যবহারকারী মেলেনি।',
  'No users loaded.': 'কোনো ব্যবহারকারী লোড হয়নি।',
  'All Incident Reports': 'সব ঘটনার রিপোর্ট',
  'Suspicious-incident reports submitted by every user, with the scanned package photo when one was attached.': 'সব ব্যবহারকারীর জমা দেওয়া সন্দেহজনক ঘটনার রিপোর্ট, সংযুক্ত থাকলে প্যাকেটের ছবিসহ।',
  'Filter reports by status': 'অবস্থা অনুযায়ী রিপোর্ট বাছাই',
  'All statuses': 'সব অবস্থা',
  'View': 'দেখুন',
  'Download': 'ডাউনলোড',
  'No photo attached': 'কোনো ছবি সংযুক্ত নেই',
  'No reports with this status.': 'এই অবস্থার কোনো রিপোর্ট নেই।',
  'Package photos uploaded with saved scans. Scans from before image saving was added have no photo.': 'সংরক্ষিত স্ক্যানের সাথে আপলোড করা প্যাকেটের ছবি। ছবি সংরক্ষণ চালুর আগের স্ক্যানে ছবি নেই।',
  'Search user, file or result': 'ব্যবহারকারী, ফাইল বা ফলাফল খুঁজুন',
  'No images match your search.': 'আপনার অনুসন্ধানের সাথে কোনো ছবি মেলেনি।',
  'No uploaded images yet. New scans saved while signed in will appear here.': 'এখনো কোনো ছবি আপলোড হয়নি। লগ ইন অবস্থায় সংরক্ষিত নতুন স্ক্যান এখানে দেখা যাবে।',
  'Unknown user': 'অজানা ব্যবহারকারী',
  'Scan image': 'স্ক্যানের ছবি',
  'Close image viewer': 'ছবি বন্ধ করুন',
  'Uploaded medicine package': 'আপলোড করা ওষুধের প্যাকেট',

  // Auth modal
  'User role': 'ব্যবহারকারীর ভূমিকা',
  'Choose a role; the account will be active immediately.': 'একটি ভূমিকা বেছে নিন; অ্যাকাউন্ট সঙ্গে সঙ্গে চালু হবে।',
  'Choose the role assigned to your account.': 'আপনার অ্যাকাউন্টের ভূমিকা বেছে নিন।',
  'Admin accounts need the admin access code from the system owner.': 'অ্যাডমিন অ্যাকাউন্টের জন্য সিস্টেম মালিকের দেওয়া অ্যাক্সেস কোড লাগবে।',
  'New accounts are active immediately with the selected role.': 'নির্বাচিত ভূমিকায় নতুন অ্যাকাউন্ট সঙ্গে সঙ্গে চালু হবে।',
  'Full name': 'পূর্ণ নাম',
  'Your full name': 'আপনার পূর্ণ নাম',
  'Admin access code': 'অ্যাডমিন অ্যাক্সেস কোড',
  'Provided by the system owner': 'সিস্টেম মালিকের দেওয়া কোড',
  'Email or Mobile': 'ইমেইল বা মোবাইল',
  'name@domain.com or 01712345678': 'name@domain.com অথবা 01712345678',
  'Password': 'পাসওয়ার্ড',
  'At least 8 characters': 'কমপক্ষে ৮ অক্ষর',
  'Sign In': 'লগ ইন',
  'Register Account': 'অ্যাকাউন্ট তৈরি করুন',

  // Report modal
  'Sent to the Admin and Drug Officer review queue, with your scan photo': 'আপনার স্ক্যানের ছবিসহ অ্যাডমিন ও ড্রাগ অফিসারের কাছে পাঠানো হবে',
  'Pharmacy / Store Location': 'ফার্মেসি / দোকানের ঠিকানা',
  'Enter pharmacy, store, or area': 'ফার্মেসি, দোকান বা এলাকার নাম লিখুন',
  'What looked suspicious?': 'কী সন্দেহজনক মনে হয়েছে?',
  'Describe the packaging or product concern. The scan result and OCR batch code will be attached when available.': 'প্যাকেজিং বা ওষুধের সমস্যাটি লিখুন। স্ক্যানের ফলাফল ও ব্যাচ কোড থাকলে সংযুক্ত হবে।',
  'Cancel': 'বাতিল',
  'Submit Report': 'রিপোর্ট জমা দিন',
  'Saving…': 'সংরক্ষণ হচ্ছে…',
  'Enter the pharmacy, store, or area.': 'ফার্মেসি, দোকান বা এলাকার নাম লিখুন।',
  'Please describe the concern in at least 10 characters.': 'অনুগ্রহ করে কমপক্ষে ১০ অক্ষরে সমস্যাটি লিখুন।',
  'Could not save this report.': 'রিপোর্টটি সংরক্ষণ করা যায়নি।',

  // My Profile
  'My Profile': 'আমার প্রোফাইল',
  'Close profile': 'প্রোফাইল বন্ধ করুন',
  'Email': 'ইমেইল',
  'Mobile number': 'মোবাইল নম্বর',
  'Member since': 'সদস্য হয়েছেন',
  'Saved scans': 'সংরক্ষিত স্ক্যান',
  'Incident reports': 'ঘটনার রিপোর্ট',
  'Update Password': 'পাসওয়ার্ড পরিবর্তন',
  'Current password': 'বর্তমান পাসওয়ার্ড',
  'New password': 'নতুন পাসওয়ার্ড',
  'Confirm new password': 'নতুন পাসওয়ার্ড আবার লিখুন',
  'Password updated successfully.': 'পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে।',
  'The new passwords do not match.': 'নতুন পাসওয়ার্ড দুটি মেলেনি।',
  'Choose a new password that is different from your current one.': 'বর্তমান পাসওয়ার্ড থেকে ভিন্ন একটি নতুন পাসওয়ার্ড দিন।',
  'Use a new password with at least 8 characters.': 'কমপক্ষে ৮ অক্ষরের নতুন পাসওয়ার্ড দিন।',
  'Current password is incorrect.': 'বর্তমান পাসওয়ার্ড ভুল।',
  'Could not update the password.': 'পাসওয়ার্ড পরিবর্তন করা যায়নি।',
  'Could not load your profile.': 'আপনার প্রোফাইল লোড করা যায়নি।',
  'Sign in to view your profile.': 'প্রোফাইল দেখতে লগ ইন করুন।',
  'Sign in to change your password.': 'পাসওয়ার্ড পরিবর্তন করতে লগ ইন করুন।',

  // Profile picture and admin user registration
  'Change profile picture': 'প্রোফাইল ছবি পরিবর্তন',
  'Profile picture': 'প্রোফাইল ছবি',
  'Change': 'পরিবর্তন',
  'Remove photo': 'ছবি সরান',
  'Profile picture updated.': 'প্রোফাইল ছবি হালনাগাদ হয়েছে।',
  'Profile picture removed.': 'প্রোফাইল ছবি সরানো হয়েছে।',
  'Could not upload the profile picture.': 'প্রোফাইল ছবি আপলোড করা যায়নি।',
  'Could not remove the profile picture.': 'প্রোফাইল ছবি সরানো যায়নি।',
  'Choose a photo smaller than 15 MB.': '১৫ MB-এর ছোট একটি ছবি বেছে নিন।',
  'The image is larger than 2 MB.': 'ছবিটি ২ MB-এর বেশি।',
  'The file is not a valid image.': 'ফাইলটি সঠিক ছবি নয়।',
  'Unsupported image format.': 'এই ছবির ফরম্যাট সমর্থিত নয়।',
  'Sign in to manage your profile picture.': 'প্রোফাইল ছবি পরিবর্তন করতে লগ ইন করুন।',
  'View profile': 'প্রোফাইল দেখুন',
  'Add User': 'ব্যবহারকারী যোগ করুন',
  'Register New User': 'নতুন ব্যবহারকারী নিবন্ধন',
  'Create an account for any role. Share the password with the user so they can sign in and change it from My Profile.': 'যেকোনো ভূমিকার জন্য অ্যাকাউন্ট তৈরি করুন। ব্যবহারকারীকে পাসওয়ার্ডটি জানিয়ে দিন, যাতে তিনি লগ ইন করে আমার প্রোফাইল থেকে তা পরিবর্তন করতে পারেন।',
  'Create Account': 'অ্যাকাউন্ট তৈরি করুন',
  'Close': 'বন্ধ করুন',
  'New account created.': 'নতুন অ্যাকাউন্ট তৈরি হয়েছে।',
  'Could not create the account.': 'অ্যাকাউন্ট তৈরি করা যায়নি।',

  // Forgot password
  'Forgot password?': 'পাসওয়ার্ড ভুলে গেছেন?',
  'Reset Password': 'পাসওয়ার্ড রিসেট',
  'Step 1 of 2: get a code by email': 'ধাপ ১/২: ইমেইলে কোড নিন',
  'Step 2 of 2: enter the code and a new password': 'ধাপ ২/২: কোড ও নতুন পাসওয়ার্ড দিন',
  'Enter the email address you registered with. We will email you a 6-digit reset code.': 'নিবন্ধনের সময় দেওয়া ইমেইল লিখুন। আমরা আপনাকে ৬ সংখ্যার রিসেট কোড ইমেইল করব।',
  'Send Reset Code': 'রিসেট কোড পাঠান',
  '6-digit code': '৬ সংখ্যার কোড',
  'Use a different email': 'অন্য ইমেইল ব্যবহার করুন',
  'Send a new code': 'নতুন কোড পাঠান',
  'If an account with that email exists, a 6-digit code has been sent. It expires in 15 minutes.': 'এই ইমেইলে কোনো অ্যাকাউন্ট থাকলে একটি ৬ সংখ্যার কোড পাঠানো হয়েছে। কোডটির মেয়াদ ১৫ মিনিট।',
  'Your password has been reset. Sign in with your new password.': 'আপনার পাসওয়ার্ড রিসেট হয়েছে। নতুন পাসওয়ার্ড দিয়ে লগ ইন করুন।',
  'Enter the email address you registered with.': 'নিবন্ধনের সময় দেওয়া ইমেইল লিখুন।',
  'Enter the 6-digit code from the email.': 'ইমেইলে পাওয়া ৬ সংখ্যার কোড লিখুন।',
  'Enter your email and the 6-digit code from the email.': 'আপনার ইমেইল ও ইমেইলে পাওয়া ৬ সংখ্যার কোড লিখুন।',
  'The code is invalid or has expired. Request a new code.': 'কোডটি ভুল বা মেয়াদোত্তীর্ণ। নতুন কোড নিন।',
  'Too many wrong codes. Request a new code.': 'অনেকবার ভুল কোড দেওয়া হয়েছে। নতুন কোড নিন।',
  'Too many reset requests. Please wait an hour and try again.': 'অনেকবার রিসেটের অনুরোধ করা হয়েছে। এক ঘণ্টা পর আবার চেষ্টা করুন।',
  'Password reset by email is not set up yet. Please contact an administrator.': 'ইমেইলে পাসওয়ার্ড রিসেট এখনো চালু হয়নি। অনুগ্রহ করে অ্যাডমিনের সাথে যোগাযোগ করুন।',
  'Accounts registered with a mobile number cannot reset by email. Please contact an administrator.': 'মোবাইল নম্বরে নিবন্ধিত অ্যাকাউন্ট ইমেইলে রিসেট করা যায় না। অনুগ্রহ করে অ্যাডমিনের সাথে যোগাযোগ করুন।',
  'Could not send the email right now. Please try again later or contact an administrator.': 'এই মুহূর্তে ইমেইল পাঠানো যাচ্ছে না। পরে আবার চেষ্টা করুন বা অ্যাডমিনের সাথে যোগাযোগ করুন।',

  // Admin-issued reset codes
  'Step 1 of 2: request a reset code': 'ধাপ ১/২: রিসেট কোডের অনুরোধ করুন',
  'Enter the email or mobile number you registered with. You will get a 6-digit reset code by email, or from the administrator.': 'নিবন্ধনের সময় দেওয়া ইমেইল বা মোবাইল নম্বর লিখুন। আপনি ইমেইলে অথবা অ্যাডমিনের কাছ থেকে ৬ সংখ্যার রিসেট কোড পাবেন।',
  'Use a different account': 'অন্য অ্যাকাউন্ট ব্যবহার করুন',
  'Request again': 'আবার অনুরোধ করুন',
  'Your request has been sent to the administrator. Ask them for your 6-digit reset code, then enter it below.': 'আপনার অনুরোধ অ্যাডমিনের কাছে পাঠানো হয়েছে। তাঁর কাছ থেকে ৬ সংখ্যার রিসেট কোড নিয়ে নিচে লিখুন।',
  'Enter the email or mobile number you registered with.': 'নিবন্ধনের সময় দেওয়া ইমেইল বা মোবাইল নম্বর লিখুন।',
  'Enter your email or mobile number and the 6-digit reset code.': 'আপনার ইমেইল বা মোবাইল নম্বর এবং ৬ সংখ্যার রিসেট কোড লিখুন।',
  'Enter the 6-digit reset code.': '৬ সংখ্যার রিসেট কোড লিখুন।',
  'Password reset requests': 'পাসওয়ার্ড রিসেটের অনুরোধ',
  'These users clicked "Forgot password". Check it is really them, generate a code, and give it to them. They enter it on the Reset Password screen.': 'এই ব্যবহারকারীরা "পাসওয়ার্ড ভুলে গেছেন" চেপেছেন। তিনিই কিনা যাচাই করে একটি কোড তৈরি করুন এবং তাঁকে দিন। তিনি পাসওয়ার্ড রিসেট পাতায় কোডটি লিখবেন।',
  'Generate code': 'কোড তৈরি করুন',
  'Reset code': 'রিসেট কোড',
  'The user opens Log In → Forgot password?, enters their email or mobile, then this code and a new password.': 'ব্যবহারকারী লগ ইন → পাসওয়ার্ড ভুলে গেছেন? খুলে ইমেইল বা মোবাইল, তারপর এই কোড ও নতুন পাসওয়ার্ড লিখবেন।',
  'Copy code': 'কোড কপি করুন',
  'Give this code to:': 'এই কোডটি দিন:',
  'It works once and expires in 60 minutes.': 'কোডটি একবারই ব্যবহার করা যাবে এবং ৬০ মিনিট পর মেয়াদ শেষ হবে।',
  'Done': 'সম্পন্ন',
  'Code copied.': 'কোড কপি হয়েছে।',
  'Select the code and copy it manually.': 'কোডটি নির্বাচন করে নিজে কপি করুন।',
  'Change your own password from My Profile.': 'নিজের পাসওয়ার্ড আমার প্রোফাইল থেকে পরিবর্তন করুন।',
  'This account is deactivated. Activate it before resetting the password.': 'এই অ্যাকাউন্টটি নিষ্ক্রিয়। পাসওয়ার্ড রিসেটের আগে এটি সক্রিয় করুন।',
  'Activate the account first': 'আগে অ্যাকাউন্টটি সক্রিয় করুন',

  // Delete user
  'Delete': 'মুছুন',
  'Delete account': 'অ্যাকাউন্ট মুছুন',
  'Delete account?': 'অ্যাকাউন্ট মুছবেন?',
  'This cannot be undone.': 'এটি আর ফেরানো যাবে না।',
  'The user can no longer sign in, and their profile picture and reset codes are removed.': 'ব্যবহারকারী আর লগ ইন করতে পারবেন না, এবং তাঁর প্রোফাইল ছবি ও রিসেট কোড মুছে যাবে।',
  'Their incident reports are kept for the regulator and show as "Deleted user".': 'তাঁর ঘটনা রিপোর্টগুলো নিয়ন্ত্রকের জন্য রাখা হবে এবং "মুছে ফেলা ব্যবহারকারী" হিসেবে দেখাবে।',
  'Also delete their scan history and uploaded photos. If not ticked, scans are kept without their name.': 'তাঁর স্ক্যান ইতিহাস ও আপলোড করা ছবিও মুছুন। টিক না দিলে স্ক্যানগুলো নাম ছাড়া রাখা হবে।',
  'Delete Account': 'অ্যাকাউন্ট মুছুন',
  'Account deleted.': 'অ্যাকাউন্ট মুছে ফেলা হয়েছে।',
  'Deleted user': 'মুছে ফেলা ব্যবহারকারী',
  'You cannot delete your own account.': 'আপনি নিজের অ্যাকাউন্ট মুছতে পারবেন না।',
  'Could not delete the account.': 'অ্যাকাউন্ট মোছা যায়নি।',

  // Toasts and server messages
  'The database is not reachable right now. Sign-in and saved history may not work.': 'এই মুহূর্তে ডেটাবেসে সংযোগ পাওয়া যাচ্ছে না। লগ ইন ও সংরক্ষিত ইতিহাস কাজ নাও করতে পারে।',
  'The medicine check service is offline. Package verification is unavailable right now.': 'ওষুধ যাচাই সার্ভিস বন্ধ আছে। এই মুহূর্তে প্যাকেট যাচাই করা যাচ্ছে না।',
  'Could not contact the server. You are still signed in.': 'সার্ভারের সাথে যোগাযোগ করা যায়নি। আপনি এখনো লগ ইন অবস্থায় আছেন।',
  'Logged out successfully': 'সফলভাবে লগ আউট হয়েছে',
  'Could not load scan history.': 'স্ক্যানের ইতিহাস লোড করা যায়নি।',
  'Could not load users.': 'ব্যবহারকারীর তালিকা লোড করা যায়নি।',
  'User updated.': 'ব্যবহারকারীর তথ্য হালনাগাদ হয়েছে।',
  'Could not update the user.': 'ব্যবহারকারীর তথ্য হালনাগাদ করা যায়নি।',
  'Could not load incident reports.': 'ঘটনার রিপোর্ট লোড করা যায়নি।',
  'Sign in before submitting an incident report.': 'ঘটনার রিপোর্ট জমা দিতে আগে লগ ইন করুন।',
  'Could not update report status.': 'রিপোর্টের অবস্থা হালনাগাদ করা যায়নি।',
  'CSV exported successfully': 'CSV সফলভাবে ডাউনলোড হয়েছে',
  'This sample is a placeholder. Upload a real medicine photo for model prediction.': 'এটি শুধু নমুনা। মডেল যাচাইয়ের জন্য ওষুধের আসল ছবি আপলোড করুন।',
  'Choose an image file.': 'একটি ছবি বেছে নিন।',
  'Could not read the selected image.': 'নির্বাচিত ছবিটি পড়া যায়নি।',
  'Upload a real medicine-packaging photo. Placeholder samples are not model input.': 'ওষুধের প্যাকেটের আসল ছবি আপলোড করুন। নমুনা ছবি মডেল যাচাইয়ে ব্যবহৃত হয় না।',
  'Prediction completed. Sign in to save it to your history.': 'যাচাই সম্পন্ন হয়েছে। ইতিহাসে সংরক্ষণ করতে লগ ইন করুন।',
  'Model prediction failed. Check the model service.': 'মডেল যাচাই ব্যর্থ হয়েছে। মডেল সার্ভিস পরীক্ষা করুন।',
  "This doesn't look like medicine packaging. Please upload a clear photo of the medicine package with its printed name or dosage.": 'এটি ওষুধের প্যাকেট বলে মনে হচ্ছে না। ওষুধের নাম বা মাত্রা স্পষ্ট দেখা যায়—এমন প্যাকেটের ছবি আবার আপলোড করুন।',
  'Email/mobile or password is incorrect.': 'ইমেইল/মোবাইল বা পাসওয়ার্ড ভুল।',
  'Enter the email address or mobile number you registered with.': 'নিবন্ধনের সময় দেওয়া ইমেইল বা মোবাইল নম্বর লিখুন।',
  'Enter a valid email address or mobile number (e.g. 01712345678).': 'সঠিক ইমেইল বা মোবাইল নম্বর লিখুন (যেমন 01712345678)।',
  'Enter your full name (up to 150 characters).': 'আপনার পূর্ণ নাম লিখুন (সর্বোচ্চ ১৫০ অক্ষর)।',
  'Use a password with at least 8 characters.': 'কমপক্ষে ৮ অক্ষরের পাসওয়ার্ড ব্যবহার করুন।',
  'The admin access code is incorrect.': 'অ্যাডমিন অ্যাক্সেস কোড ভুল।',
  'An account with that email or mobile number already exists.': 'এই ইমেইল বা মোবাইল নম্বরে ইতিমধ্যে একটি অ্যাকাউন্ট আছে।',
  'This account has been deactivated by an administrator.': 'অ্যাডমিন এই অ্যাকাউন্টটি নিষ্ক্রিয় করেছেন।',
  'Choose Consumer, Pharmacist, Drug Officer, or Admin.': 'ভোক্তা, ফার্মাসিস্ট, ড্রাগ অফিসার বা অ্যাডমিন বেছে নিন।',
  'You cannot change your own role or status.': 'আপনি নিজের ভূমিকা বা অবস্থা পরিবর্তন করতে পারবেন না।',
  'Only administrators can manage users.': 'শুধু অ্যাডমিন ব্যবহারকারী পরিচালনা করতে পারেন।',
  'Sign in to submit or view incident reports.': 'ঘটনার রিপোর্ট জমা দিতে বা দেখতে লগ ইন করুন।',
  'Sign in to view or save verification history.': 'যাচাইয়ের ইতিহাস দেখতে বা সংরক্ষণ করতে লগ ইন করুন।',
  'Your session has expired. Sign in again.': 'আপনার সেশনের মেয়াদ শেষ। আবার লগ ইন করুন।',
  'Enter a location of 180 characters or fewer.': 'সর্বোচ্চ ১৮০ অক্ষরে স্থানের নাম লিখুন।',
  'Describe the concern in 10 to 4,000 characters.': '১০ থেকে ৪,০০০ অক্ষরে সমস্যাটি লিখুন।',
  'The server could not complete the request.': 'সার্ভার অনুরোধটি সম্পন্ন করতে পারেনি।',
  'The database request failed. Check the MySQL connection and schema.': 'ডেটাবেস অনুরোধ ব্যর্থ হয়েছে। MySQL সংযোগ পরীক্ষা করুন।',
};

const toBnDigits = value => String(value).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const word = value => BN[value] || value;

// Strings that contain names, numbers or other variable parts.
const PATTERNS = [
  [/^(Signed in|Account created) as (.+) \((.+)\)$/, (_, kind, name, role) => `${name} (${word(role)}) হিসেবে ${kind === 'Signed in' ? 'লগ ইন হয়েছে' : 'অ্যাকাউন্ট তৈরি হয়েছে'}`],
  [/^Incident report #(\d+) submitted to the in-app review queue\.$/, (_, id) => `ঘটনার রিপোর্ট #${id} পর্যালোচনার জন্য জমা হয়েছে।`],
  [/^Report #(\d+) marked (\w+)\.$/, (_, id, status) => `রিপোর্ট #${id}: ${word(status)}`],
  [/^Prediction saved to Audit Log: (\w+)$/, (_, status) => `ফলাফল অডিট লগে সংরক্ষিত হয়েছে: ${word(status)}`],
  [/^Model prediction: (\w+)$/, (_, status) => `মডেলের ফলাফল: ${word(status)}`],
  [/^Model predicts authentic packaging \((.+) probability\)\.$/, (_, p) => `মডেলের মতে প্যাকেজিং আসল (সম্ভাবনা ${p})।`],
  [/^Model predicts counterfeit packaging \((.+) probability\)\.$/, (_, p) => `মডেলের মতে প্যাকেজিং নকল (সম্ভাবনা ${p})।`],
  [/^OCR read (.+) from the printed batch\/lot label\. Confirm it against an authorized source\.$/, (_, b) => `OCR প্যাকেটে ছাপা ব্যাচ/লট নম্বর ${b} পড়েছে। অনুমোদিত উৎসের সাথে মিলিয়ে নিন।`],
  [/^Prediction completed, but it was not saved to your history: (.+)$/, (_, e) => `যাচাই সম্পন্ন হয়েছে, কিন্তু ইতিহাসে সংরক্ষণ করা যায়নি: ${word(e)}`],
  [/^This account is registered as (.+)\. Choose that role to sign in\.$/, (_, role) => `এই অ্যাকাউন্টটি ${word(role)} হিসেবে নিবন্ধিত। লগ ইন করতে সেই ভূমিকা বেছে নিন।`],
  [/^(AUTHENTIC|COUNTERFEIT) ([\d.]+%)$/, (_, s, p) => `${word(s)} ${p}`],
  [/^\(([\d.]+%)\) · Batch:$/, (_, p) => `(${p}) · ব্যাচ:`],
  [/^· Batch:$/, () => '· ব্যাচ:'],
  [/^(.+) \((CONSUMER|PHARMACIST|DRUG OFFICER|ADMIN|MANUFACTURER)\) · (.+)$/, (_, name, role, time) => `${name} (${word(role)}) · ${time}`],
  [/^Role for (.+)$/, (_, name) => `${name}-এর ভূমিকা`],
  [/^Update report (\d+) status$/, (_, id) => `রিপোর্ট ${id}-এর অবস্থা পরিবর্তন`],
  [/^View photo for report (\d+)$/, (_, id) => `রিপোর্ট ${id}-এর ছবি দেখুন`],
  [/^Package photo for report (\d+)$/, (_, id) => `রিপোর্ট ${id}-এর প্যাকেটের ছবি`],
  [/^View (.+)$/, (_, name) => `${name} দেখুন`],
  [/^Scan #(\d+) · (.+)$/, (_, id, name) => `স্ক্যান #${id} · ${name}`],
  [/^Report #(\d+) · (.+)$/, (_, id, name) => `রিপোর্ট #${id} · ${name}`],
  [/^The code is incorrect\. (\d+) attempts? left\.$/, (_, n) => `কোডটি ভুল। আর ${n} বার চেষ্টা করতে পারবেন।`],
  [/^Scan #(\d+)$/, (_, id) => `স্ক্যান #${id}`],
];

export function translateToBangla(text) {
  if (BN[text]) return BN[text];
  for (const [pattern, build] of PATTERNS) {
    const match = text.match(pattern);
    if (match) return build(...match);
  }
  return null;
}

const ATTRIBUTES = ['placeholder', 'title', 'aria-label', 'alt'];
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'CODE']);

export class BanglaTranslator {
  constructor() {
    this.lang = 'en';
    this.textOriginals = new WeakMap();   // Text node -> original English
    this.attrOriginals = new WeakMap();   // Element -> { attribute: original English }
    this.translatedTexts = new Set();
    this.translatedElements = new Set();
    this.observer = new MutationObserver(mutations => {
      if (this.lang !== 'bn') return;
      for (const mutation of mutations) {
        if (mutation.type === 'characterData') this.translateTextNode(mutation.target);
        else if (mutation.type === 'attributes') this.translateAttributes(mutation.target);
        else mutation.addedNodes.forEach(node => this.translateTree(node));
      }
    });
  }

  setLanguage(lang) {
    this.lang = lang;
    document.documentElement.lang = lang === 'bn' ? 'bn' : 'en';
    document.body.classList.toggle('lang-bn', lang === 'bn');
    if (lang === 'bn') {
      this.translateTree(document.body);
      this.observer.observe(document.body, {
        subtree: true, childList: true, characterData: true,
        attributes: true, attributeFilter: ATTRIBUTES,
      });
    } else {
      this.observer.disconnect();
      this.restore();
    }
  }

  translateTree(root) {
    if (root.nodeType === Node.TEXT_NODE) {
      this.translateTextNode(root);
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE || SKIP_TAGS.has(root.tagName)) return;
    this.translateAttributes(root);
    root.querySelectorAll('*').forEach(el => this.translateAttributes(el));
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) this.translateTextNode(node);
  }

  translateTextNode(node) {
    const parent = node.parentElement;
    if (!parent || SKIP_TAGS.has(parent.tagName) || parent.closest('[data-no-translate]')) return;
    const raw = node.nodeValue;
    const core = raw.replace(/\s+/g, ' ').trim();
    if (!core || !/[A-Za-z]/.test(core)) return;
    const translated = translateToBangla(core);
    if (!translated) return;
    const lead = raw.match(/^\s*/)[0];
    const trail = raw.match(/\s*$/)[0];
    this.textOriginals.set(node, raw);
    this.translatedTexts.add(node);
    node.nodeValue = lead + translated + trail;
  }

  translateAttributes(el) {
    if (SKIP_TAGS.has(el.tagName) && el.tagName !== 'TEXTAREA') return;
    for (const attr of ATTRIBUTES) {
      const value = el.getAttribute(attr);
      if (!value || !/[A-Za-z]/.test(value)) continue;
      const translated = translateToBangla(value.replace(/\s+/g, ' ').trim());
      if (!translated) continue;
      const originals = this.attrOriginals.get(el) || {};
      originals[attr] = value;
      this.attrOriginals.set(el, originals);
      this.translatedElements.add(el);
      el.setAttribute(attr, translated);
    }
  }

  restore() {
    this.translatedTexts.forEach(node => {
      const original = this.textOriginals.get(node);
      if (original !== undefined && node.isConnected) node.nodeValue = original;
    });
    this.translatedElements.forEach(el => {
      const originals = this.attrOriginals.get(el) || {};
      Object.entries(originals).forEach(([attr, value]) => el.setAttribute(attr, value));
    });
    this.translatedTexts.clear();
    this.translatedElements.clear();
  }
}

export { toBnDigits };
