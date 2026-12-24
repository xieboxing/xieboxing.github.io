/**
 * 工具页通用多语言引擎
 * 支持：简体中文（原文） / 繁體中文（自动转换） / English（页面内 I18N_EN 词典）
 * 默认语言：优先使用用户手动选择并记住的语言，否则按浏览器语言自动判断
 * （简体中文 → zh-CN，繁体中文 → zh-TW，其他语言 → en）
 *
 * 页面接入方式（置于 </body> 前）：
 *   <script>
 *   window.I18N_EN = { "中文原文": "English" };
 *   // 可选：繁体术语覆盖 window.I18N_HANT = { "简体原文": "繁體術語" };
 *   // 可选：动态文本可用占位符，如 "共 {0} 个": "Total: {0}"
 *   </script>
 *   <script src="i18n.js"></script>
 */
(function () {
    'use strict';

    if (window.__toolI18nLoaded) return;
    window.__toolI18nLoaded = true;

    var STORAGE_KEY = 'tool_lang';
    var LANGS = ['zh-CN', 'zh-TW', 'en'];
    var LANG_NAMES = { 'zh-CN': '简体中文', 'zh-TW': '繁體中文', 'en': 'English' };
    var LANG_SHORT = { 'zh-CN': '简', 'zh-TW': '繁', 'en': 'EN' };

    // 根据浏览器首选语言决定默认语言：中文（简体/繁体）按地区区分，其余语言统一使用英文
    function detectBrowserLang() {
        var lang = '';
        try {
            if (navigator.languages && navigator.languages.length) {
                lang = navigator.languages[0] || '';
            } else if (navigator.language) {
                lang = navigator.language;
            }
        } catch (e) {}
        lang = String(lang).toLowerCase();

        if (lang === 'zh' || lang.indexOf('zh-') === 0) {
            // 繁体：zh-TW / zh-HK / zh-MO / zh-Hant / zh-CHT 等
            if (lang.indexOf('hant') !== -1 || lang.indexOf('-tw') !== -1 ||
                lang.indexOf('-hk') !== -1 || lang.indexOf('-mo') !== -1 ||
                lang.indexOf('-cht') !== -1) {
                return 'zh-TW';
            }
            return 'zh-CN';
        }
        return 'en';
    }

    function loadLang() {
        try {
            var saved = localStorage.getItem(STORAGE_KEY);
            if (saved && LANGS.indexOf(saved) !== -1) return saved;
        } catch (e) {}
        return detectBrowserLang();
    }

    var currentLang = loadLang();
    var applying = false;

    // ================= 简 → 繁 转换（字符映射 + 常用词组） =================

    var HANT_PHRASES = [
        ['软件', '軟體'], ['设置', '設定'], ['默认', '預設'], ['信息', '資訊'], ['搜索', '搜尋'],
        ['网络', '網路'], ['视频', '影片'], ['在线', '線上'], ['离线', '離線'],
        ['复制', '複製'], ['粘贴', '貼上'], ['保存', '儲存'], ['文件夹', '資料夾'], ['文件', '檔案'], ['打印', '列印'], ['屏幕', '螢幕'], ['鼠标', '滑鼠'],
        ['点击', '點擊'], ['双击', '雙擊'], ['加载', '載入'], ['刷新', '重新整理'],
        ['缓存', '快取'], ['账号', '帳號'], ['登录', '登入'], ['注册', '註冊'],
        ['日历', '日曆'], ['恢复', '恢復'], ['回复', '回覆'], ['历史', '歷史'],
        ['管理', '管理'], ['并发', '並發'], ['哈希', '雜湊'], ['进制', '進制'],
        ['这里', '這裡'], ['那里', '那裡'], ['哪里', '哪裡'], ['里面', '裡面'],
        ['每周', '每週'], ['每周一', '每週一'], ['每周二', '每週二'], ['每周三', '每週三'],
        ['每周四', '每週四'], ['每周五', '每週五'], ['每周六', '每週六'], ['每周日', '每週日'],
        ['周一', '週一'], ['周二', '週二'], ['周三', '週三'], ['周四', '週四'],
        ['周五', '週五'], ['周六', '週六'], ['周日', '週日'], ['周末', '週末'],
        ['周数', '週數'], ['本周', '本週'], ['上周', '上週'], ['下周', '下週'],
        ['一周', '一週'], ['两周', '兩週'], ['每周的', '每週的'], ['每周执行', '每週執行'],
        ['后台', '後臺'], ['前端', '前端'], ['互联网', '網際網路'], ['链接', '連結'],
        ['支持', '支援'], ['默认值', '預設值'], ['数组', '陣列'], ['对象', '物件'],
        ['字符', '字元'], ['字符串', '字串'], ['布尔', '布林'], ['变量', '變數'],
        ['函数', '函式'], ['代码', '程式碼'], ['代码块', '程式碼區塊'], ['开源', '開源'],
        ['数据库', '資料庫'], ['数据', '資料'], ['字段', '欄位'], ['参数', '參數'],
        ['线程', '執行緒'], ['进程', '處理程序'], ['内存', '記憶體'], ['硬盘', '硬碟'],
        ['打印机', '印表機'], ['分辨率', '解析度'], ['像素', '像素'], ['宽度', '寬度'],
        ['高度', '高度'], ['质量', '品質'], ['压缩', '壓縮'], ['图片', '圖片'],
        ['预览', '預覽'], ['导出', '匯出'], ['导入', '匯入'], ['创建', '建立'],
        ['删除', '刪除'], ['添加', '新增'], ['编辑', '編輯'], ['修改', '修改'],
        ['立即', '立即'], ['确认', '確認'], ['取消', '取消'], ['错误', '錯誤'],
        ['正确', '正確'], ['成功', '成功'], ['失败', '失敗'], ['无效', '無效'],
        ['有效', '有效'], ['请输入', '請輸入'], ['清空', '清空'], ['示例', '範例'],
        ['例如', '例如'], ['说明', '說明'], ['帮助', '說明'], ['关于', '關於'],
        ['复制成功', '複製成功'], ['已复制', '已複製'], ['全选', '全選']
    ];

    // 仅收录简体与繁体写法不同的常用字
    var S2T_PAIRS = '万萬与與专專业業东東两兩个個临臨为為举舉么麼义義乌烏习習买買乱亂于於云雲亚亞产產仅僅从從们們价價任任优優会會传傳伦倫伪偽体體余餘侧側储儲兰蘭关關兹茲内內写寫军軍决決况況准準减減几幾凤鳳凯凱击擊划劃则則刚剛创創删刪别別务務动動区區卢盧历歷压壓参參双雙发發变變叙敘叶葉号號吗嗎听聽启啟响響围圍国國图圖圆圓圣聖场場块塊墙牆处處备備复複够夠头頭奥奧学學宁寧宝寶实實宽寬宾賓对對导導将將尔爾尝嘗尽盡层層属屬岛島币幣师師带帶并並广廣庐廬库庫应應开開异異弃棄张張弹彈强強归歸当當录錄彻徹态態总總惯慣户戶执執扩擴扰擾护護报報择擇挝撾换換据據数數斗鬥断斷无無旧舊时時显顯暂暫术術机機权權条條来來杰傑极極构構标標栈棧栏欄树樹样樣检檢毕畢汤湯没沒洁潔浅淺测測济濟浏瀏渐漸温溫湾灣滚滾满滿滤濾灵靈点點爱愛环環现現瓯甌电電画畫监監盖蓋矶磯码碼础礎确確离離种種积積称稱稳穩竖豎笔筆签簽简簡类類紧緊红紅约約级級纯純纳納纽紐线線组組细細织織经經绑綁结結给給络絡绝絕统統继繼续續维維绿綠缀綴缅緬缓緩编編缩縮网網罗羅职職联聯胜勝脚腳脱脫腊臘腾騰节節苏蘇范範荆荊莱萊获獲营營萨薩蓝藍虽雖蛮蠻补補见見观觀规規视視览覽觉覺触觸计計认認让讓议議记記讷訥论論设設证證识識词詞试試话話询詢该該语語误誤说說请請诺諾读讀调調谨謹贝貝负負败敗货貨质質贪貪贴貼费費赋賦赖賴赵趙踪蹤车車转轉软軟轸軫轻輕载載较較辅輔辑輯输輸边邊达達过過运運还還这這进進远遠连連适適选選递遞逻邏遥遙邮郵采採释釋钟鐘钥鑰钮鈕钱錢错錯锡錫键鍵长長门門闭閉问問间間阎閻际際陆陸陈陳险險随隨隐隱雾霧韦韋韩韓页頁顶頂项項须須顿頓预預领領频頻题題额額风風饯餞饰飾馈饋马馬驰馳驱驅驻駐验驗鲁魯鲜鮮麦麥齐齊龄齡龙龍夹夾档檔俩倆阶階幂冪盘盤';

    var S2T_MAP = {};
    (function () {
        for (var i = 0; i < S2T_PAIRS.length; i += 2) {
            S2T_MAP[S2T_PAIRS.charAt(i)] = S2T_PAIRS.charAt(i + 1);
        }
    })();

    function toTraditional(text) {
        if (!text) return text;
        var out = text;
        for (var i = 0; i < HANT_PHRASES.length; i++) {
            if (out.indexOf(HANT_PHRASES[i][0]) !== -1) {
                out = out.split(HANT_PHRASES[i][0]).join(HANT_PHRASES[i][1]);
            }
        }
        var result = '';
        for (var j = 0; j < out.length; j++) {
            var ch = out.charAt(j);
            result += S2T_MAP[ch] || ch;
        }
        return result;
    }

    // ================= 文本翻译 =================

    var CJK_RE = /[一-鿿]/;

    function normalize(str) {
        return String(str).replace(/\s+/g, ' ').trim();
    }

    function escapeRegex(str) {
        return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    var patternCache = { key: '', list: null };

    // 编译带 {0} {1} 占位符的动态词条
    function getPatterns(dict) {
        var dictRef = window.I18N_EN || {};
        if (patternCache.list && patternCache.dict === dictRef && patternCache.size === Object.keys(dictRef).length) {
            return patternCache.list;
        }
        var list = [];
        Object.keys(dictRef).forEach(function (key) {
            if (!/\{\d+\}/.test(key)) return;
            // 整体规范化词条后再拆分，避免占位符两侧的空格被 trim 掉
            var parts = normalize(key).split(/(\{\d+\})/);
            var regexStr = '^';
            parts.forEach(function (p) {
                if (/^\{\d+\}$/.test(p)) {
                    regexStr += '(.+?)';
                } else {
                    regexStr += escapeRegex(p);
                }
            });
            regexStr += '$';
            list.push({ regex: new RegExp(regexStr), value: dictRef[key] });
        });
        patternCache = { dict: dictRef, size: Object.keys(dictRef).length, list: list };
        return list;
    }

    function translateCore(core, lang) {
        if (!core) return core;
        if (lang === 'en') {
            var dict = window.I18N_EN || {};
            if (Object.prototype.hasOwnProperty.call(dict, core)) return dict[core];
            var patterns = getPatterns(dict);
            for (var i = 0; i < patterns.length; i++) {
                var m = core.match(patterns[i].regex);
                if (m) {
                    return patterns[i].value.replace(/\{(\d+)\}/g, function (_, idx) {
                        return m[parseInt(idx, 10) + 1] !== undefined ? m[parseInt(idx, 10) + 1] : '';
                    });
                }
            }
            return core;
        }
        if (lang === 'zh-TW') {
            var hant = window.I18N_HANT || {};
            if (Object.prototype.hasOwnProperty.call(hant, core)) return hant[core];
            return toTraditional(core);
        }
        return core;
    }

    // 兜底：页面可提供自定义翻译函数（处理运行时拼接的动态文本）
    function translateCoreFallback(core, lang) {
        var result = translateCore(core, lang);
        if (lang === 'en' && result === core && typeof window.I18N_TRANSLATE === 'function') {
            var custom = window.I18N_TRANSLATE(core, lang);
            if (typeof custom === 'string' && custom) return custom;
        }
        return result;
    }

    // 保留首尾空白，仅翻译中间内容
    function translatePreserveSpace(value, lang) {
        var m = value.match(/^(\s*)([\s\S]*?)(\s*)$/);
        if (!m || !m[2]) return value;
        var core = normalize(m[2]);
        if (!core) return value;
        var translated = translateCoreFallback(core, lang);
        return m[1] + translated + m[3];
    }

    // ================= DOM 处理 =================

    var origText = new WeakMap();
    var lastText = new WeakMap();
    var origAttr = new WeakMap();
    var lastAttr = new WeakMap();
    var origTitle = null;

    var SKIP_SELECTOR = 'script,style,noscript,textarea,code,pre,[data-no-i18n]';
    var ATTRS = ['placeholder', 'title', 'aria-label'];

    function isSkipped(el) {
        if (!el || el.nodeType !== 1) return false;
        return !!(el.closest && el.closest(SKIP_SELECTOR));
    }

    function processTextNode(node, lang) {
        var parent = node.parentElement;
        if (!parent || isSkipped(parent)) return;

        var cur = node.nodeValue;
        if (!/\S/.test(cur)) return;

        var orig = origText.get(node);
        var last = lastText.get(node);

        // 页面脚本更新了内容：重新记录原文
        if (orig === undefined || (last !== undefined && cur !== last)) {
            orig = cur;
            origText.set(node, orig);
        }

        var out = lang === 'zh-CN' ? orig : translatePreserveSpace(orig, lang);
        if (out !== cur) {
            lastText.set(node, out);
            node.nodeValue = out;
        } else {
            lastText.set(node, out);
        }
    }

    function processAttr(el, attr, lang) {
        if (isSkipped(el)) return;
        var cur = el.getAttribute(attr);
        if (cur === null || !/\S/.test(cur)) return;

        var store = origAttr.get(el);
        if (!store) {
            store = {};
            origAttr.set(el, store);
        }
        var lastStore = lastAttr.get(el);
        if (!lastStore) {
            lastStore = {};
            lastAttr.set(el, lastStore);
        }

        var orig = store[attr];
        var last = lastStore[attr];
        if (orig === undefined || (last !== undefined && cur !== last)) {
            orig = cur;
            store[attr] = orig;
        }

        var core = normalize(orig);
        var out = lang === 'zh-CN' ? orig : translateCoreFallback(core, lang);
        if (out !== cur) {
            lastStore[attr] = out;
            el.setAttribute(attr, out);
        } else {
            lastStore[attr] = out;
        }
    }

    function walkElement(root, lang) {
        if (!root) return;

        if (root.nodeType === 3) {
            processTextNode(root, lang);
            return;
        }
        if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;

        // 文本节点
        if (document.createTreeWalker) {
            var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
            var node;
            while ((node = walker.nextNode())) {
                processTextNode(node, lang);
            }
        }

        // 属性节点
        var els = root.querySelectorAll ? root.querySelectorAll('[placeholder],[title],[aria-label]') : [];
        for (var i = 0; i < els.length; i++) {
            for (var j = 0; j < ATTRS.length; j++) {
                if (els[i].hasAttribute(ATTRS[j])) processAttr(els[i], ATTRS[j], lang);
            }
        }
    }

    function applyTitle(lang) {
        if (!origTitle) return;
        var core = normalize(origTitle);
        var out = lang === 'zh-CN' ? origTitle : translateCoreFallback(core, lang);
        if (document.title !== out) document.title = out;
    }

    function applyLanguage(lang) {
        applying = true;
        try {
            if (!origTitle) origTitle = document.title;
            if (document.body) walkElement(document.body, lang);
            applyTitle(lang);
            document.documentElement.setAttribute('lang', lang === 'en' ? 'en' : lang === 'zh-TW' ? 'zh-Hant-TW' : 'zh-CN');
            updateSwitchUI(lang);
        } finally {
            // 延迟解除，跳过本次自身修改触发的 MutationObserver 回调
            setTimeout(function () { applying = false; }, 0);
        }
    }

    // ================= 右上角语言切换器 =================

    var switchEl = null;

    function injectStyle() {
        if (document.getElementById('tool-i18n-style')) return;
        var style = document.createElement('style');
        style.id = 'tool-i18n-style';
        style.textContent = [
            '#tool-i18n{position:fixed;top:12px;right:12px;z-index:99999;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Microsoft YaHei",sans-serif;}',
            '#tool-i18n *{box-sizing:border-box;margin:0;padding:0;}',
            '#tool-i18n-btn{display:flex;align-items:center;gap:5px;height:32px;padding:0 10px;background:rgba(255,255,255,.96);border:1px solid #d5dbe1;border-radius:16px;box-shadow:0 2px 8px rgba(0,0,0,.10);color:#2c3e50;font-size:12px;font-weight:600;cursor:pointer;transition:all .2s;line-height:1;white-space:nowrap;}',
            '#tool-i18n-btn:hover{border-color:#4CAF50;color:#2e7d32;box-shadow:0 3px 10px rgba(76,175,80,.25);}',
            '#tool-i18n-btn svg.globe{width:15px;height:15px;flex:none;}',
            '#tool-i18n-btn .arrow{font-size:8px;color:#999;transition:transform .2s;}',
            '#tool-i18n.open #tool-i18n-btn .arrow{transform:rotate(180deg);}',
            '#tool-i18n-menu{display:none;position:absolute;top:38px;right:0;min-width:120px;padding:4px;background:#fff;border:1px solid #e0e4e8;border-radius:8px;box-shadow:0 6px 18px rgba(0,0,0,.14);overflow:hidden;}',
            '#tool-i18n.open #tool-i18n-menu{display:block;}',
            '#tool-i18n-menu button{display:block;width:100%;padding:8px 12px;border:none;background:transparent;color:#333;font-size:13px;text-align:left;cursor:pointer;border-radius:5px;line-height:1.4;}',
            '#tool-i18n-menu button:hover{background:#f1f6f1;color:#2e7d32;}',
            '#tool-i18n-menu button.active{background:#eef9ee;color:#2e7d32;font-weight:600;}',
            '@media (max-width:768px){#tool-i18n{top:8px;right:8px;}#tool-i18n-btn{height:30px;padding:0 9px;font-size:11px;gap:4px;}#tool-i18n-btn svg.globe{width:14px;height:14px;}#tool-i18n-btn .arrow{display:none;}#tool-i18n-menu{top:36px;}}'
        ].join('\n');
        (document.head || document.documentElement).appendChild(style);
    }

    function updateSwitchUI(lang) {
        if (!switchEl) return;
        var cur = switchEl.querySelector('#tool-i18n-current');
        if (cur) cur.textContent = LANG_SHORT[lang];
        var btns = switchEl.querySelectorAll('#tool-i18n-menu button');
        for (var i = 0; i < btns.length; i++) {
            var isActive = btns[i].getAttribute('data-lang') === lang;
            btns[i].className = isActive ? 'active' : '';
        }
    }

    function setLanguage(lang) {
        if (LANGS.indexOf(lang) === -1) return;
        currentLang = lang;
        try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
        applyLanguage(lang);
        try {
            window.dispatchEvent(new CustomEvent('tool-lang-change', { detail: { lang: lang } }));
        } catch (e) {}
    }

    function createSwitcher() {
        if (switchEl) return;
        injectStyle();
        switchEl = document.createElement('div');
        switchEl.id = 'tool-i18n';
        switchEl.setAttribute('data-no-i18n', '');
        switchEl.innerHTML =
            '<button type="button" id="tool-i18n-btn" aria-label="Language">' +
                '<svg class="globe" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
                    '<circle cx="12" cy="12" r="9"></circle>' +
                    '<path d="M3 12h18"></path>' +
                    '<path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z"></path>' +
                '</svg>' +
                '<span id="tool-i18n-current"></span>' +
                '<span class="arrow">▼</span>' +
            '</button>' +
            '<div id="tool-i18n-menu">' +
                '<button type="button" data-lang="zh-CN">简体中文</button>' +
                '<button type="button" data-lang="zh-TW">繁體中文</button>' +
                '<button type="button" data-lang="en">English</button>' +
            '</div>';
        document.body.appendChild(switchEl);

        switchEl.querySelector('#tool-i18n-btn').addEventListener('click', function (e) {
            e.stopPropagation();
            switchEl.classList.toggle('open');
        });

        switchEl.querySelector('#tool-i18n-menu').addEventListener('click', function (e) {
            var target = e.target.closest ? e.target.closest('button[data-lang]') : null;
            if (!target) return;
            setLanguage(target.getAttribute('data-lang'));
            switchEl.classList.remove('open');
        });

        document.addEventListener('click', function () {
            switchEl.classList.remove('open');
        });
    }

    // ================= 动态内容监听 =================

    function setupObserver() {
        if (typeof MutationObserver !== 'function' || !document.body) return;
        var timer = null;
        var observer = new MutationObserver(function () {
            if (applying || currentLang === 'zh-CN') return;
            clearTimeout(timer);
            timer = setTimeout(function () {
                if (currentLang !== 'zh-CN') applyLanguage(currentLang);
            }, 30);
        });
        observer.observe(document.body, {
            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
            attributeFilter: ATTRS
        });
    }

    // 弹窗消息也走翻译
    function patchDialogs() {
        if (window.__toolI18nDialogPatched) return;
        window.__toolI18nDialogPatched = true;
        var nativeAlert = window.alert;
        var nativeConfirm = window.confirm;
        window.alert = function (msg) {
            if (currentLang !== 'zh-CN' && typeof msg === 'string') {
                msg = translateCore(normalize(msg), currentLang);
            }
            return nativeAlert.call(window, msg);
        };
        window.confirm = function (msg) {
            if (currentLang !== 'zh-CN' && typeof msg === 'string') {
                msg = translateCore(normalize(msg), currentLang);
            }
            return nativeConfirm.call(window, msg);
        };
    }

    function init() {
        createSwitcher();
        patchDialogs();
        setupObserver();
        applyLanguage(currentLang);
    }

    window.ToolI18n = {
        getLang: function () { return currentLang; },
        setLanguage: setLanguage,
        t: function (text) { return translateCoreFallback(normalize(text), currentLang); },
        convertToTraditional: toTraditional
    };

    if (document.readyState === 'loading' && !document.body) {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
