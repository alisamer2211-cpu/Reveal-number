// MOCK DATABASE
const MOCK_DB = {
    "0501234567": { name: "أحمد محمد", type: "PERSONAL", score: 90, carrier: "STC", location: "الرياض" },
    "0559998888": { name: "خدمات بنكية - احتيال", type: "SPAM", score: 10, carrier: "Mobily", location: "غير معروف" },
    "0511112222": { name: "توصيل طلبات", type: "BUSINESS", score: 85, carrier: "Zain", location: "جدة" },
    "0590000000": { name: "شركات تسويق", type: "NUISANCE", score: 40, carrier: "STC", location: "الدمام" }
};

// DOM ELEMENTS
const views = {
    home: document.getElementById('view-home'),
    loading: document.getElementById('view-loading'),
    result: document.getElementById('view-result')
};

const inputs = {
    search: document.getElementById('search-input'),
    btn: document.getElementById('search-btn')
};

const resultUI = {
    avatar: document.getElementById('res-avatar'),
    name: document.getElementById('res-name'),
    number: document.getElementById('res-number'),
    tags: document.getElementById('res-tags'),
    meter: document.getElementById('res-meter'),
    statusText: document.getElementById('res-status-text'),
    whatsappLink: document.getElementById('act-whatsapp'),
    callLink: document.getElementById('act-call')
};

const historyList = document.getElementById('history-list');

// APP STATE
let currentSearch = "";

// INIT
document.addEventListener('DOMContentLoaded', () => {
    loadHistory();
    setupListeners();
});

function setupListeners() {
    inputs.btn.addEventListener('click', handleSearch);
    inputs.search.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });

    document.getElementById('back-btn').addEventListener('click', () => {
        switchView('home');
        inputs.search.value = '';
        inputs.search.focus();
    });

    // Modal Logic
    const modal = document.getElementById('add-modal');
    document.getElementById('fab-add').addEventListener('click', () => {
        document.getElementById('new-num').value = inputs.search.value;
        modal.classList.remove('hidden');
    });

    document.getElementById('btn-cancel-add').addEventListener('click', () => {
        modal.classList.add('hidden');
    });

    document.getElementById('btn-confirm-add').addEventListener('click', () => {
        const num = document.getElementById('new-num').value;
        const name = document.getElementById('new-name').value;
        if (num && name) {
            addToCustomDB(num, name);
            modal.classList.add('hidden');
            showToast("تم إضافة الرقم للقاعدة! ✅");
        }
    });

    document.getElementById('act-save').addEventListener('click', () => {
        showToast("تم حفظ الرقم في جهات الاتصال (محاكاة)");
    });

    document.getElementById('act-report').addEventListener('click', () => {
        showToast("تم الإبلاغ عن الرقم بنجاح");
    });
}

function handleSearch() {
    const rawValue = inputs.search.value;
    if (!rawValue) return;

    // Normalize: Remove spaces, dashes
    const cleanNumber = rawValue.replace(/[\s-]/g, '');
    currentSearch = cleanNumber;

    switchView('loading');

    setTimeout(() => {
        // PRIORITY 1: Check Custom User DB
        const customEntry = getFromCustomDB(cleanNumber);

        let data;
        if (customEntry) {
            data = customEntry;
        } else {
            // PRIORITY 2: Mock DB or Algorithm
            data = MOCK_DB[cleanNumber] || generateUnknown(cleanNumber);
        }

        // WhatsApp Logic (Simulated Check)
        data.hasWhatsapp = true;

        displayResult(data, cleanNumber);
        saveToHistory(cleanNumber, data.name);
        switchView('result');
    }, 1500);
}

// CUSTOM DB FUNCTIONS
function addToCustomDB(number, name) {
    const db = JSON.parse(localStorage.getItem('custom_db') || '{}');
    const cleanNum = number.replace(/[\s-]/g, '');
    db[cleanNum] = {
        name: name,
        type: "PERSONAL",
        score: 100,
        carrier: "User Verified",
        location: "مضاف يدوياً",
        hasWhatsapp: true
    };
    localStorage.setItem('custom_db', JSON.stringify(db));
}

function getFromCustomDB(number) {
    const db = JSON.parse(localStorage.getItem('custom_db') || '{}');
    return db[number];
}

