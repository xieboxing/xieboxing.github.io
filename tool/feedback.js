/**
 * 站点通用「联系方式 / 功能需求 / 优化建议」底部模块与联系弹框
 *
 * 引入方式（置于 i18n.js 之后、</body> 之前）：
 *   <script src="feedback.js"></script>
 * 可选：在页面任意位置放置挂载点 <div data-site-feedback></div> 指定渲染位置；
 * 未放置时会按常见容器结构自动插入到页面底部。
 * 可选：在 <body> 上设置 data-sf-theme="dark" 强制使用深色样式。
 */
(function () {
    'use strict';

    if (window.__siteFeedbackLoaded) return;
    window.__siteFeedbackLoaded = true;

    var EMAIL = 'a513567678@gmail.com';

    // 文案：[简体中文, 繁體中文, English]
    var TEXTS = {
        sectionAria: ['联系方式、功能需求与优化建议', '聯繫方式、功能需求與優化建議', 'Contact, feature requests, and suggestions'],
        title: ['有想法？欢迎联系我', '有想法？歡迎聯繫我', 'Have an idea? Get in touch'],
        subtitle: ['联系方式 · 功能需求 · 优化建议', '聯繫方式 · 功能需求 · 優化建議', 'Contact · Feature requests · Suggestions'],
        contactTitle: ['联系方式', '聯繫方式', 'Contact Me'],
        contactDesc: ['合作咨询、问题反馈或任何想说的话', '合作諮詢、問題回饋或任何想說的話', 'Questions, feedback, or collaboration'],
        missingTitle: ['找不到对应的功能？', '找不到對應的功能？', "Can't find a tool?"],
        missingDesc: ['告诉我你需要什么工具，我来帮你加上', '告訴我你需要什麼工具，我來幫你加上', "Tell me what tool you need and I'll add it"],
        suggestTitle: ['提出建议', '提出建議', 'Share a Suggestion'],
        suggestDesc: ['任何优化想法都欢迎告诉我', '任何優化想法都歡迎告訴我', 'Any idea to make these tools better'],
        modalTitle: ['联系我', '聯繫我', 'Get in Touch'],
        modalIntro: [
            '如果需要新增什么功能，或者对工具有任何优化建议，都可以通过这个邮箱找我：',
            '如果需要新增什麼功能，或者對工具有任何優化建議，都可以透過這個信箱找我：',
            "If you'd like a new tool or have any suggestions for improvement, feel free to contact me at this email:"
        ],
        copy: ['复制邮箱', '複製信箱', 'Copy Email'],
        copied: ['已复制邮箱', '已複製信箱', 'Email copied'],
        copyFail: ['复制失败，请手动选择邮箱地址', '複製失敗，請手動選取信箱地址', 'Copy failed — please select the email manually'],
        send: ['发送邮件', '寄送郵件', 'Send Email'],
        close: ['关闭', '關閉', 'Close'],
        tip: ['我会尽快回复，感谢你的反馈！', '我會盡快回覆，感謝你的回饋！', "I'll reply as soon as I can. Thanks for your feedback!"],
        subject: ['工具功能建议与反馈', '工具功能建議與回饋', 'Tool feedback & suggestions']
    };

    var ICONS = {
        mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2.5"></rect><path d="M3.5 7l8.5 6 8.5-6"></path></svg>',
        search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="6.5"></circle><path d="M16 16l4.5 4.5"></path><path d="M8.5 11h5"></path><path d="M11 8.5v5"></path></svg>',
        bulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9 18h6"></path><path d="M10 21h4"></path><path d="M12 3a6 6 0 0 0-3.7 10.7c.6.5 1 1.2 1.2 2h5c.2-.8.6-1.5 1.2-2A6 6 0 0 0 12 3z"></path></svg>',
        close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12"></path><path d="M18 6L6 18"></path></svg>',
        copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"></path></svg>',
        send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M21 3L10.5 13.5"></path><path d="M21 3l-6.5 18-4-7.5L3 9.5 21 3z"></path></svg>',
        arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14"></path><path d="M13 6l6 6-6 6"></path></svg>'
    };

    var STYLE_ID = 'site-feedback-style';
    var CSS = [
        '#site-feedback,#sf-modal,#site-feedback *,#sf-modal *{box-sizing:border-box;}',
        '#site-feedback{position:relative;z-index:0;width:100%;max-width:1100px;margin:26px auto 0;padding:20px 22px 22px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Microsoft YaHei","PingFang SC",sans-serif;font-size:14px;line-height:1.5;text-align:center;color:#1f2937;background:linear-gradient(135deg,#f4fbf5 0%,#ffffff 55%,#f1f7fd 100%);border:1px solid #d7ead9;border-radius:14px;box-shadow:0 4px 16px rgba(15,23,42,.05);-webkit-font-smoothing:antialiased;}',
        '#site-feedback.sf-outside{width:calc(100% - 32px);max-width:1160px;}',
        '#site-feedback[data-theme="dark"]{background:linear-gradient(135deg,rgba(15,23,42,.72),rgba(15,23,42,.42));border-color:rgba(6,182,212,.18);box-shadow:none;color:#e2e8f0;}',
        '#site-feedback .sf-title{display:flex;align-items:center;justify-content:center;gap:8px;margin:0;padding:0;font-size:1.08rem;font-weight:700;line-height:1.4;color:#1f2937;border:none;background:none;}',
        '#site-feedback[data-theme="dark"] .sf-title{color:#f8fafc;}',
        '#site-feedback .sf-title svg{width:18px;height:18px;color:#2e7d32;flex:none;}',
        '#site-feedback[data-theme="dark"] .sf-title svg{color:#22d3ee;}',
        '#site-feedback .sf-sub{margin:5px 0 0;padding:0;font-size:.8rem;color:#64748b;line-height:1.5;}',
        '#site-feedback[data-theme="dark"] .sf-sub{color:#94a3b8;}',
        '#site-feedback .sf-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:14px;}',
        '#site-feedback.sf-compact .sf-cards{grid-template-columns:1fr;}',
        '#site-feedback .sf-card{display:flex;align-items:center;gap:11px;width:100%;min-width:0;margin:0;padding:12px 13px;font-family:inherit;font-size:13px;font-weight:400;line-height:1.4;text-align:left;text-transform:none;letter-spacing:normal;color:#1f2937;background:#fff;border:1px solid #dfe9e0;border-radius:11px;box-shadow:0 1px 3px rgba(15,23,42,.04);cursor:pointer;transition:border-color .18s ease,box-shadow .18s ease,transform .18s ease,background-color .18s ease;-webkit-appearance:none;appearance:none;}',
        '#site-feedback .sf-card:hover{border-color:#4CAF50;box-shadow:0 6px 16px rgba(76,175,80,.16);transform:translateY(-2px);}',
        '#site-feedback .sf-card:focus-visible{outline:2px solid #4CAF50;outline-offset:2px;}',
        '#site-feedback .sf-card:active{transform:translateY(0);}',
        '#site-feedback .sf-icon{display:flex;align-items:center;justify-content:center;width:34px;height:34px;flex:none;border-radius:9px;background:#e8f5e9;color:#2e7d32;transition:background-color .18s ease,color .18s ease;}',
        '#site-feedback .sf-icon svg{width:18px;height:18px;display:block;}',
        '#site-feedback .sf-card:hover .sf-icon{background:#2e7d32;color:#fff;}',
        '#site-feedback .sf-card-text{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1;}',
        '#site-feedback .sf-card-title{display:block;font-size:.86rem;font-weight:700;color:#1f2937;line-height:1.4;}',
        '#site-feedback .sf-card-desc{display:block;font-size:.75rem;font-weight:400;color:#64748b;line-height:1.45;}',
        '#site-feedback .sf-card-arrow{display:flex;align-items:center;flex:none;color:#94a3b8;transition:color .18s ease,transform .18s ease;}',
        '#site-feedback .sf-card-arrow svg{width:15px;height:15px;display:block;}',
        '#site-feedback .sf-card:hover .sf-card-arrow{color:#2e7d32;transform:translateX(2px);}',
        '#site-feedback[data-theme="dark"] .sf-card{background:rgba(30,41,59,.72);border-color:rgba(148,163,184,.18);color:#e2e8f0;box-shadow:none;}',
        '#site-feedback[data-theme="dark"] .sf-card:hover{background:rgba(30,41,59,.96);border-color:#22d3ee;box-shadow:0 8px 22px rgba(6,182,212,.14);}',
        '#site-feedback[data-theme="dark"] .sf-icon{background:rgba(34,211,238,.12);color:#22d3ee;}',
        '#site-feedback[data-theme="dark"] .sf-card:hover .sf-icon{background:#22d3ee;color:#0f172a;}',
        '#site-feedback[data-theme="dark"] .sf-card-title{color:#f1f5f9;}',
        '#site-feedback[data-theme="dark"] .sf-card-desc{color:#94a3b8;}',
        '#site-feedback[data-theme="dark"] .sf-card-arrow{color:#64748b;}',
        '#site-feedback[data-theme="dark"] .sf-card:hover .sf-card-arrow{color:#22d3ee;}',
        'body.sf-calc-host{flex-direction:column !important;align-items:center !important;}',
        'body.sf-calc-host>#site-feedback.sf-outside{width:100%;max-width:520px;margin:20px auto 0;}',
        'body.sf-fullscreen-host{overflow-y:auto !important;}',
        'html.sf-modal-lock,body.sf-modal-lock{overflow:hidden !important;}',
        '#sf-modal{position:fixed;top:0;right:0;bottom:0;left:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(15,23,42,.56);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Microsoft YaHei","PingFang SC",sans-serif;line-height:1.5;animation:sfOverlayIn .16s ease-out;}',
        '#sf-modal[hidden]{display:none !important;}',
        '#sf-modal .sf-dialog{position:relative;width:100%;max-width:440px;max-height:calc(100vh - 40px);overflow-y:auto;padding:28px 24px 22px;text-align:center;background:#fff;border-radius:16px;box-shadow:0 24px 60px rgba(15,23,42,.28),0 4px 14px rgba(15,23,42,.12);color:#1f2937;animation:sfDialogIn .2s cubic-bezier(.2,.8,.3,1.05);}',
        '#sf-modal .sf-close{position:absolute;top:10px;right:10px;display:flex;align-items:center;justify-content:center;width:32px;height:32px;margin:0;padding:0;background:transparent;border:none;border-radius:50%;color:#94a3b8;cursor:pointer;transition:background-color .15s ease,color .15s ease;-webkit-appearance:none;appearance:none;}',
        '#sf-modal .sf-close:hover{background:#f1f5f9;color:#334155;}',
        '#sf-modal .sf-close:focus-visible{outline:2px solid #4CAF50;outline-offset:2px;}',
        '#sf-modal .sf-close svg{width:18px;height:18px;display:block;}',
        '#sf-modal .sf-dialog-icon{display:flex;align-items:center;justify-content:center;width:52px;height:52px;margin:0 auto 12px;border-radius:50%;background:linear-gradient(135deg,#e8f5e9,#dff2e1);color:#2e7d32;box-shadow:inset 0 0 0 1px rgba(76,175,80,.18);}',
        '#sf-modal .sf-dialog-icon svg{width:25px;height:25px;display:block;}',
        '#sf-modal .sf-dialog-title{margin:0 0 8px;padding:0;font-size:1.18rem;font-weight:700;line-height:1.4;color:#0f172a;}',
        '#sf-modal .sf-dialog-text{margin:0 0 14px;padding:0;font-size:.86rem;line-height:1.7;color:#475569;}',
        '#sf-modal .sf-email-box{display:flex;align-items:center;justify-content:center;gap:8px;margin:0 0 16px;padding:12px 14px;background:#f8fafc;border:1px solid #d9e6da;border-radius:10px;color:#1f2937;font-family:Consolas,Monaco,"SFMono-Regular",Menlo,monospace;font-size:1rem;font-weight:700;letter-spacing:.2px;word-break:break-all;user-select:all;-webkit-user-select:all;cursor:text;}',
        '#sf-modal .sf-email-box svg{width:17px;height:17px;flex:none;color:#2e7d32;user-select:none;-webkit-user-select:none;}',
        '#sf-modal .sf-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;}',
        '#sf-modal .sf-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;flex:1 1 140px;min-width:0;height:42px;margin:0;padding:0 16px;font-family:inherit;font-size:.85rem;font-weight:600;line-height:1;text-decoration:none;text-transform:none;letter-spacing:normal;border-radius:9px;cursor:pointer;transition:background-color .16s ease,border-color .16s ease,box-shadow .16s ease,transform .12s ease;-webkit-appearance:none;appearance:none;}',
        '#sf-modal .sf-btn svg{width:16px;height:16px;flex:none;display:block;}',
        '#sf-modal .sf-btn:focus-visible{outline:2px solid #4CAF50;outline-offset:2px;}',
        '#sf-modal .sf-btn:active{transform:translateY(1px);}',
        '#sf-modal .sf-btn-primary{background:#2e7d32;border:1px solid #2e7d32;color:#fff;box-shadow:0 3px 10px rgba(46,125,50,.22);}',
        '#sf-modal .sf-btn-primary:hover{background:#256428;border-color:#256428;color:#fff;}',
        '#sf-modal .sf-btn-secondary{background:#fff;border:1px solid #cbd5e1;color:#334155;}',
        '#sf-modal .sf-btn-secondary:hover{background:#f1f8f1;border-color:#4CAF50;color:#2e7d32;}',
        '#sf-modal .sf-copy-status{min-height:18px;margin:10px 0 0;padding:0;font-size:.78rem;line-height:1.5;color:#2e7d32;}',
        '#sf-modal .sf-copy-status.sf-error{color:#dc2626;}',
        '#sf-modal .sf-tip{margin:8px 0 0;padding:0;font-size:.76rem;line-height:1.6;color:#94a3b8;}',
        '@keyframes sfOverlayIn{from{opacity:0;}to{opacity:1;}}',
        '@keyframes sfDialogIn{from{opacity:0;transform:translateY(10px) scale(.97);}to{opacity:1;transform:translateY(0) scale(1);}}',
        '@media (max-width:760px){#site-feedback{margin-top:20px;padding:16px 14px 16px;border-radius:12px;}#site-feedback.sf-outside{width:calc(100% - 24px);}#site-feedback .sf-cards{grid-template-columns:1fr;gap:9px;margin-top:12px;}#site-feedback .sf-card{padding:10px 11px;}#site-feedback .sf-icon{width:32px;height:32px;}#site-feedback .sf-title{font-size:1rem;}#sf-modal{padding:14px;}#sf-modal .sf-dialog{padding:24px 18px 18px;}#sf-modal .sf-email-box{font-size:.9rem;padding:11px 10px;}}',
        '@media (prefers-reduced-motion:reduce){#site-feedback .sf-card,#sf-modal,#sf-modal .sf-dialog{animation:none !important;transition:none !important;}}'
    ].join('\n');

    function injectStyle() {
        if (document.getElementById(STYLE_ID)) return;
        var style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = CSS;
        (document.head || document.documentElement).appendChild(style);
    }

    function currentLang() {
        if (window.ToolI18n && typeof window.ToolI18n.getLang === 'function') {
            return window.ToolI18n.getLang();
        }
        return 'zh-CN';
    }

    function t(key) {
        var lang = currentLang();
        var idx = lang === 'en' ? 2 : (lang === 'zh-TW' ? 1 : 0);
        var row = TEXTS[key];
        return row ? (row[idx] || row[0]) : key;
    }

    function findHost() {
        var explicit = document.querySelector('[data-site-feedback]');
        if (explicit) {
            return {
                append: explicit,
                compact: explicit.hasAttribute('data-compact'),
                theme: explicit.getAttribute('data-theme'),
                explicitMount: true
            };
        }
        var calc = document.querySelector('main.calculator');
        if (calc) {
            document.body.classList.add('sf-calc-host');
            return { after: calc, outside: true, compact: true };
        }
        var bodyMain = document.querySelector('body > main:not(.wrap)');
        if (bodyMain && !document.querySelector('.container, .tool-container')) {
            document.body.classList.add('sf-fullscreen-host');
            return { after: bodyMain, outside: true };
        }
        var cont = document.querySelector('.tool-container') || document.querySelector('.container');
        if (cont) {
            var cs = window.getComputedStyle ? window.getComputedStyle(cont) : null;
            var disp = cs ? cs.display : '';
            if (disp === 'grid' || (disp.indexOf('flex') !== -1 && cs.flexDirection !== 'column')) {
                return { after: cont, outside: true };
            }
            var foot = cont.querySelector('footer');
            if (foot && foot.parentNode === cont) {
                return { before: foot, host: cont };
            }
            return { append: cont };
        }
        var mc = document.querySelector('.main-container');
        if (mc) return { after: mc, outside: true };
        var tw = document.querySelector('body > .max-w-7xl');
        if (tw) return { after: tw, outside: true };
        var wrap = document.querySelector('.wrap');
        if (wrap) return { append: wrap, compact: true };
        var footer = document.querySelector('footer');
        if (footer && footer.parentNode) return { before: footer, host: footer.parentNode };
        return { append: document.body, outside: true };
    }

    function buildSectionHtml() {
        return '' +
            '<div class="sf-head">' +
                '<h2 class="sf-title">' + ICONS.mail + '<span data-sf-text="title"></span></h2>' +
                '<p class="sf-sub" data-sf-text="subtitle"></p>' +
            '</div>' +
            '<div class="sf-cards">' +
                '<button type="button" class="sf-card" data-sf-open>' +
                    '<span class="sf-icon">' + ICONS.mail + '</span>' +
                    '<span class="sf-card-text">' +
                        '<span class="sf-card-title" data-sf-text="contactTitle"></span>' +
                        '<span class="sf-card-desc" data-sf-text="contactDesc"></span>' +
                    '</span>' +
                    '<span class="sf-card-arrow">' + ICONS.arrow + '</span>' +
                '</button>' +
                '<button type="button" class="sf-card" data-sf-open>' +
                    '<span class="sf-icon">' + ICONS.search + '</span>' +
                    '<span class="sf-card-text">' +
                        '<span class="sf-card-title" data-sf-text="missingTitle"></span>' +
                        '<span class="sf-card-desc" data-sf-text="missingDesc"></span>' +
                    '</span>' +
                    '<span class="sf-card-arrow">' + ICONS.arrow + '</span>' +
                '</button>' +
                '<button type="button" class="sf-card" data-sf-open>' +
                    '<span class="sf-icon">' + ICONS.bulb + '</span>' +
                    '<span class="sf-card-text">' +
                        '<span class="sf-card-title" data-sf-text="suggestTitle"></span>' +
                        '<span class="sf-card-desc" data-sf-text="suggestDesc"></span>' +
                    '</span>' +
                    '<span class="sf-card-arrow">' + ICONS.arrow + '</span>' +
                '</button>' +
            '</div>';
    }

    function buildModalHtml() {
        return '' +
            '<div class="sf-dialog" role="dialog" aria-modal="true" aria-labelledby="sf-modal-title" aria-describedby="sf-modal-desc">' +
                '<button type="button" class="sf-close" id="sf-close-btn" aria-label="关闭">' + ICONS.close + '</button>' +
                '<div class="sf-dialog-icon">' + ICONS.mail + '</div>' +
                '<h3 class="sf-dialog-title" id="sf-modal-title" data-sf-text="modalTitle"></h3>' +
                '<p class="sf-dialog-text" id="sf-modal-desc" data-sf-text="modalIntro"></p>' +
                '<div class="sf-email-box" id="sf-email-box">' + ICONS.mail + '<span id="sf-email-text">' + EMAIL + '</span></div>' +
                '<div class="sf-actions">' +
                    '<button type="button" class="sf-btn sf-btn-secondary" id="sf-copy-btn">' + ICONS.copy + '<span id="sf-copy-label" data-sf-text="copy"></span></button>' +
                    '<a class="sf-btn sf-btn-primary" id="sf-mail-btn" href="mailto:' + EMAIL + '">' + ICONS.send + '<span id="sf-send-label" data-sf-text="send"></span></a>' +
                '</div>' +
                '<div class="sf-copy-status" id="sf-copy-status" role="status" aria-live="polite"></div>' +
                '<p class="sf-tip" data-sf-text="tip"></p>' +
            '</div>';
    }

    function init() {
        if (!document.body || document.getElementById('site-feedback')) return;
        injectStyle();

        var section = document.createElement('section');
        section.id = 'site-feedback';
        section.setAttribute('data-no-i18n', '');
        section.setAttribute('aria-label', t('sectionAria'));
        section.innerHTML = buildSectionHtml();

        var host = findHost();
        if (host.outside) section.classList.add('sf-outside');
        if (host.compact) section.classList.add('sf-compact');

        var darkAttr = (host.theme || document.body.getAttribute('data-sf-theme') || '').toLowerCase();
        var isDark = darkAttr === 'dark' || !!document.getElementById('tools-container');
        section.setAttribute('data-theme', isDark ? 'dark' : 'light');

        if (host.append) {
            host.append.appendChild(section);
        } else if (host.before && host.before.parentNode) {
            host.before.parentNode.insertBefore(section, host.before);
        } else if (host.after && host.after.parentNode) {
            host.after.parentNode.insertBefore(section, host.after.nextSibling);
        } else {
            document.body.appendChild(section);
        }

        var modal = document.createElement('div');
        modal.id = 'sf-modal';
        modal.setAttribute('data-no-i18n', '');
        modal.hidden = true;
        modal.innerHTML = buildModalHtml();
        document.body.appendChild(modal);

        var closeBtn = modal.querySelector('#sf-close-btn');
        var copyBtn = modal.querySelector('#sf-copy-btn');
        var copyLabel = modal.querySelector('#sf-copy-label');
        var mailBtn = modal.querySelector('#sf-mail-btn');
        var statusEl = modal.querySelector('#sf-copy-status');
        var emailText = modal.querySelector('#sf-email-text');
        var lastFocus = null;
        var copyTimer = null;

        function applyTexts() {
            section.setAttribute('aria-label', t('sectionAria'));
            var nodes = document.querySelectorAll('#site-feedback [data-sf-text], #sf-modal [data-sf-text]');
            for (var i = 0; i < nodes.length; i++) {
                nodes[i].textContent = t(nodes[i].getAttribute('data-sf-text'));
            }
            closeBtn.setAttribute('aria-label', t('close'));
            mailBtn.setAttribute('href', 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(t('subject')));
        }

        function resetCopyState() {
            if (copyTimer) {
                clearTimeout(copyTimer);
                copyTimer = null;
            }
            copyLabel.textContent = t('copy');
            copyLabel.setAttribute('data-sf-text', 'copy');
            statusEl.textContent = '';
            statusEl.classList.remove('sf-error');
        }

        function openModal(opener) {
            lastFocus = opener || document.activeElement;
            resetCopyState();
            modal.hidden = false;
            document.documentElement.classList.add('sf-modal-lock');
            document.body.classList.add('sf-modal-lock');
            try { closeBtn.focus(); } catch (e) {}
        }

        function closeModal() {
            if (modal.hidden) return;
            modal.hidden = true;
            document.documentElement.classList.remove('sf-modal-lock');
            document.body.classList.remove('sf-modal-lock');
            if (lastFocus && typeof lastFocus.focus === 'function') {
                try { lastFocus.focus(); } catch (e) {}
            }
            lastFocus = null;
        }

        function fallbackCopy() {
            var ta = document.createElement('textarea');
            ta.value = EMAIL;
            ta.setAttribute('readonly', '');
            ta.style.cssText = 'position:fixed;top:0;left:0;width:2em;height:2em;padding:0;border:0;opacity:0;';
            document.body.appendChild(ta);
            var ok = false;
            try {
                ta.focus();
                ta.select();
                ta.setSelectionRange(0, EMAIL.length);
                ok = document.execCommand('copy');
            } catch (e) {
                ok = false;
            }
            document.body.removeChild(ta);
            return ok;
        }

        function selectEmail() {
            try {
                var range = document.createRange();
                range.selectNodeContents(emailText);
                var sel = window.getSelection();
                sel.removeAllRanges();
                sel.addRange(range);
            } catch (e) {}
        }

        function showCopyResult(ok) {
            statusEl.classList.toggle('sf-error', !ok);
            statusEl.textContent = ok ? t('copied') : t('copyFail');
            if (ok) {
                copyLabel.textContent = t('copied');
                copyLabel.setAttribute('data-sf-text', 'copied');
            } else {
                selectEmail();
            }
            if (copyTimer) clearTimeout(copyTimer);
            copyTimer = setTimeout(function () {
                copyTimer = null;
                copyLabel.textContent = t('copy');
                copyLabel.setAttribute('data-sf-text', 'copy');
                statusEl.textContent = '';
                statusEl.classList.remove('sf-error');
            }, 2400);
        }

        function copyEmail() {
            if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
                navigator.clipboard.writeText(EMAIL).then(function () {
                    showCopyResult(true);
                }, function () {
                    showCopyResult(fallbackCopy());
                });
            } else {
                showCopyResult(fallbackCopy());
            }
        }

        var openers = section.querySelectorAll('[data-sf-open]');
        for (var k = 0; k < openers.length; k++) {
            openers[k].addEventListener('click', function () { openModal(this); });
        }
        // 页面内其他带 data-sf-open 的入口（如工具页描述栏的“联系作者”）也可以打开联系弹框
        document.addEventListener('click', function (e) {
            var target = e.target && e.target.closest ? e.target.closest('[data-sf-open]') : null;
            if (!target || section.contains(target)) return;
            e.preventDefault();
            openModal(target);
        });
        closeBtn.addEventListener('click', closeModal);
        copyBtn.addEventListener('click', copyEmail);
        modal.addEventListener('click', function (e) {
            if (e.target === modal) closeModal();
        });
        modal.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' || e.keyCode === 27) {
                e.preventDefault();
                closeModal();
                return;
            }
            if (e.key === 'Tab' || e.keyCode === 9) {
                var focusables = modal.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])');
                if (!focusables.length) return;
                var list = [];
                for (var f = 0; f < focusables.length; f++) {
                    if (focusables[f].offsetParent !== null) list.push(focusables[f]);
                }
                if (!list.length) return;
                var first = list[0];
                var last = list[list.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        });

        applyTexts();

        window.addEventListener('tool-lang-change', function () {
            resetCopyState();
            applyTexts();
        });
    }

    if (document.readyState === 'loading' && !document.body) {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
