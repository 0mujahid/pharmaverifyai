import { BanglaTranslator } from './i18n-bn.js?v=20261209k';

export class UIManager {
    constructor(store) {
      this.store = store;
      this.translator = new BanglaTranslator();
    }

    roleKey() {
      const role = String(this.store.currentUser?.role || 'CONSUMER').toUpperCase();
      if (role.includes('ADMIN')) return 'admin';
      if (role.includes('PHARMACIST')) return 'pharmacist';
      if (role.includes('OFFICER') || role.includes('REGULATOR')) return 'regulator';
      return 'consumer';
    }

    applyRoleExperience() {
      const role = this.roleKey();
      const config = {
        consumer: {
          tabs: ['home', 'verify', 'history', 'manufacturer', 'regulator'], labels: { home: 'Consumer Home', verify: 'Verify Medicine', history: 'My Checks', manufacturer: 'Medicine Gallery', regulator: 'Safety Information' },
          title1: 'Check Your Medicine', title2: 'Before You Take It.',
          description: 'Take a clear photo of the medicine packaging to get an AI image check. A prediction is a screening aid and does not replace advice from a healthcare professional.',
          cta: 'Check a Medicine Pack', secondary: 'View My Checks',
          cards: [
            ['scan', 'Check a medicine', 'Upload a clear package photo and review its AI screening result.', 'verify'],
            ['history', 'Your check history', 'See only the scans saved from your account.', 'history'],
            ['heart-pulse', 'If something looks wrong', 'Do not use a suspicious product. Ask a pharmacist or contact the local medicines authority.', 'verify'],
          ],
          historyTitle: 'My Medicine Check History', historySub: 'Only scans saved from your account are shown here.', incidentReportsTitle: 'My Incident Reports',
          galleryTitle: 'Medicine Packaging Reference Gallery', galleryDescription: 'Browse sample package examples. These entries are illustrative and are not verified manufacturer records.',
          surveillanceTitle: 'Public Medicine Safety Information', surveillanceDescription: 'Use the scan history for checks saved to your account. This sample panel does not publish live recalls or official alerts.', surveillanceAction: 'View My Checks'
        },
        pharmacist: {
          tabs: ['home', 'verify', 'history', 'manufacturer', 'regulator'], labels: { home: 'Pharmacy Desk', verify: 'Check a Pack', history: 'Pharmacy Log', manufacturer: 'Pack Gallery', regulator: 'Safety Alerts' },
          title1: 'Verify at the Counter', title2: 'Support Safer Dispensing.',
          description: 'Capture a clear image of a medicine pack for an AI image screening. Review the result with your professional checks before dispensing.',
          cta: 'Start Package Check', secondary: 'Open Pharmacy Log',
          cards: [
            ['scan', 'Run a package check', 'Screen a medicine package image before dispensing and review the model result.', 'verify'],
            ['clipboard-list', 'Review pharmacy scans', 'Open the verification log saved by your pharmacist account.', 'history'],
            ['shield-check', 'Escalate concerns', 'Follow your pharmacy and DGDA procedures when packaging or product details look suspicious.', 'verify'],
          ],
          historyTitle: 'Pharmacy Verification Log', historySub: 'This view contains scans saved from your pharmacist account.', incidentReportsTitle: 'Pharmacy Incident Reports',
          galleryTitle: 'Packaging Reference Gallery', galleryDescription: 'Browse sample package examples while checking medicines. The gallery is illustrative and does not validate batches or manufacturer records.',
          surveillanceTitle: 'Pharmacy Safety Information', surveillanceDescription: 'Use this workspace for sample safety information. Live recall notices and official batch alerts are not connected.', surveillanceAction: 'View Pharmacy Log'
        },
        regulator: {
          tabs: ['home', 'verify', 'history', 'manufacturer', 'regulator'], labels: { home: 'Officer Overview', verify: 'Inspect a Pack', history: 'National Scan Log', manufacturer: 'Reference Gallery', regulator: 'DGDA Surveillance' },
          title1: 'Drug Officer Workspace', title2: 'Review Medicine Signals.',
          description: 'Inspect packaging with the image classifier, review cross-account scan records, and use the surveillance workspace to follow up through official procedures.',
          cta: 'Inspect a Medicine Pack', secondary: 'Review National Scan Log',
          cards: [
            ['scan', 'Inspect packaging', 'Run an image screen as one input to a formal inspection.', 'verify'],
            ['list', 'Review scan activity', 'Review records submitted by consumer and pharmacy accounts.', 'history'],
            ['shield-alert', 'Surveillance workspace', 'Open the DGDA surveillance panel and use official follow-up channels.', 'regulator'],
          ],
          historyTitle: 'National Verification Log', historySub: 'Cross-account scan records for Drug Officer review.', incidentReportsTitle: 'Drug Officer Incident Review Queue',
          galleryTitle: 'Packaging Reference Gallery', galleryDescription: 'Browse sample package examples to support visual review. These entries are illustrative and are not verified manufacturer records.',
          surveillanceTitle: 'National Post-Market Drug Surveillance', surveillanceDescription: 'Sample dashboard figures only. Live inspections, recalls, and batch alerts are not connected.', surveillanceAction: 'Review National Scan Log'
        },
        admin: {
          tabs: ['home', 'verify', 'history', 'manufacturer', 'regulator', 'admin'], labels: { home: 'Admin Overview', verify: 'Verify a Pack', history: 'All Scans', manufacturer: 'Reference Gallery', regulator: 'Surveillance', admin: 'User Management' },
          title1: 'System Administration', title2: 'Manage Users & Oversight.',
          description: 'Manage Consumer, Pharmacist, Drug Officer and Admin accounts, review every saved scan and incident report, and keep the verification system running.',
          cta: 'Manage Users', ctaTab: 'admin', secondary: 'Review All Scans',
          cards: [
            ['users', 'Manage users', 'Change account roles and activate or deactivate accounts.', 'admin'],
            ['list', 'Review all scans', 'See scan records and incident reports from every account.', 'history'],
            ['shield-alert', 'Surveillance overview', 'Open the surveillance workspace used by Drug Officers.', 'regulator'],
          ],
          historyTitle: 'All Verification Records', historySub: 'Cross-account scan records visible to administrators.', incidentReportsTitle: 'Incident Review Queue',
          galleryTitle: 'Packaging Reference Gallery', galleryDescription: 'Browse sample package examples. These entries are illustrative and are not verified manufacturer records.',
          surveillanceTitle: 'National Post-Market Drug Surveillance', surveillanceDescription: 'Sample dashboard figures only. Live inspections, recalls, and batch alerts are not connected.', surveillanceAction: 'Review All Scans'
        }
      }[role];

      document.querySelectorAll('[data-role-nav]').forEach(button => {
        const tab = button.dataset.roleNav;
        const visible = config.tabs.includes(tab);
        button.classList.toggle('hidden', !visible);
        if (tab === 'admin') button.style.display = visible ? '' : 'none';
        const label = button.querySelector('[data-i18n]');
        if (label && config.labels[tab]) label.innerText = config.labels[tab];
      });
      document.getElementById('role-hero-title-1').innerText = config.title1;
      document.getElementById('role-hero-title-2').innerText = config.title2;
      document.getElementById('role-hero-desc').innerText = config.description;
      document.getElementById('role-hero-cta').innerText = config.cta;
      this.heroCtaTab = config.ctaTab || 'verify';
      document.getElementById('role-hero-secondary').innerText = config.secondary;
      document.getElementById('history-title').innerText = config.historyTitle;
      document.getElementById('history-subtitle').innerText = config.historySub;
      document.getElementById('incident-reports-title').innerText = config.incidentReportsTitle;
      document.getElementById('golden-title').innerText = config.galleryTitle;
      document.getElementById('golden-description').innerText = config.galleryDescription;
      document.getElementById('surveillance-title').innerText = config.surveillanceTitle;
      document.getElementById('surveillance-description').innerText = config.surveillanceDescription;
      document.getElementById('surveillance-action').innerText = config.surveillanceAction;
      const oversight = role === 'regulator' || role === 'admin';
      document.getElementById('role-surveillance-map').classList.toggle('hidden', !oversight);
      document.getElementById('role-surveillance-map').classList.toggle('lg:col-span-4', oversight);
      document.getElementById('role-surveillance-map').classList.toggle('lg:col-span-12', !oversight);
      document.getElementById('audit-table-card').classList.toggle('lg:col-span-8', oversight);
      document.getElementById('audit-table-card').classList.toggle('lg:col-span-12', !oversight);
      document.getElementById('role-work-cards').innerHTML = config.cards.map(([icon, title, desc, tab]) => `
        <button onclick="app.ui.setTab('${tab}')" class="text-left bg-white dark:bg-slate-800 rounded-2xl p-4 border border-emerald-200/70 dark:border-slate-700 shadow-sm hover:border-emerald-400 transition-colors">
          <span class="inline-flex p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300"><i data-lucide="${icon}" class="w-4 h-4"></i></span>
          <span class="block mt-3 text-sm font-bold text-slate-900 dark:text-white">${title}</span>
          <span class="block mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">${desc}</span>
        </button>`).join('');

      if (!config.tabs.includes(this.store.currentTab)) this.setTab('home');
      window.lucide?.createIcons();
    }
  
