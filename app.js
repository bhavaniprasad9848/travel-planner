// ===== STATE =====
var flights   = [];
var hotels    = [];
var pois      = [];
var schedules = [];
var fid = 1, hid = 1, pid = 1, sid = 1;

// ===== INIT =====
updateOverview();

// ===== TAB NAVIGATION =====
function showTab(name, btn) {
  document.querySelectorAll('.section').forEach(function(s) {
    s.classList.remove('active');
  });
  document.querySelectorAll('.nav-tab').forEach(function(t) {
    t.classList.remove('active');
  });
  document.getElementById('sec-' + name).classList.add('active');
  btn.classList.add('active');
  if (name === 'budget') renderBudget();
  updateOverview();
}

// ===== FORMAT CURRENCY =====
function fmt(n) {
  return '$' + parseFloat(n || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// ===== OVERVIEW =====
function updateOverview() {
  document.getElementById('ov-flights').textContent = flights.length;
  document.getElementById('ov-hotels').textContent  = hotels.length;
  document.getElementById('ov-poi').textContent     = pois.length;

  var total = 0;
  flights.forEach(function(f) { total += parseFloat(f.cost || 0); });
  hotels.forEach(function(h) {
    var nights = getNights(h.cin, h.cout);
    total += parseFloat(h.cost || 0) * nights;
  });
  pois.forEach(function(p) { total += parseFloat(p.cost || 0); });

  document.getElementById('ov-budget').textContent = fmt(total);

  var s = document.getElementById('trip-start').value;
  var e = document.getElementById('trip-end').value;
  if (s && e) {
    var days = Math.max(0, Math.round((new Date(e) - new Date(s)) / 86400000));
    document.getElementById('ov-days').textContent = days + ' day' + (days !== 1 ? 's' : '');
  }
}

function getNights(cin, cout) {
  if (!cin || !cout) return 0;
  return Math.max(0, Math.round((new Date(cout) - new Date(cin)) / 86400000));
}

// ===== FLIGHTS =====
function addFlight() {
  var airline = document.getElementById('fl-airline').value.trim();
  var num     = document.getElementById('fl-num').value.trim();
  var from    = document.getElementById('fl-from').value.trim();
  var to      = document.getElementById('fl-to').value.trim();
  var date    = document.getElementById('fl-date').value;
  var dep     = document.getElementById('fl-dep').value;
  var arr     = document.getElementById('fl-arr').value;
  var conf    = document.getElementById('fl-conf').value.trim();
  var cost    = document.getElementById('fl-cost').value;

  if (!airline || !from || !to || !date) {
    alert('Please fill in airline, from, to, and date.');
    return;
  }

  flights.push({ id: fid++, airline, num, from, to, date, dep, arr, conf, cost });
  clearFlight();
  renderFlights();
  updateOverview();
}

function clearFlight() {
  ['fl-airline','fl-num','fl-from','fl-to','fl-date','fl-dep','fl-arr','fl-conf','fl-cost']
    .forEach(function(id) { document.getElementById(id).value = ''; });
}

function deleteFlight(id) {
  if (!confirm('Delete this flight?')) return;
  flights = flights.filter(function(f) { return f.id !== id; });
  renderFlights();
  updateOverview();
}

function renderFlights() {
  var el = document.getElementById('flights-list');
  if (!flights.length) {
    el.innerHTML = '<div class="empty">No flights added yet.</div>';
    return;
  }
  el.innerHTML = flights.map(function(f) {
    return (
      '<div class="item-card">' +
        '<div class="item-left">' +
          '<div class="item-title">' + esc(f.airline) + (f.num ? ' &middot; ' + esc(f.num) : '') +
            '<span class="badge badge-blue">Flight</span>' +
          '</div>' +
          '<div class="item-meta">' +
            esc(f.from) + ' &rarr; ' + esc(f.to) + ' &middot; ' + f.date +
            (f.dep ? ' &middot; Dep: ' + f.dep : '') +
            (f.arr ? ' &middot; Arr: ' + f.arr : '') +
            (f.conf ? '<br>Confirmation: ' + esc(f.conf) : '') +
            (f.cost ? '<br>Cost: ' + fmt(f.cost) : '') +
          '</div>' +
        '</div>' +
        '<button class="btn-danger" onclick="deleteFlight(' + f.id + ')">Delete</button>' +
      '</div>'
    );
  }).join('');
}

// ===== HOTELS =====
function addHotel() {
  var name = document.getElementById('ht-name').value.trim();
  var loc  = document.getElementById('ht-loc').value.trim();
  var cin  = document.getElementById('ht-in').value;
  var cout = document.getElementById('ht-out').value;
  var conf = document.getElementById('ht-conf').value.trim();
  var cost = document.getElementById('ht-cost').value;

  if (!name || !cin || !cout) {
    alert('Please fill in hotel name, check-in and check-out dates.');
    return;
  }

  hotels.push({ id: hid++, name, loc, cin, cout, conf, cost });
  clearHotel();
  renderHotels();
  updateOverview();
}

function clearHotel() {
  ['ht-name','ht-loc','ht-in','ht-out','ht-conf','ht-cost']
    .forEach(function(id) { document.getElementById(id).value = ''; });
}

function deleteHotel(id) {
  if (!confirm('Delete this hotel?')) return;
  hotels = hotels.filter(function(h) { return h.id !== id; });
  renderHotels();
  updateOverview();
}

function renderHotels() {
  var el = document.getElementById('hotels-list');
  if (!hotels.length) {
    el.innerHTML = '<div class="empty">No hotels added yet.</div>';
    return;
  }
  el.innerHTML = hotels.map(function(h) {
    var nights = getNights(h.cin, h.cout);
    var total  = parseFloat(h.cost || 0) * nights;
    return (
      '<div class="item-card">' +
        '<div class="item-left">' +
          '<div class="item-title">' + esc(h.name) +
            '<span class="badge badge-teal">Hotel</span>' +
          '</div>' +
          '<div class="item-meta">' +
            (h.loc ? esc(h.loc) + ' &middot; ' : '') +
            h.cin + ' &rarr; ' + h.cout + ' (' + nights + ' night' + (nights !== 1 ? 's' : '') + ')' +
            (h.conf ? '<br>Confirmation: ' + esc(h.conf) : '') +
            (h.cost ? '<br>' + fmt(h.cost) + '/night &middot; Total: ' + fmt(total) : '') +
          '</div>' +
        '</div>' +
        '<button class="btn-danger" onclick="deleteHotel(' + h.id + ')">Delete</button>' +
      '</div>'
    );
  }).join('');
}

// ===== POINTS OF INTEREST =====
function addPOI() {
  var name  = document.getElementById('poi-name').value.trim();
  var cat   = document.getElementById('poi-cat').value;
  var addr  = document.getElementById('poi-addr').value.trim();
  var cost  = document.getElementById('poi-cost').value;
  var notes = document.getElementById('poi-notes').value.trim();

  if (!name) {
    alert('Please enter a place name.');
    return;
  }

  pois.push({ id: pid++, name, cat, addr, cost, notes });
  clearPOI();
  renderPOIs();
  updateOverview();
}

function clearPOI() {
  ['poi-name','poi-addr','poi-cost','poi-notes']
    .forEach(function(id) { document.getElementById(id).value = ''; });
}

function deletePOI(id) {
  if (!confirm('Delete this place?')) return;
  pois = pois.filter(function(p) { return p.id !== id; });
  renderPOIs();
  updateOverview();
}

function renderPOIs() {
  var el = document.getElementById('poi-list');
  if (!pois.length) {
    el.innerHTML = '<div class="empty">No places added yet.</div>';
    return;
  }
  el.innerHTML = pois.map(function(p) {
    return (
      '<div class="item-card">' +
        '<div class="item-left">' +
          '<div class="item-title">' + esc(p.name) +
            '<span class="badge badge-amber">' + esc(p.cat) + '</span>' +
          '</div>' +
          '<div class="item-meta">' +
            (p.addr ? esc(p.addr) : '') +
            (p.cost ? ' &middot; Est. cost: ' + fmt(p.cost) : '') +
            (p.notes ? '<br>' + esc(p.notes) : '') +
          '</div>' +
        '</div>' +
        '<button class="btn-danger" onclick="deletePOI(' + p.id + ')">Delete</button>' +
      '</div>'
    );
  }).join('');
}

// ===== SCHEDULE =====
function addSchedule() {
  var date = document.getElementById('sc-date').value;
  var time = document.getElementById('sc-time').value;
  var act  = document.getElementById('sc-act').value.trim();
  var dur  = document.getElementById('sc-dur').value.trim();

  if (!date || !act) {
    alert('Please enter a date and activity.');
    return;
  }

  schedules.push({ id: sid++, date, time, act, dur });
  schedules.sort(function(a, b) {
    return (a.date + a.time).localeCompare(b.date + b.time);
  });
  clearSchedule();
  renderSchedule();
}

function clearSchedule() {
  ['sc-date','sc-time','sc-act','sc-dur']
    .forEach(function(id) { document.getElementById(id).value = ''; });
}

function deleteSchedule(id) {
  schedules = schedules.filter(function(s) { return s.id !== id; });
  renderSchedule();
}

function renderSchedule() {
  var el = document.getElementById('schedule-list');
  if (!schedules.length) {
    el.innerHTML = '<div class="empty">No schedule items yet.</div>';
    return;
  }

  var byDay = {};
  schedules.forEach(function(s) {
    if (!byDay[s.date]) byDay[s.date] = [];
    byDay[s.date].push(s);
  });

  el.innerHTML = Object.keys(byDay).map(function(day) {
    var items = byDay[day].map(function(s) {
      return (
        '<div class="sched-item">' +
          '<div class="sched-time">' + (s.time || '--:--') + '</div>' +
          '<div class="sched-desc">' + esc(s.act) +
            (s.dur ? ' <span style="color:#888480;font-size:11px">(' + esc(s.dur) + ')</span>' : '') +
          '</div>' +
          '<button class="btn-danger" onclick="deleteSchedule(' + s.id + ')">X</button>' +
        '</div>'
      );
    }).join('');
    return (
      '<div class="sched-day">' +
        '<div class="sched-day-title">' + day + '</div>' +
        items +
      '</div>'
    );
  }).join('');
}

// ===== BUDGET =====
function renderBudget() {
  var budget = parseFloat(document.getElementById('budget-total').value || 0);

  var flightCost = 0, hotelCost = 0, poiCost = 0;
  flights.forEach(function(f) { flightCost += parseFloat(f.cost || 0); });
  hotels.forEach(function(h) {
    var nights = getNights(h.cin, h.cout);
    hotelCost += parseFloat(h.cost || 0) * nights;
  });
  pois.forEach(function(p) { poiCost += parseFloat(p.cost || 0); });

  var used      = flightCost + hotelCost + poiCost;
  var remaining = budget - used;
  var pct       = budget > 0 ? Math.min(100, Math.round((used / budget) * 100)) : 0;

  document.getElementById('b-total').textContent     = fmt(budget);
  document.getElementById('b-flights').textContent   = fmt(flightCost);
  document.getElementById('b-hotels').textContent    = fmt(hotelCost);
  document.getElementById('b-poi').textContent       = fmt(poiCost);
  document.getElementById('b-remaining').textContent = fmt(remaining);
  document.getElementById('b-remaining').className   = 'metric-val ' + (remaining >= 0 ? 'green' : 'red');
  document.getElementById('b-used-label').textContent = fmt(used) + ' used';
  document.getElementById('b-pct-label').textContent  = pct + '%';

  var bar = document.getElementById('b-progress');
  bar.style.width = pct + '%';
  bar.className   = 'progress-fill' + (pct >= 100 ? ' danger' : pct >= 80 ? ' warn' : '');
}

// ===== UTILITY: ESCAPE HTML =====
function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g,  '&#039;');
}
