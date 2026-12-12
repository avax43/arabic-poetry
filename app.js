// ثلاث قصائد — تطبيق بسيط يعمل بلا إنترنت بعد أول فتح
const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function render(poems) {
  app.innerHTML = '';
  const toc = $('#toc');
  toc.innerHTML = '';

  poems.forEach((p) => {
    const a = el('a', null, p.title);
    a.href = '#' + p.id;
    toc.append(a);

    const sec = el('section', 'poem');
    sec.id = p.id;
    sec.append(el('h2', null, p.title));
    sec.append(el('p', 'poet', p.subtitle ? p.poet + ' · ' + p.subtitle : p.poet));
    if (p.note) sec.append(el('p', 'note', p.note));

    // وسائط: تلاوة وفيديو (تُخفى إن لم يكن الملف موجوداً)
    const media = el('div', 'media');
    const audioWrap = el('div');
    audioWrap.append(el('div', 'label', 'تلاوة صوتية'));
    const audio = document.createElement('audio');
    audio.controls = true;
    audio.preload = 'none';
    audio.addEventListener('error', () => { media.remove(); }, { once: true });
    audio.src = 'media/' + p.id + '.mp3';
    audioWrap.append(audio);
    media.append(audioWrap);

    const videoWrap = el('div');
    videoWrap.append(el('div', 'label', 'فيديو القصيدة'));
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'none';
    video.setAttribute('poster', 'media/' + p.id + '.jpg');
    video.addEventListener('error', () => { videoWrap.remove(); }, { once: true });
    video.src = 'media/' + p.id + '.mp4';
    videoWrap.append(video);
    media.append(videoWrap);

    sec.append(media);

    const ol = el('ol', 'verses');
    p.verses.forEach((v) => {
      const li = el('li');
      li.append(el('span', 'h1', v.a));
      li.append(el('span', 'h2', v.b));
      ol.append(li);
    });
    sec.append(ol);

    const src = el('div', 'srcs');
    src.append(el('b', null, 'المصدر: الديوان، بالتشكيل، وقوبل على: '));
    p.sources.slice(1).forEach((u, i) => {
      const host = new URL(u).hostname.replace('www.', '');
      const link = el('a', null, host);
      link.href = u;
      link.target = '_blank';
      link.rel = 'noopener';
      src.append(link);
      if (i < p.sources.length - 2) src.append(document.createTextNode(' · '));
    });
    const main = el('a', null, ' aldiwan.net');
    main.href = p.sources[0];
    main.target = '_blank';
    main.rel = 'noopener';
    src.append(main);
    sec.append(src);

    app.append(sec);
  });
}

function setNet() {
  const n = $('#net');
  if (!n) return;
  n.hidden = navigator.onLine;
}
window.addEventListener('online', setNet);
window.addEventListener('offline', setNet);

fetch('data/poems.json')
  .then((r) => r.json())
  .then((d) => { render(d.poems); setNet(); })
  .catch(() => {
    app.innerHTML = '<p class="loading">تعذّر تحميل النصوص.</p>';
  });

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}
