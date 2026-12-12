const MODEL_API_URL = window.PHARMAVERIFY_MODEL_API || 'http://127.0.0.1:8001';

export class VisionEngine {
  constructor(store, ui) {
    this.store = store;
    this.ui = ui;
  }

  /** Stays silent when the model API is ready; shows a warning only if it is offline. */
  async checkModelConnection() {
    try {
      const response = await fetch(`${MODEL_API_URL}/health`, { cache: 'no-store' });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error('Model is not loaded');
    } catch {
      this.ui.showToast('The medicine check service is offline. Package verification is unavailable right now.', 'error');
    }
  }

  /**
   * Quietly wakes the model service, which sleeps after a while on a free host
   * and needs close to a minute to start. Called when a photo is chosen, so it
   * is usually awake by the time Verify is pressed.
   */
  wakeModel() {
    const now = Date.now();
    if (this.lastWake && now - this.lastWake < 60_000) return;
    this.lastWake = now;
    fetch(`${MODEL_API_URL}/health`, { cache: 'no-store' }).catch(() => {});
  }

  /**
   * Shrinks large phone photos before upload. The service reads text at most
   * 1800 px on the long side and classifies at 224×224, so sending more only
   * makes the upload and decoding slower. Falls back to the original file.
   */
  async prepareUpload(file, maxSide = 1800, quality = 0.92) {
    try {
      const bitmap = await createImageBitmap(file);
      const longest = Math.max(bitmap.width, bitmap.height);
      if (longest <= maxSide) {
        bitmap.close?.();
        return file;
      }
      const scale = maxSide / longest;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      const context = canvas.getContext('2d');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.imageSmoothingQuality = 'high';
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close?.();
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
      if (!blob || blob.size >= file.size) return file;
      const name = (file.name || 'medicine-packaging').replace(/\.[^.]+$/, '') + '.jpg';
      return new File([blob], name, { type: 'image/jpeg' });
    } catch {
      return file;
    }
  }

  loadPreset(key) {
    const sample = this.store.presets[key];
    if (!sample) return;
    this.ui.setTab('verify');
    this.loadSample({ ...sample, sourceFile: null, isPlaceholder: true });
    this.ui.showToast('This sample is a placeholder. Upload a real medicine photo for model prediction.', 'info');
  }

  handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      this.ui.showToast('Choose an image file.', 'error');
      return;
    }
    this.wakeModel();

    const reader = new FileReader();
    reader.onload = (e) => {
      const sample = {
        name: file.name,
        brand: 'Uploaded medicine packaging',
        batch: 'Not read by this model',
        mfd: '--',
        exp: '--',
        sourceFile: file,
        imageUrl: e.target.result,
        status: null,
        confidence: null,
        sharpness: null,
        glare: null,
      };
      this.loadSample(sample);
    };
    reader.onerror = () => this.ui.showToast('Could not read the selected image.', 'error');
    reader.readAsDataURL(file);
  }

  loadSample(sample) {
    this.store.currentSample = sample;
    document.getElementById('upload-placeholder').classList.add('hidden');
    document.getElementById('preview-container').classList.remove('hidden');
    document.getElementById('preview-img').src = sample.imageUrl;
    document.getElementById('state-verify-idle').classList.remove('hidden');
    document.getElementById('state-verify-processing').classList.add('hidden');
    document.getElementById('state-verify-result').classList.add('hidden');
    this.evaluateClarity(sample);
  }

  evaluateClarity(sample) {
    const ready = Boolean(sample.sourceFile)
      && sample.sourceFile.size <= 12 * 1024 * 1024
      && sample.sourceFile.type.startsWith('image/');
    const file = sample.sourceFile;
    document.getElementById('sharpness-val').innerText = file ? file.type.replace('image/', '').toUpperCase() : 'Upload needed';
    document.getElementById('sharpness-bar').style.width = ready ? '100%' : '0%';
    document.getElementById('glare-val').innerText = file ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : 'Max 12 MB';
    document.getElementById('glare-bar').style.width = file ? `${Math.min(100, (file.size / (12 * 1024 * 1024)) * 100)}%` : '0%';

    const statusPill = document.getElementById('clarity-status-pill');
    const warningBanner = document.getElementById('clarity-warning-banner');
    const verifyBtn = document.getElementById('btn-run-verify');
    this.store.isClarityPassed = ready;

    if (ready) {
      statusPill.className = 'text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
      statusPill.innerText = '✓ Image ready';
      warningBanner.classList.add('hidden');
      verifyBtn.disabled = false;
      verifyBtn.className = 'w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-all';
    } else {
      statusPill.className = 'text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
      statusPill.innerText = '✕ Upload required';
      warningBanner.classList.remove('hidden');
      warningBanner.className = 'p-2.5 rounded-xl text-[11px] bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300';
      warningBanner.innerHTML = file && file.size > 12 * 1024 * 1024
        ? 'Image is larger than 12 MB. Choose a smaller image.'
        : 'Upload a real image (JPG, PNG, or another supported image format) to run the model.';
      verifyBtn.disabled = true;
      verifyBtn.className = 'w-full py-3.5 rounded-2xl bg-slate-200 dark:bg-slate-700 text-slate-400 font-extrabold text-sm flex items-center justify-center gap-2 cursor-not-allowed';
    }
  }

  async runVerification() {
    const sample = this.store.currentSample;
    if (!sample) return;
    if (!sample.sourceFile) {
      this.ui.showToast('Upload a real medicine-packaging photo. Placeholder samples are not model input.', 'info');
      return;
    }
    if (!this.store.isClarityPassed) return;

    const processing = document.getElementById('state-verify-processing');
    const idle = document.getElementById('state-verify-idle');
    const resultPanel = document.getElementById('state-verify-result');
    const button = document.getElementById('btn-run-verify');
    const stepIds = ['step-decode', 'step-resize', 'step-mobilenet', 'step-score', 'step-threshold'];
    stepIds.forEach((id) => {
      document.getElementById(id).className = 'flex items-center gap-3 text-xs font-semibold text-slate-400';
    });

    idle.classList.add('hidden');
    resultPanel.classList.add('hidden');
    processing.classList.remove('hidden');
    document.getElementById('processing-image').src = sample.imageUrl;
    button.disabled = true;
    const originalButtonMarkup = button.innerHTML;
    button.innerHTML = `<i data-lucide="loader-circle" class="w-5 h-5 animate-spin"></i><span>${this.store.i18n[this.store.lang].btnVerifyAction}</span>`;
    window.lucide?.createIcons();
    const startedAt = performance.now();
    const timer = setInterval(() => {
      document.getElementById('proc-timer').innerText = `${((performance.now() - startedAt) / 1000).toFixed(1)}s`;
    }, 100);

    try {
      document.getElementById(stepIds[0]).className = 'flex items-center gap-3 text-xs font-bold text-emerald-600 dark:text-emerald-400';
      const uploadFile = await this.prepareUpload(sample.sourceFile);
      const formData = new FormData();
      formData.append('file', uploadFile, uploadFile.name || 'medicine-packaging.jpg');
      const response = await fetch(`${MODEL_API_URL}/predict`, { method: 'POST', body: formData });
      const prediction = await response.json().catch(() => ({}));
      if (!response.ok) {
        const detail = typeof prediction.detail === 'string'
          ? prediction.detail
          : prediction.detail?.message;
        const error = new Error(detail || `Model request failed (HTTP ${response.status}).`);
        error.code = prediction.detail?.code;
        throw error;
      }
      if (!['AUTHENTIC', 'COUNTERFEIT'].includes(prediction.status)) {
        throw new Error('The model returned an unsupported class label.');
      }

      document.getElementById('clarity-warning-banner').classList.add('hidden');
      stepIds.slice(1).forEach((id) => {
        document.getElementById(id).className = 'flex items-center gap-3 text-xs font-bold text-emerald-600 dark:text-emerald-400';
      });
      sample.status = prediction.status;
      sample.confidence = `${(prediction.confidence * 100).toFixed(1)}%`;
      sample.authenticProbability = prediction.authentic_probability;
      sample.counterfeitProbability = prediction.counterfeit_probability;
      sample.label1Score = prediction.label_1_score;
      sample.batchNumber = prediction.batch_number || null;
      sample.inferenceTimeMs = performance.now() - startedAt;
      if (this.store.currentUser) {
        try {
          await this.savePredictionLog(sample);
          sample.auditSaved = true;
        } catch (error) {
          sample.auditSaved = false;
          sample.auditError = error.message;
        }
      } else {
        sample.auditSaved = false;
        sample.auditError = null;
      }
      this.renderResult(sample);
      if (!sample.auditSaved) {
        if (sample.auditError) {
          this.ui.showToast(`Prediction completed, but it was not saved to your history: ${sample.auditError}`, 'error');
        } else {
          this.ui.showToast('Prediction completed. Sign in to save it to your history.', 'info');
        }
      }
    } catch (error) {
      processing.classList.add('hidden');
      idle.classList.remove('hidden');
      const message = error.code === 'not_medicine_package'
        ? (this.store.i18n[this.store.lang].notMedicinePackage || error.message)
        : (error.message || 'Model prediction failed. Check the model service.');
      if (error.code === 'not_medicine_package') {
        const warningBanner = document.getElementById('clarity-warning-banner');
        warningBanner.classList.remove('hidden');
        warningBanner.className = 'p-2.5 rounded-xl text-[11px] bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300';
        warningBanner.innerText = message;
      }
      this.ui.showToast(message, 'error');
    } finally {
      clearInterval(timer);
      button.disabled = false;
      button.innerHTML = originalButtonMarkup;
      window.lucide?.createIcons();
      document.getElementById('proc-timer').innerText = `${((performance.now() - startedAt) / 1000).toFixed(2)}s`;
    }
  }

  /** Returns a JPEG data URL of the photo, scaled so its longest side is at most maxSide pixels. */
  async compressImage(file, maxSide = 1600, quality = 0.85) {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext('2d');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    return canvas.toDataURL('image/jpeg', quality);
  }

  async savePredictionLog(sample) {
    let imageData = null;
    try {
      imageData = await this.compressImage(sample.sourceFile);
    } catch {
      imageData = null; // The scan is still saved without its photo.
    }
    const response = await fetch('./api/audit', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        image_name: sample.sourceFile.name || 'medicine-packaging.jpg',
        label_1_score: sample.label1Score,
        batch_number: sample.batchNumber,
        image_data: imageData,
      }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.log) {
      throw new Error(result.error || `Audit log request failed (HTTP ${response.status}).`);
    }
    this.store.auditLogs.unshift(result.log);
    this.store.auditLogCount = Number(this.store.auditLogCount || 0) + 1;
    sample.auditLogId = result.log.id;
    this.ui.renderAuditLogs();
  }

  renderResult(sample) {
    this.store.latestPrediction = sample;
    document.getElementById('state-verify-processing').classList.add('hidden');
    document.getElementById('state-verify-result').classList.remove('hidden');
    const isAuth = sample.status === 'AUTHENTIC';
    const banner = document.getElementById('result-banner');
    const icon = document.getElementById('result-badge-icon');
    const title = document.getElementById('result-classification');
    const sub = document.getElementById('result-summary-sub');
    const labelPill = document.getElementById('dgda-regex-status');
    const reportBtn = document.getElementById('btn-report-dgda');
    const percent = (value) => `${(value * 100).toFixed(1)}%`;

    document.getElementById('result-confidence-val').innerText = sample.confidence;
    document.getElementById('metric-authentic-val').innerText = percent(sample.authenticProbability);
    document.getElementById('metric-counterfeit-val').innerText = percent(sample.counterfeitProbability);
    document.getElementById('inference-time-val').innerText = `${(sample.inferenceTimeMs / 1000).toFixed(2)}s`;
    document.getElementById('ocr-brand').innerText = isAuth ? 'AUTHENTIC MEDICATION' : 'COUNTERFEIT';
    document.getElementById('ocr-batch').innerText = sample.batchNumber || 'Not detected';
    document.getElementById('batch-read-note').innerText = sample.batchNumber
      ? `OCR read ${sample.batchNumber} from the printed batch/lot label. Confirm it against an authorized source.`
      : 'No batch/lot number was detected. Try a sharper, closer photo of the printed code.';
    document.getElementById('ocr-mfd').innerText = '224×224 RGB';
    document.getElementById('ocr-exp').innerText = percent(sample.label1Score);
    const auditStatus = document.getElementById('audit-save-status');
    auditStatus.querySelector('span').innerText = sample.auditSaved
      ? 'Scan saved to Audit Log automatically'
      : 'Scan could not be saved to Audit Log';
    auditStatus.className = sample.auditSaved
      ? 'px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 font-semibold text-xs flex items-center justify-center gap-2'
      : 'px-4 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 font-semibold text-xs flex items-center justify-center gap-2';
    labelPill.innerText = 'LABEL 1: AUTHENTIC';
    labelPill.className = 'px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-100 text-cyan-800';

    if (isAuth) {
      banner.className = 'p-4 sm:p-5 rounded-2xl border border-emerald-400 bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4';
      icon.className = 'w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white text-emerald-700 flex items-center justify-center shrink-0 shadow-lg';
      icon.innerHTML = '<i data-lucide="check" class="w-7 h-7"></i>';
      title.innerText = 'AUTHENTIC MEDICATION';
      sub.innerText = `Model predicts authentic packaging (${percent(sample.authenticProbability)} probability).`;
      reportBtn.classList.add('hidden');
    } else {
      banner.className = 'p-4 sm:p-5 rounded-2xl border border-rose-500 bg-gradient-to-r from-rose-700 to-red-900 text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4';
      icon.className = 'w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white text-rose-700 flex items-center justify-center shrink-0 shadow-lg';
      icon.innerHTML = '<i data-lucide="alert-triangle" class="w-7 h-7"></i>';
      title.innerText = 'COUNTERFEIT';
      sub.innerText = `Model predicts counterfeit packaging (${percent(sample.counterfeitProbability)} probability).`;
      reportBtn.classList.remove('hidden');
    }

    window.lucide?.createIcons();
    if (sample.auditSaved) {
      this.ui.showToast(`Prediction saved to Audit Log: ${sample.status}`, isAuth ? 'success' : 'error');
    } else {
      this.ui.showToast(`Model prediction: ${sample.status}`, isAuth ? 'success' : 'error');
    }
  }
}
