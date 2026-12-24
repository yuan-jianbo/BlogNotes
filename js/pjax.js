/* Same-tab, in-place page switching (lightweight pjax) with hover prefetch.
 * Fetches internal pages, caches the HTML, swaps the #pjax-root region,
 * runs the injected scripts in document order and re-initialises the UI. */
(function () {
    'use strict';
    var cache = new Map();
    var MAX_CACHE = 12;
    var busy = false;
    var lastHref = null;

    function sameSite(url) {
        try {
            var u = new URL(url, location.href);
            if (u.host !== location.host) return false;
            var root = (window.__siteRoot || '/').replace(/\/+$/, '');
            return u.pathname === root || u.pathname.indexOf(root + '/') === 0;
        } catch (e) { return false; }
    }

    function remember(key, html) {
        if (cache.size >= MAX_CACHE) {
            var first = cache.keys().next().value;
            cache.delete(first);
        }
        cache.set(key, html);
    }

    function fetchPage(href) {
        var target = new URL(href, location.href);
        var key = target.pathname + target.search;
        if (cache.has(key)) return Promise.resolve(cache.get(key));
        return fetch(target.href).then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.text();
        }).then(function (html) {
            remember(key, html);
            return html;
        });
    }

    function runScripts(container, done) {
        var old = Array.prototype.slice.call(container.querySelectorAll('script'));
        var i = 0;
        function next() {
            if (i >= old.length) { if (done) done(); return; }
            var node = old[i++];
            if (node.type && node.type !== 'text/javascript' && node.type !== 'application/javascript') { next(); return; }
            var s = document.createElement('script');
            if (node.src) {
                s.src = node.src;
                s.onload = s.onerror = next;
                document.body.appendChild(s);
            } else {
                s.textContent = node.textContent;
                node.parentNode.replaceChild(s, node);
                next();
            }
        }
        next();
    }

    function swap(html, url) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var nextRoot = doc.getElementById('pjax-root');
        if (!nextRoot) { location.href = url; return; }
        var root = document.getElementById('pjax-root');
        root.innerHTML = nextRoot.innerHTML;
        if (doc.title) document.title = doc.title;
        runScripts(root, function () {
            if (typeof window.materyReinit === 'function') {
                try { window.materyReinit(); } catch (e) { /* noop */ }
            }
        });
    }

    function load(url, push) {
        if (busy) return;
        var target = new URL(url, location.href);
        var key = target.pathname + target.search;
        busy = true;
        document.documentElement.classList.add('pjax-loading');
        var cached = cache.has(key);
        var finish = function (html) {
            busy = false;
            document.documentElement.classList.remove('pjax-loading');
            swap(html, target.href);
            if (push) history.pushState({ pjax: 1 }, '', target.href);
            window.scrollTo(0, 0);
        };
        if (cached) { finish(cache.get(key)); return; }
        fetchPage(target.href).then(finish).catch(function () {
            busy = false;
            document.documentElement.classList.remove('pjax-loading');
            location.href = url;
        });
    }

    function linkTarget(e) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
        var a = e.target.closest && e.target.closest('a');
        if (!a) return null;
        var href = a.getAttribute('href');
        if (!href || href.charAt(0) === '#' || a.target === '_blank' || a.hasAttribute('download')) return null;
        if (!sameSite(a.href)) return null;
        return a;
    }

    document.addEventListener('click', function (e) {
        var a = linkTarget(e);
        if (!a) return;
        if (a.href.split('#')[0] === location.href.split('#')[0]) { e.preventDefault(); window.scrollTo(0, 0); return; }
        e.preventDefault();
        load(a.href, true);
    });

    /* Prefetch on hover / touch so a click swaps from cache instantly. */
    document.addEventListener('mouseover', function (e) {
        var a = linkTarget(e);
        if (!a || a.href === lastHref) return;
        lastHref = a.href;
        fetchPage(a.href).catch(function () {});
    }, { passive: true });

    document.addEventListener('touchstart', function (e) {
        var a = linkTarget(e);
        if (!a) return;
        fetchPage(a.href).catch(function () {});
    }, { passive: true });

    window.addEventListener('popstate', function () {
        load(location.href, false);
    });
})();
