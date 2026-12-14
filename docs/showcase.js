/*
    Showcase behaviour for @degreesign/analytics. Loaded with defer from
    index.html; keep every script rule in this file. The demo loads the
    published UMD browser bundle and calls its public recordEvent. The release
    number lives in package.json, so the CDN points at the published latest.
*/
const CDN = `https://cdn.jsdelivr.net/npm/@degreesign/analytics@latest/dist/browser/degreesign.min.js`;

const card = document.getElementById(`demo-card`);
const thread = document.getElementById(`demo-thread`);
const empty = document.getElementById(`demo-empty`);
const statusEl = document.getElementById(`demo-status`);
const speedEl = document.getElementById(`demo-speed`);
const badge = document.getElementById(`demo-badge`);
const runtimeEl = document.getElementById(`demo-runtime`);
const modeEl = document.getElementById(`demo-mode`);
const progress = document.getElementById(`demo-progress`);
const eventEl = document.getElementById(`demo-event`);
const form = document.getElementById(`demo-form`);
const input = document.getElementById(`demo-input`);
const send = document.getElementById(`demo-send`);
const stop = document.getElementById(`demo-stop`);
const reset = document.getElementById(`demo-reset`);
const copy = document.getElementById(`copy-install`);

let bundlePromise = null;
let bundleScript = null;
let bundleReject = null;
let cancelRun = null;
let busy = false;
let output = ``;
let payloadBubble = null;
let userBubble = null;
let lastTag = ``;
let lastEvent = `click`;
let runId = 0;

const setStatus = (text, kind = ``) => {
    statusEl.textContent = text;
    statusEl.dataset.kind = kind;
};

const setBusy = (value) => {
    busy = value;
    send.disabled = value;
    stop.hidden = !value;
    card.setAttribute(`aria-busy`, String(value));
};

const loadBundle = () => {
    if (window.dsAnalytics) return Promise.resolve(window.dsAnalytics);
    if (bundlePromise) return bundlePromise;
    bundlePromise = new Promise((resolve, reject) => {
        bundleReject = reject;
        const script = document.createElement(`script`);
        bundleScript = script;
        script.src = CDN;
        script.async = true;
        script.dataset.demoBundle = ``;
        script.onload = () => {
            script.remove();
            if (window.dsAnalytics) resolve(window.dsAnalytics);
            else reject(new Error(`The bundle loaded but exposed no dsAnalytics global.`));
        };
        script.onerror = () => {
            script.remove();
            reject(new Error(`The browser bundle could not be loaded from the CDN.`));
        };
        document.head.append(script);
    });
    bundlePromise.catch(() => {
        bundlePromise = null;
        bundleScript = null;
        bundleReject = null;
    });
    return bundlePromise;
};

const cancelBundle = () => {
    if (bundleScript) {
        bundleScript.onload = null;
        bundleScript.onerror = null;
        bundleScript.remove();
    }
    const reject = bundleReject;
    bundlePromise = null;
    bundleScript = null;
    bundleReject = null;
    reject?.(new Error(`The bundle load was stopped.`));
};

const addBubble = (role, text) => {
    const node = document.createElement(`div`);
    const body = document.createElement(`div`);
    node.className = `bubble ${role}`;
    body.className = `bubble-body`;
    body.textContent = text;
    node.append(body);
    thread.append(node);
    empty.hidden = true;
    thread.scrollTop = thread.scrollHeight;
    return node;
};

const paint = (value) => {
    if (!payloadBubble) return;
    payloadBubble.firstElementChild.textContent = value;
    thread.scrollTop = thread.scrollHeight;
};

const finish = (message = ``) => {
    if (!busy) return;
    setBusy(false);
    progress.hidden = true;
    progress.value = 0;
    if (!output.trim()) {
        payloadBubble?.remove();
        userBubble?.remove();
        payloadBubble = null;
        userBubble = null;
        if (!thread.querySelector(`.bubble`)) empty.hidden = false;
        if (!input.value.trim()) input.value = lastTag;
    }
    cancelRun = null;
    if (message) setStatus(message);
};

const fail = (message) => {
    if (!busy) return;
    finish();
    const text = message || `The run failed.`;
    if (payloadBubble) paint(``);
    setStatus(text, `error`);
    badge.textContent = `error`;
};

/*
    The demo's real call: build one payload with the public recordEvent.
    It is synchronous, so there is nothing to cancel once it returns.
*/
const startRun = async ({ value, option, id, onChunk, onProgress, onDone, onError }) => {
    let module;
    try {
        module = await loadBundle();
    } catch (error) {
        if (id === runId) onError(error?.message || String(error));
        return () => { };
    }
    if (id !== runId) return () => { };
    onProgress(null);
    try {
        const payload = option === `pageview`
            ? module.recordEvent({ eventType: option })
            : module.recordEvent({ eventType: option, tag: value });
        onChunk(JSON.stringify(payload, null, 2));
        onDone();
    } catch (error) {
        onError(error?.message || String(error));
    }
    return () => { };
};