    toggleMobileDrawer() {
      const drawer = document.getElementById('mobile-nav-drawer');
      drawer.classList.toggle('hidden');
    }
  
    setTab(tabName) {
      const tabs = ['home', 'verify', 'history', 'manufacturer', 'regulator', 'admin'];
      if (!tabs.includes(tabName) || (tabName === 'admin' && this.roleKey() !== 'admin')) tabName = 'home';
      this.store.currentTab = tabName;
  
      tabs.forEach(t => {
        const pane = document.getElementById(`pane-${t}`);
        const btn = document.getElementById(`tab-${t}`);
        if (pane) {
          pane.classList.toggle('hidden', t !== tabName);
        }
        if (btn) {
          btn.className = t === tabName
            ? "inline-flex items-center gap-2 min-h-11 px-4 lg:px-5 py-2.5 rounded-xl text-sm lg:text-base font-semibold transition-all bg-emerald-600 text-white shadow-md"
            : "inline-flex items-center gap-2 min-h-11 px-4 lg:px-5 py-2.5 rounded-xl text-sm lg:text-base font-semibold transition-all text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-slate-800";
        }
      });
      window.lucide?.createIcons();
    }

    renderGallery() {
      const container = document.getElementById('gallery-items');
      const empty = document.getElementById('gallery-empty');
      const summary = document.getElementById('gallery-results-summary');
      if (!container || !empty || !summary) return;

      const query = (document.getElementById('gallery-search')?.value || '').trim().toLowerCase();
      const groups = this.store.galleryReferences || [];
      const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      })[char]);
      let makerCount = 0;
      let referenceCount = 0;

      const cards = groups.map(group => {
        const makerMatch = group.maker.toLowerCase().includes(query);
        const products = group.products.filter(product => makerMatch || product.name.toLowerCase().includes(query));
        if (!products.length) return '';
        makerCount += 1;
        referenceCount += products.length;
        return `
          <details class="gallery-item group rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs">
            <summary class="flex cursor-pointer list-none items-start justify-between gap-3 p-4 font-bold text-slate-800 dark:text-white">
              <span>${esc(group.maker)}</span>
              <span class="shrink-0 text-emerald-600 font-mono">${this.store.lang === 'bn' ? `${products.length}টি মিল` : `${products.length} ${products.length === 1 ? 'match' : 'matches'}`}</span>
            </summary>
            <ul class="space-y-2 border-t border-slate-200 dark:border-slate-700 px-4 py-3 text-slate-600 dark:text-slate-300">
              ${products.map(product => `
                <li>
                  <a class="flex items-center gap-3 rounded-xl p-2 hover:bg-emerald-50 dark:hover:bg-slate-800 transition-colors" href="${esc(product.href)}" target="_blank" rel="noopener noreferrer" aria-label="View ${esc(product.name)} on ${esc(product.source)}">
                    <img class="h-12 w-12 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-1" src="${esc(product.image)}" alt="${esc(product.name)} medicine package" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display='none'">
                    <span class="min-w-0">
                      <span class="block font-medium text-slate-700 dark:text-slate-200">${esc(product.name)}</span>
                      <span class="mt-0.5 block text-[10px] text-emerald-700 dark:text-emerald-400">View reference on ${esc(product.source)} ↗</span>
                    </span>
                  </a>
                </li>`).join('')}
            </ul>
          </details>`;
      }).join('');

      container.innerHTML = cards;
      empty.classList.toggle('hidden', referenceCount > 0);
      if (this.store.lang === 'bn') {
        summary.textContent = query
          ? `${makerCount} জন প্রস্তুতকারকের ${referenceCount}টি নমুনা ওষুধ মিলেছে।`
          : `${makerCount} জন প্রস্তুতকারকের ${referenceCount}টি নমুনা ওষুধ। উদাহরণ দেখতে প্রস্তুতকারক নির্বাচন করুন।`;
      } else {
        summary.textContent = query
          ? `${referenceCount} matching sample ${referenceCount === 1 ? 'medicine' : 'medicines'} from ${makerCount} ${makerCount === 1 ? 'maker' : 'makers'}.`
          : `${referenceCount} sample medicines from ${makerCount} makers. Select a maker to browse its package images.`;
      }
    }

    filterGallery() {
      this.renderGallery();
    }
  
    applyTheme(themeName) {
      document.body.className = `theme-${themeName} min-h-screen flex flex-col font-sans antialiased`;
      document.documentElement.classList.toggle('dark', themeName === 'dark');
  
      ['light', 'dark', 'pharma'].forEach(t => {
        const btn = document.getElementById(`btn-theme-${t}`);
        if (!btn) return;
        btn.className = t === themeName
          ? "inline-flex items-center justify-center w-10 h-10 rounded-lg text-emerald-600 font-bold bg-emerald-100 dark:bg-emerald-950 transition-all shadow-sm"
          : "inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors";
      });
    }
  
    applyLanguage(lang) {
      const dict = this.store.i18n[lang];
      const btnEn = document.getElementById('lang-en');
      const btnBn = document.getElementById('lang-bn');
  
      if (lang === 'en') {
        btnEn.className = "min-w-11 min-h-10 px-3 text-sm font-bold rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm transition-all";
        btnBn.className = "min-w-11 min-h-10 px-3 text-sm font-bold rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all";
      } else {
        btnBn.className = "min-w-11 min-h-10 px-3 text-sm font-bold rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm transition-all";
        btnEn.className = "min-w-11 min-h-10 px-3 text-sm font-bold rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all";
      }
  
      if (lang !== 'bn') this.translator.setLanguage('en');
      document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (dict[key]) el.innerText = dict[key];
      });
      if (lang === 'bn') this.translator.setLanguage('bn');
    }
  
    renderAuditLogs(items = this.store.auditLogs) {
      this.renderAdminMedia();
      this.updateInspectionCount();
      const tbody = document.getElementById('audit-table-body');
      if (!tbody) return;
      tbody.innerHTML = '';
      const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      })[char]);
  
      if (items.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center py-6 text-slate-400">No scan records yet.</td></tr>`;
        return;
      }
  
      items.forEach(log => {
        const isAuth = log.status === 'AUTHENTIC';
        const date = new Date(String(log.created_at || '').replace(' ', 'T'));
        const time = Number.isNaN(date.getTime()) ? log.created_at : date.toLocaleString();
        const confidence = `${(Number(log.confidence ?? (isAuth ? log.authentic_probability : log.counterfeit_probability)) * 100).toFixed(1)}%`;
        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors";
        tr.innerHTML = `
          <td class="py-3 px-3 font-mono text-[11px] text-slate-500">${escapeHtml(time)}</td>
          <td class="py-3 px-3 font-bold text-slate-800 dark:text-white">${escapeHtml(log.image_name)}</td>
          <td class="py-3 px-3 font-mono text-[11px] text-slate-600 dark:text-slate-300">${escapeHtml(log.batch_number || '—')}</td>
          <td class="py-3 px-3">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${isAuth ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'}">
              ${escapeHtml(log.status)}
            </span>
          </td>
          <td class="py-3 px-3 font-mono text-[11px]">${confidence}</td>
          <td class="py-3 px-3 text-slate-500 text-[11px]">Image model</td>
        `;
        tbody.appendChild(tr);
      });
    }

    updateInspectionCount() {
      const count = document.getElementById('field-inspections-count');
      if (count) count.innerText = String(this.store.auditLogCount || 0);
    }

    updateIncidentCount() {
      const incidentCount = document.getElementById('flagged-incidents-count');
      if (incidentCount) incidentCount.innerText = String(this.store.incidentReportCount || 0);
    }

    updateCounterfeitLotCount() {
      const lotsCount = document.getElementById('counterfeit-lots-count');
      if (lotsCount) lotsCount.innerText = String(this.store.counterfeitLotCount || 0);
    }

    renderSurveillanceMap() {
      const pinLayer = document.getElementById('surveillance-map-pins');
      const infoBox = document.getElementById('cluster-info-box');
      if (!pinLayer || !infoBox) return;

      const divisions = [
        { name: 'Rangpur', x: 29, y: 18, aliases: ['rangpur', 'dinajpur', 'gaibandha', 'kurigram', 'lalmonirhat', 'nilphamari', 'panchagarh', 'thakurgaon'] },
        { name: 'Rajshahi', x: 17, y: 37, aliases: ['rajshahi', 'bogura', 'bogra', 'pabna', 'sirajganj', 'naogaon', 'natore', 'joypurhat', 'chapainawabganj'] },
        { name: 'Mymensingh', x: 51, y: 28, aliases: ['mymensingh', 'jamalpur', 'sherpur', 'netrokona'] },
        { name: 'Sylhet', x: 78, y: 29, aliases: ['sylhet', 'moulvibazar', 'habiganj', 'sunamganj'] },
        { name: 'Dhaka', x: 52, y: 52, aliases: ['dhaka', 'mirpur', 'mitford', 'gazipur', 'narayanganj', 'tangail', 'manikganj', 'munshiganj', 'narsingdi', 'kishoreganj', 'faridpur', 'madaripur', 'gopalganj', 'rajbari', 'shariatpur'] },
        { name: 'Khulna', x: 19, y: 69, aliases: ['khulna', 'jashore', 'jessore', 'satkhira', 'bagerhat', 'jhenaidah', 'magura', 'narail', 'kushtia', 'chuadanga', 'meherpur'] },
        { name: 'Barishal', x: 47, y: 78, aliases: ['barishal', 'barisal', 'bhola', 'patuakhali', 'barguna', 'pirojpur', 'jhalokathi'] },
        { name: 'Chattogram', x: 81, y: 73, aliases: ['chattogram', 'chittagong', 'cox bazar', 'coxs bazar', 'cumilla', 'comilla', 'feni', 'noakhali', 'lakshmipur', 'chandpur', 'brahmanbaria', 'rangamati', 'khagrachhari', 'khagrachari', 'bandarban'] },
      ];
      const groups = new Map(divisions.map(division => [division.name, []]));
      const unmapped = [];
      const reports = this.store.counterfeitReports || [];
      reports.forEach(report => {
        const location = String(report.location || '').toLowerCase();
        const division = divisions.find(item => item.aliases.some(alias => location.includes(alias)));
        if (division) groups.get(division.name).push(report);
        else unmapped.push(report);
      });

      pinLayer.replaceChildren();
      const addPin = (name, records, x, y, label = name) => {
        const pin = document.createElement('button');
        pin.type = 'button';
        pin.className = 'absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center text-rose-200';
        pin.style.left = `${x}%`;
        pin.style.top = `${y}%`;
        pin.setAttribute('aria-label', `${name}: ${records.length} reported counterfeit case${records.length === 1 ? '' : 's'}`);
        pin.innerHTML = `
          <span class="relative flex h-7 min-w-7 items-center justify-center rounded-full border-2 border-white bg-rose-600 px-1 text-[9px] font-bold text-white shadow-lg">
            <span class="absolute -inset-1 rounded-full bg-rose-500/30 animate-ping"></span>
            <span class="relative">${records.length}</span>
          </span>
          <span class="mt-0.5 whitespace-nowrap rounded bg-slate-950/80 px-1 text-[8px] font-mono">${label}</span>`;
        pin.addEventListener('click', () => {
          const locations = [...new Set(records.map(report => String(report.location || '').trim()).filter(Boolean))];
          const details = `${records.length} reported counterfeit case${records.length === 1 ? '' : 's'}${locations.length ? ` · ${locations.slice(0, 3).join('; ')}` : ''}${locations.length > 3 ? '; and more' : ''}`;
          this.showCluster(name, details);
        });
        pinLayer.appendChild(pin);
      };

      divisions.forEach(division => {
        const records = groups.get(division.name);
        if (records.length) addPin(division.name, records, division.x, division.y);
      });
      if (unmapped.length) addPin('Other areas', unmapped, 50, 91, 'Other');

      const total = reports.length;
      if (!total) {
        infoBox.textContent = 'No reported counterfeit cases yet.';
        return;
      }
      const divisionCount = [...groups.values()].filter(records => records.length).length;
      const unlocatedText = unmapped.length ? ` · ${unmapped.length} in other or unrecognized locations` : '';
      infoBox.textContent = `${total} reported counterfeit case${total === 1 ? '' : 's'} across ${divisionCount} division${divisionCount === 1 ? '' : 's'}${unlocatedText}. Select a pin for locations.`;
    }

    renderIncidentReports(items = this.store.incidentReports) {
      this.renderAdminMedia();
      this.updateIncidentCount();
      this.updateCounterfeitLotCount();
      this.renderSurveillanceMap();
      const tbody = document.getElementById('incident-reports-body');
      if (!tbody) return;
      const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      })[char]);
      const isOfficer = ['regulator', 'admin'].includes(this.roleKey());
      tbody.innerHTML = '';
      if (!items.length) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center py-6 text-slate-400">No incident reports yet.</td></tr>';
        return;
      }
      items.forEach(report => {
        const date = new Date(String(report.created_at || '').replace(' ', 'T'));
        const time = Number.isNaN(date.getTime()) ? report.created_at : date.toLocaleString();
        const reviewAction = isOfficer
          ? `<select aria-label="Update report ${Number(report.id)} status" onchange="app.reviewIncidentReport(${Number(report.id)}, this.value)" class="px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px]">
              ${[['open', 'Open'], ['reviewing', 'Reviewing'], ['resolved', 'Resolved'], ['dismissed', 'Dismissed']].map(([value, label]) => `<option value="${value}" ${report.review_status === value ? 'selected' : ''}>${label}</option>`).join('')}
            </select>`
          : (report.reviewer_name ? `Reviewed by ${escapeHtml(report.reviewer_name)}` : '—');
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-50 dark:hover:bg-slate-800/50';
        tr.innerHTML = `
          <td class="py-3 px-3 whitespace-nowrap text-slate-500">${escapeHtml(time)}</td>
          <td class="py-3 px-3 font-semibold text-slate-800 dark:text-white">${escapeHtml(report.reporter_name)}</td>
          <td class="py-3 px-3">${escapeHtml(report.location)}</td>
          <td class="py-3 px-3 font-mono">${escapeHtml(report.batch_number || '—')}</td>
          <td class="py-3 px-3">${escapeHtml(report.model_status || 'Manual report')}</td>
          <td class="py-3 px-3 max-w-xs"><span class="block truncate" title="${escapeHtml(report.notes)}">${escapeHtml(report.notes)}</span></td>
          <td class="py-3 px-3 uppercase text-[10px] font-bold">${escapeHtml(report.review_status)}</td>
          <td class="py-3 px-3 whitespace-nowrap">${reviewAction}</td>`;
        tbody.appendChild(tr);
      });
      window.lucide?.createIcons();
    }
  
    filterLogs() {
      const query = document.getElementById('log-search-input').value.toLowerCase();
      const filtered = this.store.auditLogs.filter(l =>
        String(l.image_name || '').toLowerCase().includes(query) ||
        String(l.batch_number || '').toLowerCase().includes(query) ||
        String(l.status || '').toLowerCase().includes(query) ||
        String(l.created_at || '').toLowerCase().includes(query)
      );
      this.renderAuditLogs(filtered);
    }
  
    filterStatus(status) {
      ['filter-all', 'filter-auth', 'filter-fake'].forEach(id => {
        document.getElementById(id).className = "flex-1 sm:flex-none px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300";
      });
  
      if (status === 'ALL') {
        document.getElementById('filter-all').className = "flex-1 sm:flex-none px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold";
        this.renderAuditLogs(this.store.auditLogs);
      } else {
        const targetId = status === 'AUTHENTIC' ? 'filter-auth' : 'filter-fake';
        document.getElementById(targetId).className = "flex-1 sm:flex-none px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold";
        this.renderAuditLogs(this.store.auditLogs.filter(l => l.status === status));
      }
    }
  
    showCluster(city, details) {
      const box = document.getElementById('cluster-info-box');
      if (!box) return;
      const title = document.createElement('b');
      title.className = 'text-emerald-400';
      title.textContent = `${city}: `;
      box.replaceChildren(title, document.createTextNode(details));
    }
  
    /* Auth & Report Modals */
    openAuthModal(mode = 'login') {
      document.getElementById('auth-modal').classList.remove('hidden');
      this.setAuthMode(mode);
    }
  
    closeAuthModal() {
      document.getElementById('auth-modal').classList.add('hidden');
    }
  
    setAuthMode(mode) {
      this.store.authMode = mode;
      const isLogin = mode === 'login';
      const roleSelect = document.getElementById('auth-role-input');
      const selectedRole = this.store.selectedRole;
      const roles = [
        ['consumer', 'Consumer'],
        ['pharmacist', 'Pharmacist'],
        ['regulator', 'Drug Officer'],
        ['admin', 'Admin'],
      ];
      roleSelect.replaceChildren(...roles.map(([value, label]) => {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = label;
        return option;
      }));
      roleSelect.value = roles.some(([value]) => value === selectedRole)
        ? selectedRole
        : 'consumer';
      this.store.selectedRole = roleSelect.value;
      document.getElementById('modal-tab-login').className = isLogin
        ? "flex-1 py-1.5 text-center text-sm font-bold border-b-2 border-emerald-600 text-emerald-600"
        : "flex-1 py-1.5 text-center text-sm font-semibold text-slate-400";
      document.getElementById('modal-tab-register').className = !isLogin
        ? "flex-1 py-1.5 text-center text-sm font-bold border-b-2 border-emerald-600 text-emerald-600"
        : "flex-1 py-1.5 text-center text-sm font-semibold text-slate-400";
  
      document.getElementById('register-fields-group').classList.toggle('hidden', isLogin);
      document.getElementById('forgot-password-link').parentElement.classList.toggle('hidden', !isLogin);
      document.getElementById('auth-submit-btn-text').innerText = isLogin ? "Sign In" : "Register Account";
      document.getElementById('auth-password-input').setAttribute('autocomplete', isLogin ? 'current-password' : 'new-password');
      this.updateAuthRoleNote();
    }

    updateAuthRoleNote() {
      const role = document.getElementById('auth-role-input').value;
      this.store.selectedRole = role;
      const note = document.getElementById('auth-role-note');
      const isRegister = this.store.authMode === 'register';
      document.getElementById('admin-code-group').classList.toggle('hidden', !(isRegister && role === 'admin'));
      if (!isRegister) {
        note.innerText = 'Choose the role assigned to your account.';
      } else if (role === 'admin') {
        note.innerText = 'Admin accounts need the admin access code from the system owner.';
      } else {
        note.innerText = 'New accounts are active immediately with the selected role.';
      }
    }

    setAdminSection(section) {
      ['users', 'reports', 'images'].forEach(name => {
        document.getElementById(`admin-section-${name}`).classList.toggle('hidden', name !== section);
        document.getElementById(`admin-subtab-${name}`).className = name === section
          ? 'px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white shadow-sm'
          : 'px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700';
      });
      this.renderAdminMedia();
    }

    scanImageUrl(scanId, download = false) {
      return `./api/image?scan_id=${Number(scanId)}${download ? '&download=1' : ''}`;
    }

    openImageViewer(scanId, title) {
      document.getElementById('image-viewer-img').src = this.scanImageUrl(scanId);
      document.getElementById('image-viewer-download').href = this.scanImageUrl(scanId, true);
      document.getElementById('image-viewer-title').innerText = title || `Scan #${scanId}`;
      document.getElementById('image-viewer-modal').classList.remove('hidden');
      window.lucide?.createIcons();
    }

    closeImageViewer() {
      document.getElementById('image-viewer-modal').classList.add('hidden');
      document.getElementById('image-viewer-img').removeAttribute('src');
    }

    /** Admin-only: all incident reports and all uploaded scan photos, with view and download buttons. */
    renderAdminMedia() {
      const reportsList = document.getElementById('admin-reports-list');
      const imagesGrid = document.getElementById('admin-images-grid');
      if (!reportsList || !imagesGrid) return;
      if (this.roleKey() !== 'admin') {
        reportsList.innerHTML = '';
        imagesGrid.innerHTML = '';
        return;
      }
      const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      })[char]);
      const formatTime = value => {
        const date = new Date(String(value || '').replace(' ', 'T'));
        return Number.isNaN(date.getTime()) ? String(value || '') : date.toLocaleString();
      };
      const imageButtons = (scanId, title) => `
        <div class="flex gap-2">
          <button onclick='app.ui.openImageViewer(${Number(scanId)}, ${escapeHtml(JSON.stringify(title))})' class="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-bold flex items-center justify-center gap-1"><i data-lucide="eye" class="w-3.5 h-3.5"></i> View</button>
          <a href="${this.scanImageUrl(scanId, true)}" class="flex-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center justify-center gap-1"><i data-lucide="download" class="w-3.5 h-3.5"></i> Download</a>
        </div>`;
      const statusClass = {
        open: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
        reviewing: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
        resolved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
        dismissed: 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
      };

      const reports = this.store.incidentReports || [];
      const filter = document.getElementById('admin-report-filter')?.value || '';
      const shownReports = reports.filter(r => !filter || r.review_status === filter);
      document.getElementById('admin-reports-count').innerText = reports.filter(r => r.review_status === 'open').length;
      reportsList.innerHTML = shownReports.length ? shownReports.map(r => {
        const title = `Report #${r.id} · ${r.location}`;
        const photo = r.has_image && r.verification_log_id
          ? `<button onclick='app.ui.openImageViewer(${Number(r.verification_log_id)}, ${escapeHtml(JSON.stringify(title))})' class="block w-full sm:w-32 shrink-0" aria-label="View photo for report ${Number(r.id)}">
               <img src="${this.scanImageUrl(r.verification_log_id)}" alt="Package photo for report ${Number(r.id)}" loading="lazy" class="w-full h-32 object-cover rounded-xl bg-slate-100 dark:bg-slate-900">
             </button>`
          : `<div class="w-full sm:w-32 h-32 shrink-0 rounded-xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-[10px] text-slate-400 text-center p-2">No photo attached</div>`;
        return `<article class="rounded-2xl border border-slate-200 dark:border-slate-700 p-4 flex flex-col sm:flex-row gap-4">
          ${photo}
          <div class="flex-1 min-w-0 space-y-2 text-xs">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="font-bold text-slate-900 dark:text-white truncate">#${Number(r.id)} · ${escapeHtml(r.location)}</div>
                <div class="text-[11px] text-slate-500">${escapeHtml(r.reporter_name)} (${escapeHtml(r.reporter_role)}) · ${escapeHtml(formatTime(r.created_at))}</div>
              </div>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${statusClass[r.review_status] || ''}">${escapeHtml(r.review_status)}</span>
            </div>
            <p class="text-slate-700 dark:text-slate-300 whitespace-pre-line break-words">${escapeHtml(r.notes)}</p>
            <div class="text-[11px] text-slate-500">Model: <b>${escapeHtml(r.model_status || 'Manual report')}</b>${r.model_confidence != null ? ` (${(r.model_confidence * 100).toFixed(1)}%)` : ''} · Batch: <span class="font-mono">${escapeHtml(r.batch_number || '—')}</span></div>
            <div class="flex flex-wrap items-center gap-2">
              <select aria-label="Update report ${Number(r.id)} status" onchange="app.reviewIncidentReport(${Number(r.id)}, this.value)" class="px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px]">
                ${['open', 'reviewing', 'resolved', 'dismissed'].map(v => `<option value="${v}" ${r.review_status === v ? 'selected' : ''}>${v[0].toUpperCase() + v.slice(1)}</option>`).join('')}
              </select>
              ${r.has_image && r.verification_log_id ? `<div class="flex-1 min-w-[160px]">${imageButtons(r.verification_log_id, title)}</div>` : ''}
            </div>
          </div>
        </article>`;
      }).join('') : `<p class="lg:col-span-2 py-6 text-center text-xs text-slate-400">${reports.length ? 'No reports with this status.' : 'No incident reports yet.'}</p>`;

      const scans = (this.store.auditLogs || []).filter(l => l.has_image);
      const query = (document.getElementById('admin-image-search')?.value || '').trim().toLowerCase();
      const shownScans = scans.filter(l => !query || `${l.user_name} ${l.image_name} ${l.status} ${l.batch_number}`.toLowerCase().includes(query));
      document.getElementById('admin-images-count').innerText = scans.length;
      imagesGrid.innerHTML = shownScans.length ? shownScans.map(l => {
        const isAuth = l.status === 'AUTHENTIC';
        const confidence = isAuth ? l.authentic_probability : l.counterfeit_probability;
        const title = `Scan #${l.id} · ${l.image_name}`;
        return `<figure class="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col">
          <button onclick='app.ui.openImageViewer(${Number(l.id)}, ${escapeHtml(JSON.stringify(title))})' aria-label="View ${escapeHtml(l.image_name)}" class="relative block">
            <img src="${this.scanImageUrl(l.id)}" alt="${escapeHtml(l.image_name)}" loading="lazy" class="w-full h-40 object-cover bg-slate-100 dark:bg-slate-900">
            <span class="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold ${isAuth ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}">${escapeHtml(l.status)} ${(confidence * 100).toFixed(1)}%</span>
          </button>
          <figcaption class="p-3 space-y-2 text-[11px] flex-1 flex flex-col">
            <div class="font-bold text-slate-900 dark:text-white truncate" title="${escapeHtml(l.image_name)}">${escapeHtml(l.image_name)}</div>
            <div class="text-slate-500 truncate">${escapeHtml(l.user_name || 'Unknown user')} · ${escapeHtml(formatTime(l.created_at))}</div>
            <div class="mt-auto">${imageButtons(l.id, title)}</div>
          </figcaption>
        </figure>`;
      }).join('') : `<p class="col-span-full py-6 text-center text-xs text-slate-400">${scans.length ? 'No images match your search.' : 'No uploaded images yet. New scans saved while signed in will appear here.'}</p>`;
      window.lucide?.createIcons();
    }

    avatarUrl(userId, version) {
      return version ? `./api/avatar?user_id=${Number(userId)}&v=${encodeURIComponent(version)}` : null;
    }

    /** Opens the profile dialog. readOnly is used when an admin views another user's account. */
    openProfileModal(profile, { readOnly = false } = {}) {
      this.profileView = { ...profile, readOnly };
      const contact = profile.email || profile.phone || '—';
      const formatDate = value => {
        const date = new Date(String(value || '').replace(' ', 'T'));
        return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString(this.store.lang === 'bn' ? 'bn-BD' : undefined, { year: 'numeric', month: 'long', day: 'numeric' });
      };
      const roleNames = { consumer: 'Consumer', pharmacist: 'Pharmacist', regulator: 'Drug Officer', manufacturer: 'Manufacturer', admin: 'Admin' };
      document.getElementById('profile-title').innerText = profile.name;
      document.getElementById('profile-contact-label').innerText = profile.email ? 'Email' : 'Mobile number';
      document.getElementById('profile-contact').innerText = contact;
      document.getElementById('profile-role-badge').innerText = profile.role;
      document.getElementById('profile-role').innerText = roleNames[profile.role_key] || profile.role;
      document.getElementById('profile-joined').innerText = formatDate(profile.created_at);
      document.getElementById('profile-scans').innerText = profile.scan_count;
      document.getElementById('profile-reports').innerText = profile.report_count;
      document.getElementById('profile-password-changed').innerText = '';

      const status = document.getElementById('profile-status-badge');
      const showStatus = readOnly && typeof profile.is_active === 'boolean';
      status.classList.toggle('hidden', !showStatus);
      if (showStatus) {
        status.innerText = profile.is_active ? 'Active' : 'Deactivated';
        status.className = `text-[11px] font-bold px-2 py-0.5 rounded ${profile.is_active ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'}`;
      }

      this.renderProfileAvatar(profile.id, profile.avatar_version, profile.name, readOnly);
      document.getElementById('password-form').classList.toggle('hidden', readOnly);
      this.resetPasswordForm();
      document.getElementById('profile-modal').classList.remove('hidden');
      window.lucide?.createIcons();
    }

    renderProfileAvatar(userId, version, name, readOnly) {
      const img = document.getElementById('profile-avatar-img');
      const letter = document.getElementById('profile-avatar-letter');
      const url = this.avatarUrl(userId, version);
      img.classList.toggle('hidden', !url);
      if (url) img.src = url; else img.removeAttribute('src');
      letter.classList.toggle('hidden', Boolean(url));
      letter.innerText = (name || '?').trim().charAt(0).toUpperCase() || '?';
      const button = document.getElementById('profile-avatar-btn');
      button.disabled = readOnly;
      button.classList.toggle('cursor-default', readOnly);
      document.getElementById('profile-avatar-overlay').classList.toggle('hidden', readOnly);
      document.getElementById('profile-photo-remove').classList.toggle('hidden', readOnly || !url);
    }

    /** Small avatar for the header badge and admin lists: the photo if there is one, otherwise an icon or initial. */
    avatarThumb(userId, version, name, sizeClass = 'w-7 h-7', fallback = 'icon') {
      const url = this.avatarUrl(userId, version);
      const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
      if (url) {
        return `<img src="${url}" alt="" class="${sizeClass} rounded-lg object-cover shrink-0 bg-slate-200">`;
      }
      const inner = fallback === 'icon'
        ? '<i data-lucide="user-round" class="w-4 h-4"></i>'
        : `<span class="text-xs font-extrabold" data-no-translate>${escapeHtml((name || '?').trim().charAt(0).toUpperCase())}</span>`;
      return `<span class="${sizeClass} rounded-lg bg-gradient-to-tr from-emerald-600 to-cyan-500 text-white flex items-center justify-center shrink-0">${inner}</span>`;
    }

    openForgotModal() {
      const typed = document.getElementById('auth-email-input').value.trim();
      this.closeAuthModal();
      document.getElementById('forgot-request-form').reset();
      document.getElementById('forgot-reset-form').reset();
      document.getElementById('forgot-email-input').value = typed;
      this.setForgotStep(1);
      document.getElementById('forgot-modal').classList.remove('hidden');
      window.lucide?.createIcons();
      document.getElementById('forgot-email-input').focus();
    }

    closeForgotModal() {
      document.getElementById('forgot-modal').classList.add('hidden');
      document.getElementById('forgot-reset-form').reset();
    }

    setForgotStep(step, sentNote = '') {
      document.getElementById('forgot-request-form').classList.toggle('hidden', step !== 1);
      document.getElementById('forgot-reset-form').classList.toggle('hidden', step !== 2);
      document.getElementById('forgot-step-label').innerText = step === 1 ? 'Step 1 of 2: request a reset code' : 'Step 2 of 2: enter the code and a new password';
      if (sentNote) document.getElementById('forgot-sent-note').innerText = sentNote;
      this.setForgotMessage('', null);
      if (step === 2) document.getElementById('forgot-code-input').focus();
    }

    setForgotMessage(text, type) {
      const message = document.getElementById('forgot-message');
      message.innerText = text;
      message.className = `${text ? '' : 'hidden '}text-xs font-semibold ${type === 'success' ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600'}`;
    }

    openAddUserModal() {
      const form = document.getElementById('add-user-form');
      form.reset();
      document.getElementById('add-user-message').classList.add('hidden');
      document.getElementById('add-user-modal').classList.remove('hidden');
      window.lucide?.createIcons();
      document.getElementById('add-user-name').focus();
    }

    closeAddUserModal() {
      document.getElementById('add-user-modal').classList.add('hidden');
      document.getElementById('add-user-form').reset();
    }

    closeProfileModal() {
      document.getElementById('profile-modal').classList.add('hidden');
      this.resetPasswordForm();
    }

    resetPasswordForm() {
      ['current-password-input', 'new-password-input', 'confirm-password-input'].forEach(id => { document.getElementById(id).value = ''; });
      this.setPasswordMessage('', null);
    }

    setPasswordMessage(text, type) {
      const message = document.getElementById('password-form-message');
      message.innerText = text;
      message.classList.toggle('hidden', !text);
      message.className = `${text ? '' : 'hidden '}text-xs font-semibold ${type === 'success' ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600'}`;
    }

    renderResetRequests(requests = this.store.resetRequests || []) {
      const box = document.getElementById('admin-reset-requests');
      if (!box) return;
      const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      })[char]);
      box.classList.toggle('hidden', !requests.length);
      document.getElementById('admin-reset-count').innerText = requests.length;
      const badge = document.getElementById('admin-reset-badge');
      if (badge) {
        badge.innerText = requests.length;
        badge.classList.toggle('hidden', !requests.length);
      }
      document.getElementById('admin-reset-list').innerHTML = requests.map(q => {
        const date = new Date(String(q.created_at || '').replace(' ', 'T'));
        const when = Number.isNaN(date.getTime()) ? q.created_at : date.toLocaleString();
        return `<div class="flex flex-wrap items-center justify-between gap-2 py-2 text-xs">
          <div>
            <span class="font-bold text-slate-800 dark:text-white" data-no-translate>${escapeHtml(q.name)}</span>
            <span class="font-mono text-slate-600 dark:text-slate-300 ml-1" data-no-translate>${escapeHtml(q.contact)}</span>
            <span class="text-slate-500 ml-1">· ${escapeHtml(q.role)}</span>
            <div class="text-[11px] text-slate-500" data-no-translate>${escapeHtml(when)}</div>
          </div>
          <button onclick="app.generateResetCode(${Number(q.user_id)})" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-[11px]">Generate code</button>
        </div>`;
      }).join('');
    }

    openDeleteUserModal(userId) {
      const user = (this.store.users || []).find(u => Number(u.id) === Number(userId));
      if (!user || user.is_self) return;
      this.deleteTargetId = Number(user.id);
      document.getElementById('delete-user-name').innerText = user.name;
      document.getElementById('delete-user-contact').innerText = user.contact || '—';
      document.getElementById('delete-user-role').innerText = user.role;
      document.getElementById('delete-user-scans').innerText = Number(user.scan_count || 0);
      document.getElementById('delete-user-reports').innerText = Number(user.report_count || 0);
      document.getElementById('delete-user-scans-check').checked = false;
      document.getElementById('delete-user-message').classList.add('hidden');
      document.getElementById('delete-user-confirm').disabled = false;
      document.getElementById('delete-user-modal').classList.remove('hidden');
      window.lucide?.createIcons();
    }

    closeDeleteUserModal() {
      document.getElementById('delete-user-modal').classList.add('hidden');
      this.deleteTargetId = null;
    }

    openResetCodeModal(result) {
      document.getElementById('reset-code-name').innerText = result.name || '';
      document.getElementById('reset-code-contact').innerText = result.contact || '';
      document.getElementById('reset-code-value').innerText = result.code || '';
      document.getElementById('reset-code-modal').classList.remove('hidden');
    }

    closeResetCodeModal() {
      document.getElementById('reset-code-modal').classList.add('hidden');
      document.getElementById('reset-code-value').innerText = '';
    }

    async copyResetCode() {
      const code = document.getElementById('reset-code-value').innerText;
      try {
        await navigator.clipboard.writeText(code);
        this.showToast('Code copied.', 'success');
      } catch {
        this.showToast('Select the code and copy it manually.', 'error');
      }
    }

    renderUsers(users = this.store.users || []) {
      const tbody = document.getElementById('admin-users-body');
      if (!tbody) return;
      const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      })[char]);
      const roleOptions = [['consumer', 'Consumer'], ['pharmacist', 'Pharmacist'], ['regulator', 'Drug Officer'], ['admin', 'Admin']];

      const counts = document.getElementById('admin-role-counts');
      counts.innerHTML = roleOptions.map(([key, label]) => `
        <div class="rounded-2xl p-3 bg-emerald-50/70 dark:bg-slate-900 border border-emerald-200/60 dark:border-slate-700">
          <span class="text-slate-500 dark:text-slate-400">${label}s</span>
          <div class="text-xl font-black font-mono text-slate-900 dark:text-white">${users.filter(u => u.role_key === key).length}</div>
        </div>`).join('');

      const query = (document.getElementById('admin-user-search')?.value || '').trim().toLowerCase();
      const visible = users.filter(u => !query || `${u.name} ${u.contact}`.toLowerCase().includes(query));
      if (!visible.length) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center py-6 text-slate-400">${users.length ? 'No users match your search.' : 'No users loaded.'}</td></tr>`;
        return;
      }
      tbody.innerHTML = visible.map(u => {
        const id = Number(u.id);
        const date = new Date(String(u.created_at || '').replace(' ', 'T'));
        const joined = Number.isNaN(date.getTime()) ? u.created_at : date.toLocaleDateString();
        const disabled = u.is_self ? 'disabled title="You cannot change your own account"' : '';
        const roleSelect = `<select aria-label="Role for ${escapeHtml(u.name)}" ${disabled} onchange="app.updateUser(${id}, { role: this.value })" class="px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] disabled:opacity-60">
            ${roleOptions.map(([value, label]) => `<option value="${value}" ${u.role_key === value ? 'selected' : ''}>${label}</option>`).join('')}
            ${roleOptions.some(([value]) => value === u.role_key) ? '' : `<option selected disabled>${escapeHtml(u.role)}</option>`}
          </select>`;
        const statusButton = `<button ${disabled} onclick="app.updateUser(${id}, { is_active: ${u.is_active ? 'false' : 'true'} })" class="px-2.5 py-1 rounded-lg text-[11px] font-bold disabled:opacity-60 ${u.is_active ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'}">${u.is_active ? 'Active' : 'Deactivated'}</button>`;
        return `<tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50">
          <td class="py-2 px-3">
            <button onclick="app.viewUserProfile(${id})" title="View profile" class="flex items-center gap-2.5 text-left font-semibold text-slate-800 dark:text-white hover:text-emerald-700 dark:hover:text-emerald-400">
              ${this.avatarThumb(u.id, u.avatar_version, u.name, 'w-9 h-9', 'letter')}
              <span><span data-no-translate>${escapeHtml(u.name)}</span>${u.is_self ? ' <span class="text-[10px] text-slate-400">(you)</span>' : ''}</span>
            </button>
          </td>
          <td class="py-3 px-3 font-mono">${escapeHtml(u.contact || '—')}</td>
          <td class="py-3 px-3">${roleSelect}</td>
          <td class="py-3 px-3 font-mono">${Number(u.scan_count)}</td>
          <td class="py-3 px-3 whitespace-nowrap text-slate-500">${escapeHtml(joined)}</td>
          <td class="py-3 px-3">${statusButton}</td>
          <td class="py-3 px-3">${u.is_self ? '<span class="text-[11px] text-slate-400">My Profile</span>' : `<button onclick="app.generateResetCode(${id})" ${u.is_active ? '' : 'disabled title="Activate the account first"'} class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 hover:bg-amber-200 disabled:opacity-50 whitespace-nowrap">Reset code</button>`}</td>
          <td class="py-3 px-3">${u.is_self ? '<span class="text-[11px] text-slate-400">—</span>' : `<button onclick="app.ui.openDeleteUserModal(${id})" aria-label="Delete ${escapeHtml(u.name)}" title="Delete account" class="p-1.5 rounded-lg text-rose-600 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-950"><i data-lucide="trash-2" class="w-4 h-4"></i></button>`}</td>
        </tr>`;
      }).join('');
      window.lucide?.createIcons();
    }
  
    selectRole(role) {
      this.store.selectedRole = role;
      ['consumer', 'pharmacist', 'manufacturer', 'regulator', 'admin'].forEach(r => {
        const btn = document.getElementById(`role-btn-${r}`);
        if (!btn) return;
        btn.className = r === role
          ? "p-2 rounded-xl border-2 border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 font-bold text-left"
          : "p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-left text-slate-600 dark:text-slate-400";
      });
  
      const container = document.getElementById('dynamic-role-fields');
      if (role === 'pharmacist') {
        container.innerHTML = `<input type="text" placeholder="Pharmacy Name & DGDA Drug License No." class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">`;
      } else if (role === 'manufacturer') {
        container.innerHTML = `<input type="text" placeholder="Company Name (e.g., Square, Beximco) & Auth Key" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">`;
      } else if (role === 'regulator') {
        container.innerHTML = `<input type="text" placeholder="Official DGDA Inspector Badge ID" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">`;
      } else if (role === 'admin') {
        container.innerHTML = `<input type="password" placeholder="System Administrator Master Token" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">`;
      } else {
        container.innerHTML = `<input type="text" placeholder="Full Name" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">`;
      }
    }
  
    updateAuthHeader() {
      const desktopSlot = document.getElementById('auth-header-slot');
      const mobileSlot = document.getElementById('mobile-auth-slot');
      const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      })[char]);
  
      if (this.store.currentUser) {
        const name = escapeHtml(this.store.currentUser.name);
        const role = escapeHtml(this.store.currentUser.role);
        const badgeHTML = `
          <div class="flex items-center gap-1 bg-emerald-50 dark:bg-slate-800 pl-1 pr-1 py-1 min-h-11 rounded-xl border border-emerald-300 dark:border-slate-700 text-sm">
            <button onclick="app.openProfile()" title="My Profile" aria-label="My Profile" class="flex items-center gap-2 min-h-9 pl-1.5 pr-2 rounded-lg hover:bg-emerald-100 dark:hover:bg-slate-700 transition-colors min-w-0">
              ${this.avatarThumb(this.store.currentUser.id, this.store.currentUser.avatar_version, this.store.currentUser.name)}
              <span class="font-bold text-slate-800 dark:text-white truncate max-w-[10rem]" data-no-translate>${name}</span>
              <span class="text-[11px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-200 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold">${role}</span>
            </button>
            <button onclick="app.logout()" class="ml-1 min-h-9 px-3 rounded-lg text-rose-600 font-bold hover:bg-rose-50 dark:hover:bg-rose-950/50">Log out</button>
          </div>
        `;
        desktopSlot.innerHTML = badgeHTML;
        mobileSlot.innerHTML = badgeHTML;
        window.lucide?.createIcons();
      } else {
        desktopSlot.innerHTML = `
          <button onclick="app.ui.openAuthModal('login')" class="min-h-11 text-sm font-semibold px-4 rounded-xl border border-emerald-600/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-800">Log In</button>
          <button onclick="app.ui.openAuthModal('register')" class="min-h-11 text-sm font-semibold px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm">Register</button>
        `;
        mobileSlot.innerHTML = `
          <button onclick="app.ui.openAuthModal('login'); app.ui.toggleMobileDrawer()" class="flex-1 min-h-12 rounded-xl border border-emerald-600/40 text-sm font-bold text-emerald-700 dark:text-emerald-400">Log In</button>
          <button onclick="app.ui.openAuthModal('register'); app.ui.toggleMobileDrawer()" class="flex-1 min-h-12 rounded-xl bg-emerald-600 text-white text-sm font-bold">Register</button>
        `;
      }
    }
  
    openReportModal() {
      if (!this.store.currentUser) {
        this.showToast('Sign in before submitting an incident report.', 'info');
        this.openAuthModal('login');
        return;
      }
      const error = document.getElementById('incident-form-error');
      error.classList.add('hidden');
      document.getElementById('report-modal').classList.remove('hidden');
    }
  
    closeReportModal() {
      document.getElementById('report-modal').classList.add('hidden');
    }
  
    showToast(message, type = 'success') {
      const toast = document.getElementById('toast');
      const toastMsg = document.getElementById('toast-msg');
      const toastTitle = document.getElementById('toast-title');
  
      toastMsg.innerText = message;
      const borderClass = type === 'error' ? 'border-rose-500' : (type === 'info' ? 'border-cyan-500' : 'border-emerald-500');
      toastTitle.innerText = type === 'error' ? 'Alert' : (type === 'info' ? 'Notice' : 'Success');
  
      toast.className = `fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-50 transform transition-all duration-300 sm:max-w-md bg-white dark:bg-slate-800 border-l-4 ${borderClass} rounded-xl p-4 shadow-2xl flex items-center gap-3`;
      toast.classList.remove('translate-y-28', 'opacity-0');
  
      setTimeout(() => {
        toast.classList.add('translate-y-28', 'opacity-0');
      }, 3500);
    }
  }
