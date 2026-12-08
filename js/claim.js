/* Bithood $BTH claim panel.
   CONFIG runs in PLACEHOLDER mode until $BTH launches on RobinWifHat.
   Fill claimContract and token with live addresses tonight to wake claim buttons.
   While any address stays empty, this panel only reads allocations and
   shows a Claim opens soon status. */
var CONFIG = {
  claimContract: "", // PLACEHOLDER: BithClaim contract address, filled after launch tonight
  token: "",         // PLACEHOLDER: $BTH token address from RobinWifHat, filled after launch tonight
  weth: "0x0Bd7D308f8E1639FAb988df18A8011f41EAcAD73",
  feeWethLabel: "a small claim fee in WETH",
  chainId: 4663,
  chainHex: "0x1237",
  chainName: "Robinhood Chain",
  rpcUrl: "https://rpc.mainnet.chain.robinhood.com"
};

(function () {
  var statusEl = document.getElementById('claimStatus');
  var feeEl = document.getElementById('claimFeeLine');
  var connectBtn = document.getElementById('connectBtn');
  var walletLine = document.getElementById('walletLine');
  var form = document.getElementById('claimCheckForm');
  var addrInput = document.getElementById('claimAddr');
  var noteEl = document.getElementById('claimNote');
  var waves = [
    { n: 1, file: 'data/claim1.json', info: document.getElementById('wave1Info'), btn: document.getElementById('claim1Btn'), data: null },
    { n: 2, file: 'data/claim2.json', info: document.getElementById('wave2Info'), btn: document.getElementById('claim2Btn'), data: null }
  ];
  if (!statusEl || !connectBtn) return;

  var CLAIM_ABI = [
    'function claim(uint256 amount, bytes32[] proof)',
    'function hasClaimed(uint256 round, address account) view returns (bool)',
    'function currentRound() view returns (uint256)',
    'function claimOpen() view returns (bool)',
    'function claimFeeWei() view returns (uint256)'
  ];
  var ERC20_ABI = [
    'function allowance(address owner, address spender) view returns (uint256)',
    'function approve(address spender, uint256 amount) returns (bool)'
  ];

  var account = null;
  var provider = null;
  var readAddr = null;

  function isAddr(a) { return /^0x[0-9a-fA-F]{40}$/.test(a || ''); }
  function ready() { return isAddr(CONFIG.claimContract) && isAddr(CONFIG.token); }
  function fmt(n) { return Number(n).toLocaleString('en-US'); }

  feeEl.textContent = 'Fee per claim: ' + CONFIG.feeWethLabel;
  if (ready()) {
    statusEl.textContent = 'Connect a wallet to claim';
  } else {
    statusEl.textContent = 'Claim opens soon';
  }

  function load(path, done) {
    fetch(path).then(function (r) { return r.json(); }).then(done).catch(function () { done({}); });
  }
  waves.forEach(function (w) { load(w.file, function (d) { w.data = d || {}; }); });

  function entryFor(w, addr) {
    if (!w.data || !addr) return null;
    var v = w.data[addr.toLowerCase()];
    if (v === undefined || v === null) return null;
    if (typeof v === 'object') return { amount: String(v.amount), proof: v.proof || [] };
    return { amount: String(v), proof: [] };
  }

  function refreshButtons() {
    waves.forEach(function (w) {
      var e = readAddr ? entryFor(w, readAddr) : null;
      w.btn.disabled = !(ready() && account && readAddr && account.toLowerCase() === readAddr.toLowerCase() && e);
    });
  }

  function renderAlloc(addr) {
    readAddr = addr;
    waves.forEach(function (w) {
      var e = entryFor(w, addr);
      if (!w.data) {
        w.info.textContent = 'Registry still reading. Try again in a second.';
      } else if (e) {
        w.info.innerHTML = 'Allocation: <b>' + fmt(e.amount) + ' $BTH</b> recorded for this wallet in wave ' + w.n + '.';
      } else {
        w.info.textContent = 'No wave ' + w.n + ' allocation recorded for this wallet.';
      }
    });
    refreshButtons();
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var a = (addrInput.value || '').trim();
    if (!isAddr(a)) {
      waves.forEach(function (w) { w.info.textContent = 'Address reads invalid. Paste a full wallet address: 0x plus 40 characters.'; });
      return;
    }
    renderAlloc(a);
  });

  async function ensureChain() {
    try {
      await window.ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: CONFIG.chainHex }] });
    } catch (e) {
      if (e && e.code === 4902) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{ chainId: CONFIG.chainHex, chainName: CONFIG.chainName, rpcUrls: [CONFIG.rpcUrl], nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 } }]
        });
      } else { throw e; }
    }
  }

  connectBtn.addEventListener('click', async function () {
    if (!window.ethereum) {
      statusEl.textContent = 'No wallet found in this browser';
      walletLine.textContent = 'Open this page inside a wallet browser, or paste an address above to read allocations.';
      return;
    }
    if (typeof ethers === 'undefined') {
      statusEl.textContent = 'Claim library still loading';
      walletLine.textContent = 'Wait a second, then tap Connect Wallet again.';
      return;
    }
    try {
      await ensureChain();
      provider = new ethers.BrowserProvider(window.ethereum);
      var signer = await provider.getSigner();
      account = await signer.getAddress();
      walletLine.textContent = 'Connected: ' + account;
      statusEl.textContent = ready() ? 'Wallet connected' : 'Claim opens soon';
      if (ready()) statusEl.classList.add('open');
      addrInput.value = account;
      renderAlloc(account);
    } catch (e) {
      walletLine.textContent = 'Connection rejected in wallet. Nothing was signed.';
    }
  });

  async function doClaim(w) {
    var e = readAddr ? entryFor(w, readAddr) : null;
    if (!ready() || !account || !e) return;
    w.btn.disabled = true;
    try {
      provider = provider || new ethers.BrowserProvider(window.ethereum);
      var signer = await provider.getSigner();
      var claim = new ethers.Contract(CONFIG.claimContract, CLAIM_ABI, signer);
      var round = Number(await claim.currentRound());
      var open = await claim.claimOpen();
      if (!open || round !== w.n) {
        noteEl.textContent = 'Wave ' + w.n + ' is not an open round yet. Status above updates as soon as a wave opens.';
        return;
      }
      var done = await claim.hasClaimed(round, account);
      if (done) {
        w.info.textContent = 'Wave ' + w.n + ' already claimed for this wallet.';
        return;
      }
      var fee = await claim.claimFeeWei();
      if (fee > 0n) {
        var weth = new ethers.Contract(CONFIG.weth, ERC20_ABI, signer);
        var allow = await weth.allowance(account, CONFIG.claimContract);
        if (allow < fee) {
          noteEl.textContent = 'Approve a claim fee in WETH in your wallet, then claim.';
          var atx = await weth.approve(CONFIG.claimContract, fee);
          await atx.wait();
        }
      }
      noteEl.textContent = 'Sign a claim in your wallet.';
      var amount = ethers.parseUnits(e.amount, 18);
      var tx = await claim.claim(amount, e.proof);
      noteEl.textContent = 'Claim sent. Waiting for confirmation.';
      await tx.wait();
      w.info.innerHTML = 'Claimed: <b>' + fmt(e.amount) + ' $BTH</b> now sits in your wallet.';
      noteEl.textContent = 'Wave ' + w.n + ' claim confirmed on Robinhood Chain.';
    } catch (err) {
      noteEl.textContent = 'Claim stopped: ' + ((err && (err.shortMessage || err.message)) || 'wallet rejected a signature') + '';
    } finally {
      refreshButtons();
    }
  }

  waves.forEach(function (w) {
    w.btn.addEventListener('click', function () { doClaim(w); });
  });
})();
