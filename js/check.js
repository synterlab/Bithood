(function () {
  var form = document.getElementById('checkForm');
  if (!form) return;
  var input = document.getElementById('checkAddr');
  var box = document.getElementById('checkResult');
  var counts = document.getElementById('checkCounts');
  var GTD = null, WL = null;
  function load(path, done) {
    fetch(path).then(function (r) { return r.json(); }).then(done).catch(function () { done([]); });
  }
  load('data/gtd.json', function (d) { GTD = d; tick(); });
  load('data/wl.json', function (d) { WL = d; tick(); });
  function tick() {
    if (GTD && WL && counts) {
      counts.textContent = 'Recorded now: GTD ' + GTD.length + ' of 200 · WL ' + WL.length + ' recorded · One seat per wallet';
    }
  }
  function show(kind, head, body) {
    box.hidden = false;
    box.className = 'checkresult ' + kind;
    box.innerHTML = '<b>' + head + '</b><span>' + body + '</span>';
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var a = (input.value || '').trim().toLowerCase();
    if (!/^0x[0-9a-f]{40}$/.test(a)) {
      show('bad', 'Address reads invalid', 'Paste a full wallet address: 0x plus 40 characters.');
      return;
    }
    if (!GTD || !WL) { show('wait', 'Registry still reading', 'Try again in a second.'); return; }
    if (GTD.indexOf(a) !== -1) {
      show('ok', 'GTD · Guaranteed seat recorded', 'One mint, free plus gas, inside a GTD window on OpenSea. Stay close to @bithoodNFT_ for drop day and phase times in UTC.');
    } else if (WL.indexOf(a) !== -1) {
      show('ok', 'WL FCFS · Waitlist seat recorded', 'One mint, free plus gas, inside a WL FCFS window on OpenSea. Stay close to @bithoodNFT_ for drop day and phase times in UTC.');
    } else {
      show('no', 'Not recorded', 'No GTD or WL FCFS seat under this wallet yet. Rounds run on X at @bithoodNFT_; WL FCFS and Public phases still stand ahead.');
    }
  });
})();