const submit = async (event) => {
    event.preventDefault();
    const option = eventEl.value;
    const tag = option === `pageview` ? `` : input.value.trim();
    if (option !== `pageview` && !tag) {
        setStatus(`Type a tag before recording a ${option} event.`, `error`);
        input.focus();
        return;
    }
    if (busy) return;
    const id = ++runId;
    output = ``;
    lastTag = tag;
    lastEvent = option;
    setBusy(true);
    input.value = ``;
    setStatus(`Loading the browser bundle from the CDN...`);
    progress.hidden = false;
    progress.removeAttribute(`value`);
    speedEl.textContent = `-`;
    modeEl.textContent = option;
    userBubble = addBubble(`user`, option === `pageview` ? `recordEvent({ eventType: "pageview" })` : `recordEvent({ eventType: "${option}", tag: "${tag}" })`);
    payloadBubble = addBubble(`assistant`, ``);
    payloadBubble.classList.add(`payload`);

    let stopRun;
    try {
        stopRun = await startRun({
            value: tag,
            option,
            id,
            onChunk: (chunk) => {
                if (id !== runId) return;
                output = typeof chunk === `string` ? chunk : String(chunk ?? ``);
                paint(output);
            },
            onProgress: () => {
                if (id !== runId) return;
                progress.removeAttribute(`value`);
                setStatus(`Building the payload...`);
            },
            onDone: () => {
                if (id !== runId) return;
                runtimeEl.textContent = `browser`;
                const bytes = new TextEncoder().encode(output).length;
                speedEl.textContent = `${bytes} B`;
                finish(`Finished. ${bytes} B payload built; nothing was sent.`);
                badge.textContent = `payload ready`;
            },
            onError: (message) => {
                if (id !== runId) return;
                fail(message);
            },
        });
    } catch (error) {
        if (id !== runId) return;
        if (payloadBubble) paint(``);
        finish(`Could not start the demo. Check the bundle URL and the API wiring.`);
        badge.textContent = `error`;
        setStatus(`Could not start the demo. Check the bundle URL and the API wiring.`, `error`);
        return;
    }

    if (id !== runId || !busy) {
        if (!busy) stopRun?.();
        return;
    }
    cancelRun = stopRun || null;
};

const stopRun = () => {
    runId += 1;
    cancelBundle();
    cancelRun = null;
    finish(`Stopped. Nothing was recorded.`);
    badge.textContent = `nothing loaded`;
};

const resetDemo = () => {
    runId += 1;
    cancelBundle();
    cancelRun = null;
    setBusy(false);
    output = ``;
    payloadBubble = null;
    userBubble = null;
    lastTag = ``;
    thread.replaceChildren(empty);
    empty.hidden = false;
    progress.hidden = true;
    progress.value = 0;
    speedEl.textContent = `-`;
    badge.textContent = `nothing loaded`;
    runtimeEl.textContent = `auto`;
    modeEl.textContent = `auto`;
    eventEl.value = `click`;
    input.value = `signup-cta`;
    input.disabled = false;
    input.placeholder = `signup-cta`;
    try {
        localStorage.removeItem(`statsId`);
    } catch (error) { }
    setStatus(`Idle. Nothing loaded.`);
};

const syncEvent = () => {
    const pageview = eventEl.value === `pageview`;
    input.disabled = pageview;
    input.placeholder = pageview ? `Pageviews carry no tag` : `signup-cta`;
    if (!pageview && !input.value.trim()) input.value = lastTag || `signup-cta`;
};

form.addEventListener(`submit`, submit);
stop.addEventListener(`click`, stopRun);
reset.addEventListener(`click`, resetDemo);
eventEl.addEventListener(`change`, syncEvent);
syncEvent();

copy.addEventListener(`click`, async () => {
    const command = copy.dataset.copy;
    let copied = false;
    try {
        await navigator.clipboard.writeText(command);
        copied = true;
    } catch {
        const area = document.createElement(`textarea`);
        area.value = command;
        area.setAttribute(`readonly`, ``);
        area.style.position = `fixed`;
        area.style.opacity = `0`;
        document.body.append(area);
        area.select();
        copied = document.execCommand(`copy`);
        area.remove();
    }
    copy.textContent = copied ? `Copied` : `Copy failed`;
    setTimeout(() => {
        copy.textContent = `Copy`;
    }, 1600);
});

/* Scroll spy and auto-centering for the floating menu. */
const menuLinks = [...document.querySelectorAll(`.float-button`)];
const menu = document.querySelector(`.floating-menu`);
const reduceMotion = window.matchMedia(`(prefers-reduced-motion: reduce)`).matches;
let activeLink = null;

const centerMenu = (link) => {
    if (!menu || !link) return;
    const menuRect = menu.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    menu.scrollTo({
        left: linkRect.left - menuRect.left + menu.scrollLeft -
            (menuRect.width - linkRect.width) / 2,
        behavior: reduceMotion ? `auto` : `smooth`,
    });
};

const setActive = (target) => {
    const link = menuLinks.find((item) => item.dataset.target === target);
    if (!link || link === activeLink) return;
    activeLink = link;
    for (const item of menuLinks) {
        const active = item === link;
        item.classList.toggle(`is-selected`, active);
        if (active) item.setAttribute(`aria-current`, `page`);
        else item.removeAttribute(`aria-current`);
    }
    centerMenu(link);
};

const sections = menuLinks
    .map((link) => document.querySelector(link.dataset.target))
    .filter((node) => node && node.id !== `top`);

const onScroll = () => {
    const mark = window.scrollY + window.innerHeight * 0.45;
    let active = `#top`;
    for (const section of sections) {
        if (section.offsetTop <= mark) active = `#${section.id}`;
    }
    setActive(active);
};

window.addEventListener(`scroll`, onScroll, { passive: true });
window.addEventListener(`resize`, () => centerMenu(activeLink));
for (const link of menuLinks) {
    link.addEventListener(`click`, () => setActive(link.dataset.target));
}
onScroll();

/* Reveal on scroll, with a no-observer fallback. */
const revealItems = document.querySelectorAll(`.reveal`);
if (`IntersectionObserver` in window) {
    const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add(`in`);
            observer.unobserve(entry.target);
        }
    }, { rootMargin: `0px 0px -8% 0px`, threshold: 0.08 });
    for (const item of revealItems) observer.observe(item);
} else {
    for (const item of revealItems) item.classList.add(`in`);
}
