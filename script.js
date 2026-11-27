/*
  HOW THIS PAGE WORKS
  Everything on the page that depends on the dataset (categories, tag cards, video cards, tags of each video,
  the CSV, the numbers at the top) is built from data.js. To change the content, edit data.js, not this file.
  The text of the page (hero description, making of, citation) is in index.html.
*/
(function(){
  var D = window.TAISTY, C = D.config;
  var $ = function(id){ return document.getElementById(id); };

  /* ---------- small DOM helper ---------- */
  function el(tag, attrs, kids){
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function(k){
      var v = attrs[k];
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k === 'tag') n.style.setProperty('--tag', v);
      else if (v === true) n.setAttribute(k, '');
      else if (v !== false && v != null) n.setAttribute(k, v);
    });
    (kids || []).forEach(function(c){ if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function calm(){ return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function scrollTo(node){ node.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }); }

  /* ---------- link the data together ---------- */
  var N = D.videos.length;
  var tagIndex = {};
  D.categories.forEach(function(cat){
    cat.tags.forEach(function(tag){
      tag.id = cat.id + '-' + tag.key;
      tag.cat = cat;
      tag.videos = [];
      tagIndex[tag.id] = tag;
    });
  });
  D.videos.forEach(function(v){
    v.tags = [];
    D.categories.forEach(function(cat){
      var k = v[cat.id];
      if (!k) return;
      var tag = tagIndex[cat.id + '-' + k];
      if (!tag) { console.warn('data.js: video ' + v.id + ' has an unknown ' + cat.id + ' value "' + k + '"'); return; }
      v.tags.push(tag);
      tag.videos.push(v);
    });
    v.src = C.videoDir + (v.file || v.id + '.mp4');
    v.thumb = C.thumbDir + v.id + '.jpg';
  });
  var anyTags = D.videos.some(function(v){ return v.tags.length > 0; });
  if (anyTags) {
    D.categories.forEach(function(cat){ cat.tags.forEach(function(tag){
      if (tag.videos.length !== tag.count) console.warn('data.js: "' + cat.name + ' / ' + tag.name + '" is on ' + tag.videos.length + ' videos but its count says ' + tag.count + '.');
    }); });
  }
  var tagTotal = Object.keys(tagIndex).length;

  /* ---------- hero: facts and sprinkles ---------- */
  function fact(n, label){ return el('span', {}, [el('b', { text: String(n) }), ' ' + label]); }
  $('facts').appendChild(fact(N, 'authentic videos'));
  $('facts').appendChild(fact(N, 'AI counterparts (not shared)'));
  $('facts').appendChild(fact(D.categories.length, 'categories'));
  $('facts').appendChild(fact(tagTotal, 'tags'));

  (function sprinkles(){
    var box = $('sprinkles'), solid = [], seed = 7;
    D.categories.forEach(function(c){ c.tags.forEach(function(t){ if (t.color.charAt(0) === '#') solid.push(t.color); }); });
    function rnd(){ seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var i = 0; i < 70; i++) {
      var s = el('i', {});
      s.style.left = (rnd() * 97).toFixed(1) + '%';
      s.style.top = (rnd() * 90).toFixed(1) + '%';
      s.style.background = solid[i % solid.length];
      s.style.transform = 'rotate(' + Math.round(rnd() * 180) + 'deg)';
      box.appendChild(s);
    }
  })();

  /* ---------- categories ---------- */
  D.categories.forEach(function(cat){
    var total = cat.tags.reduce(function(a, t){ return a + t.count; }, 0);
    var bar = el('div', { class: 'bar', role: 'img', 'aria-label': cat.tags.map(function(t){ return t.name + ' ' + t.count; }).join(', ') });
    cat.tags.forEach(function(t){
      var seg = el('i', { tag: t.color });
      seg.style.width = (t.count / N * 100) + '%';
      bar.appendChild(seg);
    });
    var list = el('ul', { class: 'cat-tags' });
    cat.tags.forEach(function(t){
      list.appendChild(el('li', {}, [el('span', { class: 'sw', tag: t.color }), t.name, el('span', { class: 'n', text: String(t.count) })]));
    });
    var note = total < N ? 'Applies to ' + total + ' of ' + N + ' videos' : 'Applies to all ' + N + ' videos';
    $('cat-grid').appendChild(el('article', { class: 'cat' }, [el('h3', { text: cat.name }), el('p', { class: 'cat-note', text: note }), bar, list]));
  });

  /* ---------- video cards (used by both browsers) ---------- */
  function videoCard(v, onPick){
    var thumb = el('span', { class: 'thumb' });

    var b = el('button', {
      type: 'button',
      class: 'vcard is-loading',
      'data-video': v.id,
      'aria-pressed': 'false',
      'aria-label': v.title ? 'Video ' + v.id + ': ' + v.title : 'Video ' + v.id
    }, [thumb]);

    var img = new Image();
    img.alt = '';
    img.decoding = 'async';

    img.onload = function(){
      thumb.appendChild(img);
      b.classList.remove('is-loading');
      b.classList.add('is-ready');
    };

    img.onerror = function(){
      // No fallback rectangle, no number.
      // If the thumbnail is missing, the card stays invisible.
      b.classList.add('is-missing-thumb');
    };

    img.src = v.thumb;

    b.addEventListener('click', function(){
      if (!b.classList.contains('is-ready')) return;
      onPick(v);
    });

    return b;
  }

  /* ---------- browse by tag ---------- */
  var selTag = null;

  function loadArt(art, id){
    var exts = ['svg', 'png'], i = 0, img = new Image();
    img.alt = '';
    img.onload = function(){ art.classList.remove('empty'); art.textContent = ''; art.appendChild(img); };
    img.onerror = function(){ i++; if (i < exts.length) img.src = C.tagArtDir + id + '.' + exts[i]; };
    img.src = C.tagArtDir + id + '.' + exts[0];
  }

  D.categories.forEach(function(cat){
    var grid = el('div', { class: 'tag-grid' });
    cat.tags.forEach(function(tag){
      var art = el('span', { class: 'art empty', tag: tag.color }, [el('span', { class: 'ph', text: 'your vector' })]);
      loadArt(art, tag.id);
      var card = el('button', { type: 'button', class: 'tag-card', 'data-tag': tag.id, 'aria-pressed': 'false' }, [
        art,
        el('span', { class: 'tag-name', text: tag.name }),
        el('span', { class: 'tag-count', text: tag.count + (tag.count === 1 ? ' video' : ' videos') })
      ]);
      card.addEventListener('click', function(){ selectTag(selTag === tag ? null : tag, selTag !== tag); });
      grid.appendChild(card);
    });
    $('tag-groups').appendChild(el('div', { class: 'tag-group' }, [el('h3', { class: 'cat-title', text: cat.name }), grid]));
  });

  function renderResults(){
    var box = $('tag-results');
    box.textContent = '';
    box.style.setProperty('--tag', selTag ? selTag.color : 'var(--grey)');
    if (!selTag) {
      box.appendChild(el('p', { class: 'results-empty', text: 'Pick a tag below to see the videos that share it.' }));
      return;
    }
    var clear = el('button', { type: 'button', class: 'link-btn', text: 'Clear the tag' });
    clear.addEventListener('click', function(){ selectTag(null, false); });
    var n = selTag.videos.length;
    box.appendChild(el('div', { class: 'results-head' }, [
      el('span', { class: 'chip', tag: selTag.color, text: selTag.cat.name + ': ' + selTag.name }),
      anyTags ? el('h3', { text: n + (n === 1 ? ' video' : ' videos') }) : null,
      clear
    ]));
    if (!anyTags) {
      box.appendChild(el('p', {}, [el('span', { class: 'fill', text: '[fill here: add the tags of each video in data.js]' })]));
    } else if (n === 0) {
      box.appendChild(el('p', { class: 'results-empty', text: 'No video has this tag.' }));
    } else {
      var g = el('div', { class: 'vgrid' });
      selTag.videos.forEach(function(v){ g.appendChild(videoCard(v, function(){ selectVideo(v, true); })); });
      box.appendChild(g);
    }
  }

  function selectTag(tag, scroll){
    selTag = tag;
    Array.prototype.forEach.call(document.querySelectorAll('.tag-card'), function(c){
      c.setAttribute('aria-pressed', tag && c.getAttribute('data-tag') === tag.id ? 'true' : 'false');
    });
    renderResults();
    if (scroll) scrollTo($('tag-results'));
  }

  /* ---------- browse by video ---------- */
  var selVideo = null;

  D.videos.forEach(function(v){
    $('video-grid').appendChild(videoCard(v, function(){
      selectVideo(v, true);
    }));
  });

  function renderVideo(v){
    var box = $('video-detail');
    box.textContent = '';
    var idx = D.videos.indexOf(v);

    var video = el('video', { controls: true, playsinline: true, preload: 'metadata', src: v.src });
    var msg = el('p', { class: 'vmsg', hidden: true, text: 'The video file ' + v.src + ' could not be loaded. Add it to the videos folder.' });
    video.addEventListener('error', function(){ msg.hidden = false; });
    // Use the thumbnail as the poster only if it exists
    var poster = new Image();
    poster.onload = function(){ video.setAttribute('poster', v.thumb); };
    poster.src = v.thumb;

    var rows = el('dl', { class: 'tagrows' });
    var shown = false;
    D.categories.forEach(function(cat){
      var t = v.tags.filter(function(x){ return x.cat === cat; })[0];
      if (!t) return;
      shown = true;
      var chip = el('button', { type: 'button', class: 'chip', tag: t.color, text: t.name, title: 'See all videos tagged ' + t.name });
      chip.addEventListener('click', function(){ selectTag(t, true); });
      rows.appendChild(el('div', { class: 'tagrow' }, [el('dt', { text: cat.name }), el('dd', {}, [chip])]));
    });
    if (!shown) rows.appendChild(el('p', {}, [el('span', { class: 'fill', text: '[fill here: add the tags of video ' + v.id + ' in data.js]' })]));

    var dl = el('a', { class: 'btn', href: v.src, download: v.fileName, text: 'Download this video' });
    var prev = el('button', { type: 'button', class: 'btn ghost', text: 'Previous' });
    var next = el('button', { type: 'button', class: 'btn ghost', text: 'Next' });
    prev.addEventListener('click', function(){ selectVideo(D.videos[(idx + N - 1) % N], false); });
    next.addEventListener('click', function(){ selectVideo(D.videos[(idx + 1) % N], false); });

    box.appendChild(el('div', { class: 'player' }, [video, msg]));
    box.appendChild(el('div', { class: 'vinfo' }, [
      el('h3', { text: v.title || 'Video ' + v.id }),
      v.credit ? el('p', { class: 'credit', text: 'Source: ' + v.credit }) : null,
      rows,
      el('div', { class: 'vactions' }, [dl, prev, next])
    ]));
  }

  function selectVideo(v, scroll){
    selVideo = v;

    Array.prototype.forEach.call(document.querySelectorAll('#video-grid .vcard'), function(c){
      c.setAttribute('aria-pressed', c.getAttribute('data-video') === v.id ? 'true' : 'false');
    });

    renderVideo(v);

    if (scroll) {
      scrollTo($('video-detail'));
    }
  }

  /* ---------- file names from video titles ---------- */
  // Windows and macOS do not allow some characters in file names, so ':' becomes ' -' and the others are removed.
  var usedNames = {};
  function safeName(title, fallback){
    var s = String(title || '').replace(/:/g, ' -').replace(/[<>"\/\\|?*\u0000-\u001f]/g, '').replace(/\s+/g, ' ').replace(/[. ]+$/, '').trim();
    return s || fallback;
  }
  D.videos.forEach(function(v){
    var ext = (v.src.match(/\.[a-z0-9]+$/i) || ['.mp4'])[0];
    var base = safeName(v.title, 'tAIsty_' + v.id), name = base + ext, n = 2;
    while (usedNames[name.toLowerCase()]) { name = base + ' (' + (n++) + ')' + ext; }   // two videos with the same title
    usedNames[name.toLowerCase()] = true;
    v.fileName = name;
  });

  function saveBlob(blob, name){
    var url = URL.createObjectURL(blob);
    var a = el('a', { href: url, download: name });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function(){ URL.revokeObjectURL(url); }, 10000);
  }

  /* ---------- tags table (CSV) ---------- */
  function csvCell(s){ s = String(s == null ? '' : s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  function tagsCsv(){
    var head = ['video_id', 'title', 'file'].concat(D.categories.map(function(c){ return c.name; }));
    var lines = [head.map(csvCell).join(',')];
    D.videos.forEach(function(v){
      var row = [v.id, v.title || '', v.fileName];
      D.categories.forEach(function(cat){
        var t = v.tags.filter(function(x){ return x.cat === cat; })[0];
        row.push(t ? t.name : '');
      });
      lines.push(row.map(csvCell).join(','));
    });
    return '﻿' + lines.join('\r\n') + '\r\n';
  }
  $('csv-btn').addEventListener('click', function(){
    saveBlob(new Blob([tagsCsv()], { type: 'text/csv;charset=utf-8' }), 'tAIsty_tags.csv');
  });

  /* ---------- the dataset zip, built in the browser ---------- */
  // Simple "store" zip (no compression, videos are already compressed). Limit: 4 GB in total.
  var crcTable = (function(){
    var t = [], c, n, k;
    for (n = 0; n < 256; n++){ c = n; for (k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); t[n] = c >>> 0; }
    return t;
  })();
  function crc32(bytes){
    var c = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) c = crcTable[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  function buildZip(files){            // files: [{ name, data: Uint8Array | Blob-less bytes }]
    var enc = new TextEncoder(), now = new Date();
    var dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    var dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    var parts = [], central = [], offset = 0;
    files.forEach(function(f){
      var name = enc.encode(f.name), size = f.data.length, crc = crc32(f.data);
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, dosTime, true); h.setUint16(12, dosDate, true); h.setUint32(14, crc, true);
      h.setUint32(18, size, true); h.setUint32(22, size, true); h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
      parts.push(h.buffer, name, f.data);
      var c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
      c.setUint16(12, dosTime, true); c.setUint16(14, dosDate, true); c.setUint32(16, crc, true);
      c.setUint32(20, size, true); c.setUint32(24, size, true); c.setUint16(28, name.length, true);
      c.setUint32(42, offset, true);
      central.push(c.buffer, name);
      offset += 30 + name.length + size;
    });
    var centralSize = 0;
    central.forEach(function(p){ centralSize += p.byteLength !== undefined ? p.byteLength : p.length; });
    var e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
    e.setUint32(12, centralSize, true); e.setUint32(16, offset, true);
    return new Blob(parts.concat(central, [e.buffer]), { type: 'application/zip' });
  }

  var dsBtn = $('dataset-btn'), dsBar = $('dataset-bar'), dsFill = $('dataset-fill'), dsStatus = $('dataset-status');
  function dsSay(msg){ dsStatus.textContent = msg; }
  function buildDataset(){
    // If datasetUrl is set in data.js the zip is hosted elsewhere, so just go there.
    if (C.datasetUrl) { window.location.href = C.datasetUrl; return; }
    if (location.protocol === 'file:') {
      dsSay('The zip cannot be built from a file opened directly. Use Live Server in VS Code, or the published site.');
      return;
    }
    dsBtn.disabled = true; dsBar.hidden = false; dsFill.style.width = '0%';
    var files = [], missing = [], done = 0, total = D.videos.length + 1;
    function tick(){ done++; dsFill.style.width = Math.round(done / total * 100) + '%'; }
    // one video at a time, to keep memory use low
    var chain = Promise.resolve();
    D.videos.forEach(function(v, i){
      chain = chain.then(function(){
        dsSay('Collecting video ' + (i + 1) + ' of ' + D.videos.length + ': ' + (v.title || v.id) + '…');
        return fetch(v.src).then(function(r){
          if (!r.ok) throw new Error(r.status);
          return r.arrayBuffer();
        }).then(function(buf){
          files.push({ name: v.fileName, data: new Uint8Array(buf) });
        }).catch(function(){ missing.push(v.fileName); }).then(tick);
      });
    });
    chain.then(function(){
      if (!files.length) throw new Error('none');
      files.push({ name: 'tAIsty_tags.csv', data: new TextEncoder().encode(tagsCsv()) });
      dsSay('Building the zip…');
      var blob = buildZip(files);
      tick();
      saveBlob(blob, C.datasetFileName || 'tAIsty_dataset.zip');
      dsSay(missing.length
        ? 'Done, but ' + missing.length + ' video(s) could not be found in the videos folder and are not in the zip: ' + missing.join(', ')
        : 'Done: the zip has ' + (files.length - 1) + ' videos and the tags table.');
    }).catch(function(){
      dsSay('The videos could not be loaded, so the zip was not made. Check that the files are in the videos folder and that the names in data.js match.');
    }).then(function(){
      dsBtn.disabled = false;
      setTimeout(function(){ dsBar.hidden = true; }, 1500);
    });
  }
  dsBtn.addEventListener('click', buildDataset);

  /* ---------- copy the prompt ---------- */
  $('copy-prompt').addEventListener('click', function(){
    var promptBox = $('prompt-text');
    var text = promptBox.value.trim();
    var status = $('copy-status');

    function showStatus(message){
      status.textContent = message;

      setTimeout(function(){
        status.textContent = '';
      }, 3000);
    }

    function fallback(){
      promptBox.hidden = false;
      promptBox.focus();
      promptBox.select();

      showStatus('Copy is blocked here. The prompt is selected, so copy it with your keyboard.');

      setTimeout(function(){
        promptBox.hidden = true;
      }, 3000);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function(){
        showStatus('Copied.');
      }, fallback);
    } else {
      fallback();
    }
  });

  /* ---------- start ---------- */
  selectTag(null, false);
  selectVideo(D.videos[0], false);
})();
