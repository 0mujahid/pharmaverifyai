import { StateStore } from './StateStore.js?v=20261212f';
import { UIManager } from './UIManager.js?v=20261212g';
import { VisionEngine } from './VisionEngine.js?v=20261212a';

class PharmaVerifyApp {
  constructor() {
    this.store = new StateStore();
    this.ui = new UIManager(this.store);
    this.vision = new VisionEngine(this.store, this.ui);
    this.init();
    this.checkDatabaseConnection();
    this.vision.checkModelConnection();
    this.restoreSession();
    this.startIncidentCountRefresh();
  }

  init() {
    window.lucide?.createIcons();
    this.setTheme(this.store.theme);
    this.setLanguage(this.store.lang);
    this.ui.renderAuditLogs();
    this.ui.updateAuthHeader();
    this.ui.applyRoleExperience();
    this.ui.renderGallery();
  }

  setTheme(themeName) {
    this.store.theme = themeName;
    this.ui.applyTheme(themeName);
  }

  setLanguage(lang) {
    this.store.lang = lang;
    localStorage.setItem('pharmaverify-lang', lang);
    this.ui.applyLanguage(lang);
    this.ui.applyRoleExperience();
  }

  async authRequest(action, payload = {}) {
    const endpoint = action === 'me' ? './api/auth?action=me' : './api/auth';
    const response = await fetch(endpoint, {
      method: action === 'me' ? 'GET' : 'POST',
      credentials: 'same-origin',
      headers: action === 'me' ? {} : { 'Content-Type': 'application/json' },
      body: action === 'me' ? undefined : JSON.stringify({ action, ...payload })
    });
    let result;
    try {
      result = await response.json();
    } catch {
      if (response.status === 404) {
        throw new Error('Auth API not found. Start PHP from the PharmaVerify project folder.');
      }
      throw new Error(`The API returned an invalid response (HTTP ${response.status}). Check the PHP server log.`);
    }
    if (!response.ok) throw new Error(result.error || `API request failed (HTTP ${response.status}).`);
    return result;
  }

  /** Stays silent when the database is reachable; shows a warning only if it is not. */
  async checkDatabaseConnection() {
    try {
      const response = await fetch('./api/health', { credentials: 'same-origin', cache: 'no-store' });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error('Database unavailable');
    } catch {
      this.ui.showToast('The database is not reachable right now. Sign-in and saved history may not work.', 'error');
    }
  }

  async restoreSession() {
    try {
      const result = await this.authRequest('me');
      this.store.currentUser = result.user;
      this.ui.updateAuthHeader();
      this.ui.applyRoleExperience();
      await this.loadAuditLogs();
      await this.loadIncidentReports();
      await this.loadCounterfeitMapReports();
      await this.loadUsers();
    } catch {
      this.store.currentUser = null;
      this.ui.updateAuthHeader();
      this.ui.applyRoleExperience();
      this.store.auditLogs = [];
      this.ui.renderAuditLogs();
      this.store.incidentReports = [];
      this.store.incidentReportCount = 0;
      this.store.counterfeitLotCount = 0;
      this.store.counterfeitReports = [];
      this.ui.renderIncidentReports();
    }
  }

  async submitAuth() {
    const email = document.getElementById('auth-email-input').value.trim();
    const password = document.getElementById('auth-password-input').value;
    const isRegister = this.store.authMode === 'register';
    const payload = {
      email,
      password,
      role: document.getElementById('auth-role-input').value
    };

    if (isRegister) {
      payload.full_name = document.getElementById('auth-name-input').value.trim();
      if (payload.role === 'admin') {
        payload.admin_code = document.getElementById('auth-admin-code-input').value.trim();
      }
    }

    try {
      const result = await this.authRequest(isRegister ? 'register' : 'login', payload);
      this.store.currentUser = result.user;
      this.store.latestPrediction = null;
      this.ui.updateAuthHeader();
      this.ui.applyRoleExperience();
      this.ui.closeAuthModal();
      await this.loadAuditLogs();
      await this.loadIncidentReports();
      await this.loadUsers();
      this.ui.showToast(`${isRegister ? 'Account created' : 'Signed in'} as ${result.user.name} (${result.user.role})`, 'success');
      document.getElementById('auth-password-input').value = '';
      document.getElementById('auth-admin-code-input').value = '';
    } catch (error) {
      this.ui.showToast(error.message, 'error');
    }
  }

