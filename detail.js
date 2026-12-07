/* 详情页渲染与交互 */
(function () {
    const params = new URLSearchParams(window.location.search);
    const type = params.get('type') || 'overview';
    const id = params.get('id');
    const module = DETAIL_MODULES[type] || DETAIL_MODULES.overview;
    const items = Array.isArray(module.items) ? module.items : null;
    const item = items && id ? items.find(function (entry) { return entry.id === id; }) : null;

    const el = {
        breadcrumb: document.getElementById('detailBreadcrumb'),
        tag: document.getElementById('detailTag'),
        title: document.getElementById('detailTitle'),
        subtitle: document.getElementById('detailSubtitle'),
        intro: document.getElementById('detailIntro'),
        content: document.getElementById('detailContent'),
        aside: document.getElementById('detailAside')
    };

    function escapeHtml(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function moduleUrl(key) {
        return 'detail.html?type=' + encodeURIComponent(key);
    }

    function itemUrl(key, itemId) {
        return moduleUrl(key) + '&id=' + encodeURIComponent(itemId);
    }

    function factsHtml(facts) {
        if (!facts || !facts.length) return '';
        return '<div class="fact-list">' + facts.map(function (fact) {
            return '<div class="fact-item"><strong>' + escapeHtml(fact.label) + '</strong><span>' + escapeHtml(fact.value) + '</span></div>';
        }).join('') + '</div>';
    }

    function noteHtml(note) {
        if (!note) return '';
        return '<p class="detail-note" style="margin-top:22px;padding:14px 16px;background:#fff7e6;border-left:4px solid #e6a23c;border-radius:8px;font-size:14px;color:#7a5b1e;line-height:1.8;">' + escapeHtml(note) + '</p>';
    }

    function paragraphsHtml(paragraphs) {
        return (paragraphs || []).map(function (text) {
            return '<p>' + escapeHtml(text) + '</p>';
        }).join('');
    }

    function renderBreadcrumb() {
        let html = '<a href="index.html">首页</a>';
        if (item) {
            html += ' <span>/</span> <a href="' + moduleUrl(type) + '">' + escapeHtml(module.title) + '</a>';
            html += ' <span>/</span> <span>' + escapeHtml(item.title) + '</span>';
        } else {
            html += ' <span>/</span> <span>' + escapeHtml(module.title) + '</span>';
        }
        el.breadcrumb.innerHTML = html;
    }

    function renderHero() {
        renderBreadcrumb();
        el.tag.textContent = item ? (item.kicker || module.tag) : module.tag;
        el.title.textContent = item ? item.title : module.title;
        el.subtitle.textContent = item ? (item.summary || '') : (module.subtitle || '');
        el.intro.textContent = item ? '' : (module.intro || '');
        el.intro.style.display = item ? 'none' : '';
        document.title = (item ? item.title : module.title) + ' · 千阳苹果文化展示互动平台';
    }

    function renderCards(list) {
        return '<div class="detail-grid">' + list.map(function (entry) {
            const kicker = entry.kicker || entry.date || entry.season || '';
            return '<a class="detail-card" href="' + itemUrl(type, entry.id) + '">' +
                (entry.image ? '<img src="' + escapeHtml(entry.image) + '" alt="' + escapeHtml(entry.title) + '" loading="lazy">' : '') +
                '<span class="card-kicker">' + escapeHtml(kicker) + '</span>' +
                '<h3>' + escapeHtml(entry.title) + '</h3>' +
                '<p>' + escapeHtml(entry.summary || '') + '</p>' +
                '<span class="card-more">查看详情 →</span>' +
                '</a>';
        }).join('') + '</div>';
    }

    function renderCollection() {
        let html = '';
        if (module.intro) html += '<p class="detail-lead">' + escapeHtml(module.intro) + '</p>';
        html += renderCards(items);
        html += noteHtml(module.note);
        el.content.innerHTML = html;
    }

    function renderItem() {
        let html = '';
        if (item.image) {
            html += '<img class="detail-image" src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.title) + '">';
        }
        if (item.summary) html += '<p class="detail-lead">' + escapeHtml(item.summary) + '</p>';
        const meta = [item.date, item.season].filter(Boolean);
        if (meta.length) {
            html += '<div class="detail-meta">' + meta.map(function (text) {
                return '<span>' + escapeHtml(text) + '</span>';
            }).join('') + '</div>';
        }
        html += paragraphsHtml(item.body);
        html += factsHtml(item.facts);
        html += noteHtml(module.note);

        if (items.length > 1) {
            const related = items.filter(function (entry) { return entry.id !== item.id; }).slice(0, 3);
            html += '<section class="detail-related"><h2>相关阅读</h2>' + renderCards(related) + '</section>';
        }
        el.content.innerHTML = html;
    }

    function renderSections() {
        let html = '';
        if (module.intro) html += '<p class="detail-lead">' + escapeHtml(module.intro) + '</p>';
        (module.sections || []).forEach(function (section) {
            html += '<h2>' + escapeHtml(section.heading) + '</h2>';
            html += paragraphsHtml(section.paragraphs);
            html += factsHtml(section.facts);
        });
        html += noteHtml(module.note);
        el.content.innerHTML = html;
    }

    function renderAside() {
        const nav = DETAIL_ORDER.map(function (key) {
            const entry = DETAIL_MODULES[key];
            if (!entry) return '';
            return '<a href="' + moduleUrl(key) + '"' + (key === type ? ' class="active" aria-current="page"' : '') + '>' + escapeHtml(entry.title) + '</a>';
        }).join('');

        let html = '<div class="aside-card"><h3>模块导航</h3><div class="aside-links">' + nav + '</div></div>';

        if (item && items) {
            const siblings = items.map(function (entry) {
                return '<a href="' + itemUrl(type, entry.id) + '"' + (entry.id === item.id ? ' class="active" aria-current="page"' : '') + '>' + escapeHtml(entry.title) + '</a>';
            }).join('');
            html += '<div class="aside-card"><h3>' + escapeHtml(module.title) + '条目</h3><div class="aside-links">' + siblings + '</div></div>';
        }

        html += '<div class="aside-card aside-back"><a class="btn btn-primary" href="index.html">返回首页</a></div>';
        el.aside.innerHTML = html;
    }

    function renderNotFound() {
        el.content.innerHTML = '<div class="detail-empty"><h2>没有找到这个条目</h2><p>它可能已被移动或删除，请从模块列表重新进入。</p><p><a class="btn btn-primary" href="' + moduleUrl(type) + '">返回' + escapeHtml(module.title) + '</a></p></div>';
    }

    renderHero();
    if (items && id && !item) {
        renderNotFound();
    } else if (item) {
        renderItem();
    } else if (items) {
        renderCollection();
    } else if (module.sections) {
        renderSections();
    } else {
        renderNotFound();
    }
    renderAside();

    // 导航菜单
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.querySelector('.nav-menu');
    if (menuToggle && navMenu) {
        function toggleMenu() {
            const open = navMenu.classList.toggle('show');
            menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        }
        menuToggle.addEventListener('click', toggleMenu);
        menuToggle.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                toggleMenu();
            }
        });
        navMenu.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                navMenu.classList.remove('show');
                menuToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // 返回顶部
    const backToTop = document.getElementById('backToTop');
    if (backToTop) {
        window.addEventListener('scroll', function () {
            backToTop.classList.toggle('visible', window.scrollY > 300);
        });
        backToTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
})();
