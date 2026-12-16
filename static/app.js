const $ = id => document.getElementById(id);

const I18N = {
    en: {
        welcome: 'Welcome',
        live: 'Live',
        reconnecting: 'Reconnecting...',
        joinBoard: 'Join board',
        retry: 'Retry',
        modalTitle: 'Join the board',
        lblName: 'Display name',
        namePlaceholder: 'e.g. Alex',
        cancel: 'Cancel',
        join: 'Join',
        leave: 'Leave board',
        statusMsgPlaceholder: 'status message...',
        empty: 'No team members on the board yet. Click "Join board" to check in.',
        errEmptyName: 'Please enter your display name.',
        errLoad: 'Failed to load board members.',
        statuses: { available: 'available', busy: 'busy', away: 'away', meeting: 'meeting', offline: 'offline' }
    },
    uk: {
        welcome: 'Вітаю',
        live: 'На зв’язку',
        reconnecting: 'Перепідключення...',
        joinBoard: 'Приєднатися',
        retry: 'Повторити',
        modalTitle: 'Долучитися до дошки',
        lblName: 'Ваше ім’я',
        namePlaceholder: 'Наприклад, Олексій',
        cancel: 'Скасувати',
        join: 'Увійти',
        leave: 'Вийти з дошки',
        statusMsgPlaceholder: 'коментар до статусу...',
        empty: 'На дошці ще немає учасників. Натисніть «Приєднатися», щоб додати свій статус.',
        errEmptyName: 'Введіть ваше ім’я.',
        errLoad: 'Не вдалося завантажити список учасників.',
        statuses: { available: 'вільний', busy: 'зайнятий', away: 'відійшов', meeting: 'на зустрічі', offline: 'офлайн' }
    }
};

const ICONS = {
    user: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 14.5-4 16 0"/></svg>',
    code: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m8 6-6 6 6 6M16 6l6 6-6 6"/></svg>',
    terminal: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m4 17 6-5-6-5M12 19h8"/></svg>',
    layers: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    compass: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>'
};

let lang = 'en';
try {
    const saved = localStorage.getItem('pingboard_lang');
    lang = saved === 'uk' ? 'uk' : 'en';
} catch {}

let myId = null;
try {
    const savedId = localStorage.getItem('pingboard_member_id');
    if (savedId) myId = Number(savedId);
} catch {}

let selectedIcon = 'user';
let sseOnline = true;

function escapeHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

function showError(msg) {
    $('errorText').textContent = msg;
    $('errorBanner').classList.remove('hidden');
}

function hideError() {
    $('errorBanner').classList.add('hidden');
}

async function api(url, opts = {}) {
    const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json' },
        ...opts
    });
    if (!res.ok) {
        let detail = `HTTP ${res.status}`;
        try {
            const body = await res.json();
            if (body && body.detail) detail = body.detail;
        } catch {}
        throw new Error(detail);
    }
    if (res.status === 204) return null;
    return res.json();
}

function applyLocale() {
    const t = I18N[lang];
    document.documentElement.lang = lang;
    $('langBtn').textContent = lang === 'uk' ? 'UA' : 'EN';
    $('joinBtn').textContent = t.joinBoard;
    $('retryBtn').textContent = t.retry;
    $('modalTitle').textContent = t.modalTitle;
    $('lblName').textContent = t.lblName;
    $('nameInput').placeholder = t.namePlaceholder;
    $('cancelJoin').textContent = t.cancel;
    $('confirmJoin').textContent = t.join;
    $('sseStatus').textContent = sseOnline ? t.live : t.reconnecting;
}

function renderAvatar(avatar, name) {
    if (ICONS[avatar]) return ICONS[avatar];
    const initials = String(name || '?').trim().slice(0, 2).toUpperCase();
    return `<span>${escapeHtml(initials)}</span>`;
}

async function loadBoard(showSkeleton = false) {
    const board = $('board');
    if (showSkeleton) {
        board.innerHTML = '<div class="skeleton-card"></div>';
    }
    try {
        const members = await api('/api/members');
        hideError();
        board.innerHTML = '';
        const t = I18N[lang];

        if (!members.length) {
            board.innerHTML = `<div class="empty-state">${escapeHtml(t.empty)}</div>`;
            return;
        }

        const statuses = ['available', 'busy', 'away', 'meeting', 'offline'];
        members.forEach(m => {
            const card = document.createElement('div');
            card.className = 'member-card';
            card.id = `member-${m.id}`;

            const isMe = m.id === myId;
            let controlsHtml = '';
            if (isMe) {
                controlsHtml = `
                    <div class="status-controls">
                        ${statuses.map(s =>
                            `<button type="button" class="${m.status === s ? 'active' : ''}" onclick="setStatus(${m.id}, '${s}')">${escapeHtml(t.statuses[s] || s)}</button>`
                        ).join('')}
                    </div>
                    <input class="msg-input" placeholder="${escapeHtml(t.statusMsgPlaceholder)}" value="${escapeHtml(m.message || '')}"
                        onchange="setMessage(${m.id}, this.value)">
                    <button type="button" class="leave-btn" onclick="leaveBoard(${m.id})">${escapeHtml(t.leave)}</button>
                `;
            }

            const time = m.updated_at ? new Date(m.updated_at).toLocaleTimeString(lang === 'uk' ? 'uk-UA' : 'en-US') : '';
            card.innerHTML = `
                <div class="avatar-badge">${renderAvatar(m.avatar, m.name)}</div>
                <div class="name">${escapeHtml(m.name)}</div>
                <span class="status-badge status-${escapeHtml(m.status)}">${escapeHtml(t.statuses[m.status] || m.status)}</span>
                ${m.message ? `<div class="message">${escapeHtml(m.message)}</div>` : ''}
                <div class="updated-time">${escapeHtml(time)}</div>
                ${controlsHtml}
            `;
            board.appendChild(card);
        });
    } catch (err) {
        showError(`${I18N[lang].errLoad} (${err.message})`);
    }
}