function displayResult(data, number) {
    resultUI.name.textContent = data.name;
    resultUI.number.textContent = number;
    resultUI.avatar.textContent = data.name.charAt(0);

    // Tags
    resultUI.tags.innerHTML = '';

    // WhatsApp Badge
    if (data.hasWhatsapp) {
        const waTag = document.createElement('span');
        waTag.className = 'tag safe'; // Green border
        waTag.textContent = '💬 واتساب متاح';
        resultUI.tags.appendChild(waTag);
    }

    const tag = document.createElement('span');
    tag.className = 'tag';

    // Status Logic
    if (data.score >= 90) {
        tag.classList.add('safe');
        tag.textContent = '✔️ موثوق';
        resultUI.statusText.textContent = "رقم آمن";
        resultUI.statusText.style.color = "var(--safe)";
        resultUI.meter.style.background = "var(--safe)";
        resultUI.meter.style.width = data.score + "%";
    } else if (data.score < 50) {
        tag.classList.add('danger');
        tag.textContent = '⛔ خطر';
        resultUI.statusText.textContent = "احتمالية احتيال";
        resultUI.statusText.style.color = "var(--danger)";
        resultUI.meter.style.background = "var(--danger)";
        resultUI.meter.style.width = data.score + "%";
    } else {
        tag.textContent = '⚠️ غير معروف';
        resultUI.statusText.textContent = "غير مؤكد";
        resultUI.statusText.style.color = "var(--text-muted)";
        resultUI.meter.style.background = "orange";
        resultUI.meter.style.width = data.score + "%";
    }
    resultUI.tags.appendChild(tag);

    // Add carrier tag
    const carrierTag = document.createElement('span');
    carrierTag.className = 'tag';
    carrierTag.textContent = data.carrier;
    resultUI.tags.appendChild(carrierTag);

    // Links
    resultUI.callLink.href = `tel:${number}`;
    resultUI.whatsappLink.href = `https://wa.me/${number.replace(/^0/, '966')}`; // Assuming SA
}

// ALGORITHMIC MOCK DATABASE
function generateUnknown(number) {
    // Deterministic random based on phone number
    let hash = 0;
    for (let i = 0; i < number.length; i++) {
        hash = ((hash << 5) - hash) + number.charCodeAt(i);
        hash |= 0;
    }
    const seed = Math.abs(hash);

    const firstNames = ["محمد", "أحمد", "فهد", "سعد", "خالد", "عبدالله", "سلطان", "فيصل", "علي", "عمر", "ياسر", "نواف", "تركي"];
    const lastNames = ["العتيبي", "القحطاني", "الشمري", "الدوسري", "المالكي", "الحربي", "الزهراني", "الغامدي", "العسيري", "السبيعي"];
    const carriers = ["STC", "Mobily", "Zain", "Virgin", "Salam"];

    // Pick name based on seed
    const firstName = firstNames[seed % firstNames.length];
    const lastName = lastNames[(seed * 2) % lastNames.length];
    const city = "السعودية";
    const carrier = carriers[seed % carriers.length];

    // Determine Risk (20% chance of spam)
    const riskRoll = (seed % 100);
    let type, score, name;

    if (riskRoll < 15) {
        type = "SPAM";
        score = 10 + (seed % 20); // 10-30
        const spamNames = ["تسويق عقاري", "مندوب بنك", "عروض استثمار", "احتيال مالي", "شركة تداول"];
        name = spamNames[seed % spamNames.length];
    } else if (riskRoll < 25) {
        type = "BUSINESS";
        score = 70 + (seed % 20); // 70-90
        name = "مؤسسة " + firstName + " التجارية";
    } else {
        type = "PERSONAL";
        score = 85 + (seed % 15); // 85-100
        name = firstName + " " + lastName;
    }

    return {
        name: name,
        type: type,
        score: score,
        carrier: carrier,
        location: city
    };
}

// STORAGE
function saveToHistory(number, name) {
    let history = JSON.parse(localStorage.getItem('caller_history') || '[]');
    // Remove if exists to push to top
    history = history.filter(item => item.number !== number);
    history.unshift({ number, name, date: new Date().toLocaleTimeString('ar-SA') });

    if (history.length > 5) history.pop(); // Keep last 5

    localStorage.setItem('caller_history', JSON.stringify(history));
    loadHistory();
}

function loadHistory() {
    const history = JSON.parse(localStorage.getItem('caller_history') || '[]');
    historyList.innerHTML = '';

    if (history.length === 0) {
        historyList.innerHTML = '<li class="empty-state">لا يوجد بحث سابق</li>';
        return;
    }

    history.forEach(item => {
        const li = document.createElement('li');
        li.className = 'history-item';
        li.innerHTML = `
            <div class="history-info">
                <span class="h-number">${item.number}</span>
                <span class="h-time">${item.name}</span>
            </div>
            <div style="font-size:1.2rem; opacity:0.5">🔍</div>
        `;
        li.addEventListener('click', () => {
            inputs.search.value = item.number;
            handleSearch();
        });
        historyList.appendChild(li);
    });
}

// UTILS
function switchView(viewName) {
    Object.values(views).forEach(el => el.classList.remove('active'));
    views[viewName].classList.add('active');
}

function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    setTimeout(() => t.classList.add('hidden'), 3000);
}