  async logout() {
    try {
      await this.authRequest('logout');
    } catch {
      this.ui.showToast('Could not contact the server. You are still signed in.', 'error');
      return;
    }
    this.store.currentUser = null;
    this.store.latestPrediction = null;
    this.ui.updateAuthHeader();
    this.ui.applyRoleExperience();
    this.store.auditLogs = [];
    this.ui.renderAuditLogs();
    this.store.incidentReports = [];
    this.store.incidentReportCount = 0;
    this.store.counterfeitLotCount = 0;
    this.store.counterfeitReports = [];
    this.ui.renderIncidentReports();
    this.store.users = [];
    this.ui.renderUsers();
    this.ui.showToast('Logged out successfully', 'info');
  }

  async loadAuditLogs() {
    if (!this.store.currentUser) {
      this.store.auditLogs = [];
      this.store.auditLogCount = 0;
      this.ui.renderAuditLogs();
      return;
    }
    try {
      const response = await fetch('./api/audit', { credentials: 'same-origin', cache: 'no-store' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not load scan history.');
      this.store.auditLogs = result.logs || [];
      this.store.auditLogCount = Number(result.total_count ?? this.store.auditLogs.length) || 0;
      this.ui.renderAuditLogs();
    } catch (error) {
      this.ui.showToast(error.message || 'Could not load scan history.', 'error');
    }
  }

  async openProfile() {
    if (!this.store.currentUser) {
      this.ui.openAuthModal('login');
      return;
    }
    try {
      const response = await fetch('./api/auth?action=profile', { credentials: 'same-origin', cache: 'no-store' });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.profile) throw new Error(result.error || 'Could not load your profile.');
      document.getElementById('mobile-nav-drawer')?.classList.add('hidden');
      this.ui.openProfileModal(result.profile);
    } catch (error) {
      this.ui.showToast(error.message || 'Could not load your profile.', 'error');
    }
  }

  /** Crops the chosen photo to a centred square, scales it to 400×400 and uploads it. */
  async uploadProfilePhoto(event) {
    const input = event.target;
    const file = input.files[0];
    input.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      this.ui.showToast('Choose an image file.', 'error');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      this.ui.showToast('Choose a photo smaller than 15 MB.', 'error');
      return;
    }
    try {
      const bitmap = await createImageBitmap(file);
      const side = Math.min(bitmap.width, bitmap.height);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = Math.min(400, side);
      const context = canvas.getContext('2d');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, canvas.width, canvas.height);
      bitmap.close?.();
      const response = await fetch('./api/avatar', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_data: canvas.toDataURL('image/jpeg', 0.88) }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not upload the profile picture.');
      this.applyAvatarVersion(result.avatar_version);
      this.ui.showToast('Profile picture updated.', 'success');
    } catch (error) {
      this.ui.showToast(error.message || 'Could not upload the profile picture.', 'error');
    }
  }

  async removeProfilePhoto() {
    try {
      const response = await fetch('./api/avatar', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'remove' }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not remove the profile picture.');
      this.applyAvatarVersion(null);
      this.ui.showToast('Profile picture removed.', 'info');
    } catch (error) {
      this.ui.showToast(error.message || 'Could not remove the profile picture.', 'error');
    }
  }

  applyAvatarVersion(version) {
    const user = this.store.currentUser;
    user.avatar_version = version;
    this.ui.updateAuthHeader();
    if (this.ui.profileView && !this.ui.profileView.readOnly) {
      this.ui.profileView.avatar_version = version;
      this.ui.renderProfileAvatar(user.id, version, user.name, false);
    }
    if (this.ui.roleKey() === 'admin') this.loadUsers();
  }

  /** Admin: show another user's account details (read-only). */
  viewUserProfile(userId) {
    const user = (this.store.users || []).find(u => u.id === Number(userId));
    if (!user) return;
    if (user.is_self) {
      this.openProfile();
      return;
    }
    this.ui.openProfileModal(user, { readOnly: true });
  }

  /** Admin: register a new account of any role. */
  async createUser() {
    const form = document.getElementById('add-user-form');
    const message = document.getElementById('add-user-message');
    const payload = {
      action: 'create',
      role: form.elements.role.value,
      full_name: form.elements.full_name.value.trim(),
      email: form.elements.email.value.trim(),
      password: form.elements.password.value,
    };
    const button = document.getElementById('add-user-submit');
    button.disabled = true;
    message.classList.add('hidden');
    try {
      const response = await fetch('./api/users', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not create the account.');
      this.ui.closeAddUserModal();
      await this.loadUsers();
      this.ui.showToast('New account created.', 'success');
    } catch (error) {
      message.innerText = error.message || 'Could not create the account.';
      message.classList.remove('hidden');
    } finally {
      button.disabled = false;
    }
  }

  async requestResetCode() {
    const email = document.getElementById('forgot-email-input').value.trim();
    if (!email) {
      this.ui.setForgotStep(1);
      this.ui.setForgotMessage('Enter the email or mobile number you registered with.', 'error');
      return;
    }
    const button = document.getElementById('forgot-request-btn');
    button.disabled = true;
    try {
      const result = await this.authRequest('forgot_request', { email });
      this.ui.setForgotStep(2, result.message);
    } catch (error) {
      this.ui.setForgotMessage(error.message, 'error');
    } finally {
      button.disabled = false;
    }
  }

  async resetPasswordWithCode() {
    const email = document.getElementById('forgot-email-input').value.trim();
    const code = document.getElementById('forgot-code-input').value.trim();
    const next = document.getElementById('forgot-new-password').value;
    const confirm = document.getElementById('forgot-confirm-password').value;
    if (!/^\d{6}$/.test(code)) return this.ui.setForgotMessage('Enter the 6-digit reset code.', 'error');
    if (next.length < 8) return this.ui.setForgotMessage('Use a new password with at least 8 characters.', 'error');
    if (next !== confirm) return this.ui.setForgotMessage('The new passwords do not match.', 'error');
    const button = document.getElementById('forgot-reset-btn');
    button.disabled = true;
    try {
      const result = await this.authRequest('forgot_reset', { email, code, new_password: next });
      this.ui.closeForgotModal();
      this.ui.openAuthModal('login');
      document.getElementById('auth-email-input').value = email;
      document.getElementById('auth-password-input').value = '';
      this.ui.showToast(result.message, 'success');
    } catch (error) {
      this.ui.setForgotMessage(error.message, 'error');
    } finally {
      button.disabled = false;
    }
  }

  async changePassword() {
    const current = document.getElementById('current-password-input').value;
    const next = document.getElementById('new-password-input').value;
    const confirm = document.getElementById('confirm-password-input').value;
    if (next.length < 8) return this.ui.setPasswordMessage('Use a new password with at least 8 characters.', 'error');
    if (next !== confirm) return this.ui.setPasswordMessage('The new passwords do not match.', 'error');
    if (next === current) return this.ui.setPasswordMessage('Choose a new password that is different from your current one.', 'error');

    const button = document.getElementById('password-submit-btn');
    button.disabled = true;
    try {
      await this.authRequest('update_password', { current_password: current, new_password: next });
      this.ui.resetPasswordForm();
      this.ui.setPasswordMessage('Password updated successfully.', 'success');
      this.ui.showToast('Password updated successfully.', 'success');
    } catch (error) {
      this.ui.setPasswordMessage(error.message || 'Could not update the password.', 'error');
    } finally {
      button.disabled = false;
    }
  }

  async loadUsers() {
    if (this.ui.roleKey() !== 'admin') {
      this.store.users = [];
      this.ui.renderUsers();
      return;
    }
    try {
      const response = await fetch('./api/users', { credentials: 'same-origin', cache: 'no-store' });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not load users.');
      this.store.users = result.users || [];
      this.store.resetRequests = result.reset_requests || [];
      this.ui.renderUsers();
      this.ui.renderResetRequests();
    } catch (error) {
      this.ui.showToast(error.message || 'Could not load users.', 'error');
    }
  }

  async deleteUser() {
    const userId = this.ui.deleteTargetId;
    if (!userId) return;
    const button = document.getElementById('delete-user-confirm');
    const message = document.getElementById('delete-user-message');
    button.disabled = true;
    try {
      const response = await fetch('./api/users', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'delete',
          user_id: Number(userId),
          delete_scans: document.getElementById('delete-user-scans-check').checked
        })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not delete the account.');
      this.ui.closeDeleteUserModal();
      this.ui.showToast('Account deleted.', 'success');
      await this.loadUsers();
      this.loadAuditLogs();
      this.loadIncidentReports();
    } catch (error) {
      message.innerText = error.message;
      message.classList.remove('hidden');
      button.disabled = false;
    }
  }

  async generateResetCode(userId) {
    const user = (this.store.users || []).find(u => Number(u.id) === Number(userId));
    const label = user ? `${user.name} (${user.contact || ''})` : 'this user';
    if (!confirm(`Generate a password reset code for ${label}?\nAny earlier code for this user stops working.`)) return;
    try {
      const response = await fetch('./api/users', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset_code', user_id: Number(userId) })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not generate a reset code.');
      this.ui.openResetCodeModal(result);
      this.loadUsers();
    } catch (error) {
      this.ui.showToast(error.message, 'error');
    }
  }

  async updateUser(userId, changes) {
    try {
      const response = await fetch('./api/users', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update', user_id: userId, ...changes }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not update the user.');
      this.ui.showToast('User updated.', 'success');
    } catch (error) {
      this.ui.showToast(error.message || 'Could not update the user.', 'error');
    }
    await this.loadUsers();
  }

  async loadIncidentReports() {
    if (!this.store.currentUser) {
      this.store.incidentReports = [];
      this.store.incidentReportCount = 0;
      this.store.counterfeitLotCount = 0;
      this.store.counterfeitReports = [];
      this.ui.renderIncidentReports();
      return;
    }
    try {
      const response = await fetch('./api/incidents', { credentials: 'same-origin', cache: 'no-store' });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not load incident reports.');
      this.store.incidentReports = result.reports || [];
      this.store.incidentReportCount = Number(result.total_count ?? this.store.incidentReports.length) || 0;
      this.store.counterfeitLotCount = Number(result.counterfeit_lot_count) || 0;
      this.store.counterfeitReports = this.store.incidentReports.filter(report => report.model_status === 'COUNTERFEIT');
      this.ui.renderIncidentReports();
    } catch (error) {
      this.ui.showToast(error.message || 'Could not load incident reports.', 'error');
    }
  }

  startIncidentCountRefresh() {
    if (this.incidentCountRefreshTimer) return;
    this.incidentCountRefreshTimer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        this.loadIncidentReportCount();
        this.loadAuditLogCount();
        this.loadCounterfeitMapReports();
      }
    }, 15000);
  }

  async loadCounterfeitMapReports() {
    if (!this.store.currentUser || !['admin', 'regulator'].includes(this.ui.roleKey()) || this.mapReportsRequestPending) return;
    this.mapReportsRequestPending = true;
    try {
      const response = await fetch('./api/incidents?counterfeit_map=1', {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!response.ok) return;
      const result = await response.json().catch(() => ({}));
      this.store.counterfeitReports = result.counterfeit_reports || [];
      this.ui.renderSurveillanceMap();
    } catch {
      // Keep the last known map pins if a periodic refresh fails.
    } finally {
      this.mapReportsRequestPending = false;
    }
  }

  async loadAuditLogCount() {
    const requestedForUserId = this.store.currentUser?.id;
    if (!requestedForUserId || this.auditCountRequestPending) return;
    this.auditCountRequestPending = true;
    try {
      const response = await fetch('./api/audit?count_only=1', {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!response.ok) return;
      const result = await response.json().catch(() => ({}));
      const count = Number(result.total_count);
      if (!Number.isFinite(count) || this.store.currentUser?.id !== requestedForUserId) return;
      this.store.auditLogCount = count;
      this.ui.updateInspectionCount();
    } catch {
      // Keep the last known count if a periodic refresh fails.
    } finally {
      this.auditCountRequestPending = false;
    }
  }

  async loadIncidentReportCount() {
    const requestedForUserId = this.store.currentUser?.id;
    if (!requestedForUserId || this.incidentCountRequestPending) return;
    this.incidentCountRequestPending = true;
    try {
      const response = await fetch('./api/incidents?count_only=1', {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!response.ok) return;
      const result = await response.json().catch(() => ({}));
      const count = Number(result.total_count);
      if (!Number.isFinite(count) || this.store.currentUser?.id !== requestedForUserId) return;
      this.store.incidentReportCount = count;
      this.store.counterfeitLotCount = Number(result.counterfeit_lot_count) || 0;
      this.ui.updateIncidentCount();
      this.ui.updateCounterfeitLotCount();
    } catch {
      // Keep the last known count if a periodic refresh fails.
    } finally {
      this.incidentCountRequestPending = false;
    }
  }

  async submitIncidentReport() {
    const location = document.getElementById('incident-location').value.trim();
    const notes = document.getElementById('incident-notes').value.trim();
    const formError = document.getElementById('incident-form-error');
    const button = document.getElementById('incident-submit-btn');
    formError.classList.add('hidden');
    if (!location || notes.length < 10) {
      formError.innerText = !location ? 'Enter the pharmacy, store, or area.' : 'Please describe the concern in at least 10 characters.';
      formError.classList.remove('hidden');
      return;
    }
    if (!this.store.currentUser) {
      this.ui.closeReportModal();
      this.ui.openAuthModal('login');
      this.ui.showToast('Sign in before submitting an incident report.', 'info');
      return;
    }

    button.disabled = true;
    button.innerText = 'Saving…';
    try {
      const sample = this.store.latestPrediction;
      const response = await fetch('./api/incidents', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          location,
          notes,
          verification_log_id: sample?.auditLogId || null,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || `Report save failed (HTTP ${response.status}).`);
      document.getElementById('incident-location').value = '';
      document.getElementById('incident-notes').value = '';
      this.ui.closeReportModal();
      await this.loadIncidentReports();
      await this.loadCounterfeitMapReports();
      this.ui.setTab('history');
      document.getElementById('incident-reports-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
      this.ui.showToast(`Incident report #${result.report_id} submitted to the in-app review queue.`, 'success');
    } catch (error) {
      formError.innerText = error.message || 'Could not save this report.';
      formError.classList.remove('hidden');
    } finally {
      button.disabled = false;
      button.innerText = 'Submit Report';
    }
  }

  async reviewIncidentReport(reportId, reviewStatus) {
    try {
      const response = await fetch('./api/incidents', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'review', report_id: reportId, review_status: reviewStatus }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not update report status.');
      await this.loadIncidentReports();
      this.ui.showToast(`Report #${reportId} marked ${reviewStatus}.`, 'success');
    } catch (error) {
      this.ui.showToast(error.message || 'Could not update report status.', 'error');
      await this.loadIncidentReports();
    }
  }

  exportCSV() {
    let csv = 'ID,Time,Image,Batch Number,Prediction,Confidence,Label 1 Score,Threshold\n';
    this.store.auditLogs.forEach(l => {
      const confidence = l.status === 'AUTHENTIC' ? l.authentic_probability : l.counterfeit_probability;
      const safe = value => `"${String(value ?? '').replaceAll('"', '""')}"`;
      csv += `${l.id},${safe(l.created_at)},${safe(l.image_name)},${safe(l.batch_number)},${safe(l.status)},${(confidence * 100).toFixed(1)}%,${l.label_1_score},${l.threshold}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'PharmaVerify_Audit_Logs.csv';
    a.click();
    this.ui.showToast('CSV exported successfully', 'success');
  }
}

// Expose global instance for HTML event handlers
window.app = new PharmaVerifyApp();