async function setStatus(id, status) {
    try {
        const msgInput = document.querySelector(`#member-${id} .msg-input`);
        const message = msgInput ? msgInput.value : '';
        await api(`/api/members/${id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status, message })
        });
        await loadBoard();
    } catch (err) {
        showError(err.message);
    }
}

async function setMessage(id, message) {
    try {
        const card = document.querySelector(`#member-${id}`);
        const activeBtn = card.querySelector('.status-controls button.active');
        const status = activeBtn ? activeBtn.getAttribute('onclick').match(/'([^']+)'\)$/)?.[1] || 'available' : 'available';
        await api(`/api/members/${id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status, message })
        });
    } catch (err) {
        showError(err.message);
    }
}

async function leaveBoard(id) {
    try {
        await api(`/api/members/${id}`, { method: 'DELETE' });
        if (myId === id) {
            myId = null;
            try { localStorage.removeItem('pingboard_member_id'); } catch {}
        }
        await loadBoard();
    } catch (err) {
        showError(err.message);
    }
}

function connectSSE() {
    const source = new EventSource('/api/events');
    source.onopen = () => {
        sseOnline = true;
        $('sseDot').classList.remove('offline');
        $('sseStatus').textContent = I18N[lang].live;
    };
    source.onmessage = () => loadBoard();
    source.onerror = () => {
        sseOnline = false;
        $('sseDot').classList.add('offline');
        $('sseStatus').textContent = I18N[lang].reconnecting;
        source.close();
        setTimeout(connectSSE, 3000);
    };
}

function initSplash() {
    const splash = $('splash');
    const wordEl = $('splashWord');
    if (!splash || !wordEl) return;
    if (sessionStorage.getItem('pingboard_splash_seen')) return;
    sessionStorage.setItem('pingboard_splash_seen', '1');
    const word = I18N[lang].welcome;
    wordEl.innerHTML = [...word].map((ch, i) => `<span style="animation-delay:${i * 75}ms">${escapeHtml(ch)}</span>`).join('');
    splash.classList.remove('hidden');
    const dismiss = () => {
        splash.classList.add('hidden');
        document.removeEventListener('keydown', onKey);
    };
    const onKey = e => { if (e.key === 'Escape') dismiss(); };
    splash.addEventListener('click', dismiss, { once: true });
    document.addEventListener('keydown', onKey);
    setTimeout(dismiss, 2100);
}

$('langBtn').onclick = () => {
    lang = lang === 'en' ? 'uk' : 'en';
    try { localStorage.setItem('pingboard_lang', lang); } catch {}
    applyLocale();
    loadBoard();
};

$('themeBtn').onclick = () => {
    const cur = document.documentElement.getAttribute('data-theme') || 'light';
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('pingboard_theme', next); } catch {}
};

$('retryBtn').onclick = () => loadBoard(true);
$('joinBtn').onclick = () => {
    $('formError').classList.add('hidden');
    $('joinModal').classList.remove('hidden');
    $('nameInput').focus();
};
$('cancelJoin').onclick = () => $('joinModal').classList.add('hidden');

document.querySelectorAll('.icon-opt').forEach(el => {
    el.onclick = () => {
        document.querySelectorAll('.icon-opt').forEach(e => e.classList.remove('selected'));
        el.classList.add('selected');
        selectedIcon = el.dataset.icon;
    };
});

$('confirmJoin').onclick = async () => {
    const name = $('nameInput').value.trim();
    const formError = $('formError');
    if (!name) {
        formError.textContent = I18N[lang].errEmptyName;
        formError.classList.remove('hidden');
        return;
    }
    formError.classList.add('hidden');
    $('confirmJoin').disabled = true;
    try {
        const member = await api('/api/members', {
            method: 'POST',
            body: JSON.stringify({ name, avatar: selectedIcon })
        });
        myId = member.id;
        try { localStorage.setItem('pingboard_member_id', String(myId)); } catch {}
        $('joinModal').classList.add('hidden');
        $('nameInput').value = '';
        await loadBoard();
    } catch (err) {
        formError.textContent = err.message;
        formError.classList.remove('hidden');
    } finally {
        $('confirmJoin').disabled = false;
    }
};

applyLocale();
initSplash();
loadBoard(true);
connectSSE();
