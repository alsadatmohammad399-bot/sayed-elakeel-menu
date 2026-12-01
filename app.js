window.__startMenu = function () {
  var qty = {}, mode = 'delivery';
  var $ = function (id) { return document.getElementById(id); };
  var ar = function (n) { return n.toLocaleString('ar-EG'); };
  var all = []; cats.forEach(function (c) { c.items.forEach(function (i) { all.push(i); }); });
  $('logoimg').src = IMG.logo;
  var fav = document.createElement('link'); fav.rel = 'icon'; fav.href = IMG.logo; document.head.appendChild(fav);
  $('callbtn').href = 'tel:+' + PHONE; $('callbtn').innerHTML = 'اتصل <bdi dir="ltr">' + PHONE_LOCAL + '</bdi>';
  $('chips').innerHTML = cats.map(function (c) { return '<button type="button" data-c="' + c.id + '">' + c.title + '</button>'; }).join('');
  var cards = [], byId = {};
  cats.forEach(function (c) { c.cards = []; c.items.forEach(function (i) { byId[i.id] = i; var last = c.cards[c.cards.length - 1]; if (i.v && last && last.g === i.g) last.items.push(i); else { var cd = { key: 'c' + cards.length, g: i.v ? i.g : i.name, items: [i], sel: 0 }; c.cards.push(cd); cards.push(cd); } }); });
  function lname(i) { return i.v ? i.g + ' (' + i.v + ')' : i.name; }
  $('menu').innerHTML = cats.map(function (c) {
    return '<section class="cat" id="cat-' + c.id + '"><div class="cathead"><span class="orn"></span><h2>' + c.title + '</h2><span class="orn"></span></div><ul class="grid">' +
      c.cards.map(function (cd) {
        var i = cd.items[0];
        return '<li id="' + cd.key + '">' + (i.photoUrl ? '<img class="ph" src="' + i.photoUrl + '" alt="' + cd.g + '" loading="lazy" width="170" height="170">' : i.photo ? '<img class="ph" src="' + IMG[i.photo] + '" alt="' + cd.g + '" loading="lazy" width="170" height="170">' : '<div class="ph ico" aria-hidden="true">🍽</div>') +
          '<div class="nm">' + cd.g + '</div>' + (i.note ? '<div class="nt">' + i.note + '</div>' : '') +
          (cd.items.length > 1 ? '<div class="sz">' + cd.items.map(function (x, k) { return '<button type="button" data-s="' + cd.key + '" data-k="' + k + '">' + x.v + '</button>'; }).join('') + '</div>' : '') +
          '<div class="row"><span class="pr"></span><span class="ctl"></span></div></li>';
      }).join('') + '</ul></section>';
  }).join('');
  $('foot').innerHTML = '<b>' + NAME + '</b><p>مول الفيوتشر الدور الأرضي · إسكان المستقبل 63 · مدينة الشروق</p><p>يقدم مع المشاوي عيش وسلطات</p><p>للطلب والتوصيل: <bdi dir="ltr">' + PHONE_LOCAL + '</bdi></p>';
  function ctl(i) {
    var q = qty[i.id] || 0;
    return q > 0 ? '<span class="step"><button type="button" data-d="1" data-id="' + i.id + '" aria-label="زوّد">+</button><em>' + ar(q) + '</em><button type="button" data-d="-1" data-id="' + i.id + '" aria-label="قلّل">−</button></span>'
      : '<button type="button" class="add" data-d="1" data-id="' + i.id + '">أضف</button>';
  }
  function render() {
    var count = 0, total = 0, lines = [];
    cards.forEach(function (cd) {
      var li = $(cd.key), cur = cd.items[cd.sel], on = false;
      cd.items.forEach(function (i) { var q = qty[i.id] || 0; if (q > 0) { on = true; count += q; total += i.price * q; lines.push([i, q]); } });
      li.querySelector('.pr').textContent = ar(cur.price) + ' جنيه'; li.querySelector('.ctl').innerHTML = ctl(cur); li.classList.toggle('on', on);
      li.querySelectorAll('.sz button').forEach(function (b, k) { b.classList.toggle('on', k === cd.sel); });
    });
    $('heroCount').textContent = ar(count);
    $('lines').innerHTML = lines.length ? lines.map(function (l) { return '<div class="line"><span>' + lname(l[0]) + ' × ' + ar(l[1]) + '</span><span>' + ar(l[0].price * l[1]) + ' جنيه</span></div>'; }).join('') +
      '<div class="total"><span>الإجمالي</span><span>' + ar(total) + ' جنيه</span></div><p class="hint">سعر التوصيل يتحدد من المطعم.</p>' : '<p class="hint">لسه مفيش أصناف. اختار من المنيو.</p>';
    $('bar').hidden = count === 0; $('barCount').textContent = ar(count) + ' صنف'; $('barTotal').textContent = ar(total) + ' جنيه';
    return { count: count, total: total, lines: lines };
  }
  function problem(s) {
    var ph = $('phone').value.replace(/[\s-]/g, '');
    if (!s.count) return 'ضيف أصناف للطلب الأول';
    if (!$('name').value.trim()) return 'اكتب اسمك';
    if (!/^(\+?20|0)?1[0-9]{9}$/.test(ph)) return 'اكتب رقم موبايل صحيح';
    if (mode === 'delivery' && !$('address').value.trim()) return 'اكتب عنوان التوصيل';
    return '';
  }
  function message(s) {
    var o = ['*طلب جديد - ' + NAME + '*', ''];
    s.lines.forEach(function (l) { o.push('• ' + lname(l[0]) + ' × ' + l[1] + ' = ' + l[0].price * l[1] + ' جنيه'); });
    o.push('', '*الإجمالي: ' + s.total + ' جنيه*', '', 'الاسم: ' + $('name').value.trim(), 'الموبايل: ' + $('phone').value.trim());
    if (mode === 'delivery') o.push('النوع: توصيل', 'العنوان: ' + $('address').value.trim(), '(سعر التوصيل يتحدد من المطعم)'); else o.push('النوع: استلام من المطعم');
    if ($('notes').value.trim()) o.push('ملاحظات: ' + $('notes').value.trim());
    return o.join('\n');
  }
  function refresh() { document.querySelectorAll('.seg button').forEach(function (e) { e.classList.toggle('on', e.dataset.mode === mode); }); $('addrWrap').hidden = mode !== 'delivery'; }
  var go = function (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button, a'); if (!t) return;
    if (t.dataset.d) { qty[t.dataset.id] = Math.max(0, (qty[t.dataset.id] || 0) + Number(t.dataset.d)); $('err').hidden = true; render(); }
    else if (t.dataset.s) { cards.forEach(function (cd) { if (cd.key === t.dataset.s) cd.sel = +t.dataset.k; }); render(); }
    else if (t.dataset.c) go($('cat-' + t.dataset.c));
    else if (t.dataset.mode) { mode = t.dataset.mode; refresh(); }
    else if (t.id === 'goCart' || t.id === 'barBtn') go($('cart'));
    else if (t.id === 'send') { var s = render(), p = problem(s); if (p) { e.preventDefault(); $('err').textContent = p; $('err').hidden = false; return; } t.href = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(message(s)); }
  });
  refresh(); render();
};
