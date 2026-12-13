import { VEHICLES_CATALOG, getVehicleById } from './vehicles.js';

export class HudController {
  constructor(callbacks) {
    this.cb = callbacks;
    this.el = {
      speed: document.getElementById('speed-display'),
      distance: document.getElementById('distance-display'),
      fuel: document.getElementById('fuel-display'),
      fuelBar: document.getElementById('fuel-bar-fill'),
      wallet: document.getElementById('wallet-display'),
      toast: document.getElementById('toast-banner'),
      biomeBanner: document.getElementById('biome-banner'),
      biomeTitle: document.getElementById('biome-title'),
      biomeSub: document.getElementById('biome-sub'),
      statusBanner: document.getElementById('status-banner'),
      signalPill: document.getElementById('signal-pill'),
      gasAlert: document.getElementById('gas-alert'),
      refuelOverlay: document.getElementById('refuel-overlay'),
      refuelText: document.getElementById('refuel-text'),
      refuelBar: document.getElementById('refuel-bar-fill'),
      bustedOverlay: document.getElementById('busted-overlay'),
      bustedTimer: document.getElementById('busted-timer'),
      racePrompt: document.getElementById('race-prompt'),
      raceHud: document.getElementById('race-hud'),
      racePos: document.getElementById('race-pos'),
      raceDist: document.getElementById('race-dist'),
      raceGap: document.getElementById('race-gap'),
      raceCountdown: document.getElementById('race-countdown'),
      raceResult: document.getElementById('race-result'),
      raceResultTitle: document.getElementById('race-result-title'),
      raceResultDetails: document.getElementById('race-result-details'),
      dealershipModal: document.getElementById('dealership-modal'),
      dealershipWallet: document.getElementById('dealership-wallet'),
      dealershipCards: document.getElementById('dealership-cards'),
      storageModal: document.getElementById('storage-modal'),
      storageCount: document.getElementById('storage-count'),
      storageCards: document.getElementById('storage-cards'),
      resetModal: document.getElementById('reset-modal'),
      btnMute: document.getElementById('btn-mute'),
      btnCam: document.getElementById('btn-camera'),
      btnAccount: document.getElementById('btn-account'),
      accountModal: document.getElementById('account-modal'),
      accountActiveLabel: document.getElementById('account-active-label'),
      accountList: document.getElementById('account-list'),
      accountInput: document.getElementById('account-name-input'),
    };

    this.toastTimer = 0;
    this.biomeTimer = 0;
    this.countdownTimer = 0;
    this.isDealershipOpen = false;
    this.isStorageOpen = false;

    document.getElementById('btn-account').onclick = () => this.cb.onOpenAccounts();
    document.getElementById('btn-close-account').onclick = () => this.closeAccounts();
    document.getElementById('btn-create-account').onclick = () => {
      const name = this.el.accountInput.value.trim();
      if (name) {
        this.el.accountInput.value = '';
        this.cb.onSwitchAccount(name);
      }
    };
    document.getElementById('btn-storage').onclick = () => this.cb.onToggleStorage();
    document.getElementById('btn-camera').onclick = () => this.cb.onToggleCamera();
    document.getElementById('btn-horn').onclick = () => this.cb.onHorn();
    document.getElementById('btn-mute').onclick = () => this.cb.onToggleMute();
    document.getElementById('btn-save').onclick = () => this.cb.onSave();
    document.getElementById('btn-reset').onclick = () => this.el.resetModal.classList.remove('hidden');
    document.getElementById('btn-close-dealership').onclick = () => this.closeDealership();
    document.getElementById('btn-close-storage').onclick = () => this.closeStorage();
    document.getElementById('btn-confirm-reset').onclick = () => {
      this.el.resetModal.classList.add('hidden');
      this.cb.onReset();
    };
    document.getElementById('btn-cancel-reset').onclick = () => this.el.resetModal.classList.add('hidden');
  }

  update(dt, state) {
    const kmh = Math.round(Math.abs(state.speed) * 3.6);
    this.el.speed.textContent = `⚡ ${kmh} km/h`;

    const dist = Math.max(0, Math.round(state.distance));
    this.el.distance.textContent = dist < 1000 ? `🏁 DISTANCE: ${dist} m` : `🏁 DISTANCE: ${(dist / 1000).toFixed(2)} km`;

    const fuelPct = Math.round((state.fuel / state.maxFuel) * 100);
    this.el.fuel.textContent = `⛽ FUEL: ${fuelPct}% (${(state.fuel / 1000).toFixed(1)} km)`;
    this.el.fuelBar.style.width = `${Math.max(0, Math.min(100, fuelPct))}%`;
    const fCol = fuelPct > 45 ? '#00e676' : fuelPct > 20 ? '#ffca28' : '#ff5252';
    this.el.fuelBar.style.backgroundColor = fCol;
    this.el.fuel.style.color = fCol;

    this.el.wallet.textContent = `💰 WALLET: $${state.wallet}`;

    if (state.isBusted) {
      this.el.bustedOverlay.classList.remove('hidden');
      this.el.bustedTimer.textContent = `${state.bustedTimer.toFixed(1)}s`;
    } else {
      this.el.bustedOverlay.classList.add('hidden');
    }

    if (state.isRefueling) {
      this.el.refuelOverlay.classList.remove('hidden');
      this.el.refuelText.textContent = `${fuelPct}% (${(state.fuel / 1000).toFixed(2)} km)`;
      this.el.refuelBar.style.width = `${fuelPct}%`;
    } else {
      this.el.refuelOverlay.classList.add('hidden');
    }

    if (state.isBeingTowed && state.towReason === 'repair') {
      this.el.gasAlert.classList.remove('hidden');
      this.el.gasAlert.textContent = state.towPhase === 'repairing'
        ? `🔧 REPAIRING VEHICLE AT GARAGE... (${state.repairTimer.toFixed(1)}s)`
        : '🚚 CRASHED! TOW TRUCK TAKING YOU TO GARAGE...';
    } else if (state.isOutOfGas) {
      this.el.gasAlert.classList.remove('hidden');
      this.el.gasAlert.textContent = state.isBeingTowed
        ? '🚚 TOW TRUCK ON THE WAY TO GAS STATION...'
        : '⛽ OUT OF GAS! PRESS [T] TO CALL TOW TRUCK ($50)';
    } else {
      this.el.gasAlert.classList.add('hidden');
    }

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.el.toast.classList.add('hidden');
    }
    if (this.biomeTimer > 0) {
      this.biomeTimer -= dt;
      if (this.biomeTimer <= 0) this.el.biomeBanner.classList.add('hidden');
    }
    if (this.countdownTimer > 0) {
      this.countdownTimer -= dt;
      if (this.countdownTimer <= 0) this.el.raceCountdown.classList.add('hidden');
    }
  }

  showToast(msg, dur = 2.5) {
    this.el.toast.textContent = msg;
    this.el.toast.classList.remove('hidden');
    this.toastTimer = dur;
  }

  showBiomeBanner(biome) {
    this.el.biomeTitle.textContent = `${biome.icon} NOW ENTERING: ${biome.name.toUpperCase()} ${biome.icon}`;
    this.el.biomeSub.textContent = biome.subtitle;
    this.el.biomeBanner.style.borderColor = biome.accent;
    this.el.biomeBanner.classList.remove('hidden');
    this.biomeTimer = 4.5;
  }

  setMuteText(muted) {
    this.el.btnMute.textContent = muted ? '🔇 Sound: OFF' : '🔊 Sound: ON';
  }

  setCamText(modeName) {
    this.el.btnCam.textContent = `🎥 ${modeName} (C)`;
  }

  setAccountName(name) {
    this.el.btnAccount.textContent = `👤 ${name}`;
    this.el.accountActiveLabel.textContent = `Playing as: ${name}`;
  }

  openAccounts(activeName, accounts) {
    this.closeDealership();
    this.closeStorage();
    this.setAccountName(activeName);
    this.el.accountList.innerHTML = '';
    for (const acc of accounts) {
      const row = document.createElement('div');
      const isCur = acc.toLowerCase() === activeName.toLowerCase();
      row.className = `account-row${isCur ? ' active' : ''}`;

      const lbl = document.createElement('span');
      lbl.textContent = isCur ? `⭐ ${acc}` : `👤 ${acc}`;
      lbl.style.fontWeight = '700';

      const btn = document.createElement('button');
      btn.className = `hud-btn ${isCur ? 'btn-slate' : 'btn-cyan'}`;
      btn.textContent = isCur ? 'ACTIVE' : 'SWITCH';
      btn.disabled = isCur;
      if (!isCur) {
        btn.onclick = () => this.cb.onSwitchAccount(acc);
      }
      row.append(lbl, btn);
      this.el.accountList.appendChild(row);
    }
    this.el.accountModal.classList.remove('hidden');
  }

  closeAccounts() {
    this.el.accountModal.classList.add('hidden');
  }

  setTaxiStatus(text, borderColor = '#ff9800') {
    if (text) {
      this.el.statusBanner.textContent = text;
      this.el.statusBanner.style.borderColor = borderColor;
      this.el.statusBanner.classList.remove('hidden');
    } else {
      this.el.statusBanner.classList.add('hidden');
    }
  }

  setTrafficLightSignal(info) {
    if (!info) {
      this.el.signalPill.classList.add('hidden');
      return;
    }
    const dist = Math.max(0, Math.round(info.dist));
    if (info.phase === 'red') {
      this.el.signalPill.textContent = `🔴 RED LIGHT — STOP (${dist} m)`;
      this.el.signalPill.style.borderColor = '#ff1744';
      this.el.signalPill.style.color = '#ff8a80';
    } else if (info.phase === 'yellow') {
      this.el.signalPill.textContent = `🟡 YELLOW LIGHT — CAUTION (${dist} m)`;
      this.el.signalPill.style.borderColor = '#ffd600';
      this.el.signalPill.style.color = '#ffe57f';
    } else {
      this.el.signalPill.textContent = `🟢 GREEN LIGHT — GO! (${dist} m)`;
      this.el.signalPill.style.borderColor = '#00e676';
      this.el.signalPill.style.color = '#b9f6ca';
    }
    this.el.signalPill.classList.remove('hidden');
  }

  setRacePrompt(rivalName) {
    if (rivalName) {
      this.el.racePrompt.innerHTML = `🏁 PRESS <b>[R]</b> TO RACE ${rivalName}! (1 km • $500 PRIZE)`;
      this.el.racePrompt.classList.remove('hidden');
    } else {
      this.el.racePrompt.classList.add('hidden');
    }
  }

  showCountdown(text) {
    this.el.raceCountdown.textContent = text;
    this.el.raceCountdown.classList.remove('hidden');
    this.countdownTimer = 0.85;
  }

  updateRaceHud(pos, distM, gapM) {
    this.el.raceHud.classList.remove('hidden');
    this.el.racePos.textContent = pos;
    this.el.raceDist.textContent = `${Math.round(distM)} / 1000 m`;
    this.el.raceGap.textContent = gapM >= 0 ? `+${gapM} m` : `${gapM} m`;
  }

  showRaceResult(won, timeSec, prize) {
    this.el.raceResult.classList.remove('hidden');
    this.el.raceResultTitle.textContent = won ? '🏆 VICTORY! 1ST PLACE!' : '🥈 2ND PLACE';
    this.el.raceResultDetails.textContent = `Time: ${timeSec.toFixed(2)}s • +$${prize} Prize`;
  }

  hideRaceUi() {
    this.el.raceHud.classList.add('hidden');
    this.el.raceResult.classList.add('hidden');
  }

  openDealership(player) {
    this.closeStorage();
    this.isDealershipOpen = true;
    this.el.dealershipModal.classList.remove('hidden');
    this.renderDealership(player);
  }

  closeDealership() {
    this.isDealershipOpen = false;
    this.el.dealershipModal.classList.add('hidden');
  }

  openStorage(player) {
    this.closeDealership();
    this.isStorageOpen = true;
    this.el.storageModal.classList.remove('hidden');
    this.renderStorage(player);
  }

  closeStorage() {
    this.isStorageOpen = false;
    this.el.storageModal.classList.add('hidden');
  }

  renderDealership(player) {
    this.el.dealershipWallet.textContent = `💰 AVAILABLE FUNDS: $${player.wallet}`;
    this.el.dealershipCards.innerHTML = '';
    for (const v of VEHICLES_CATALOG) {
      const isCurrent = v.id === player.carId;
      const isOwned = player.ownedCars.includes(v.id);
      this.el.dealershipCards.appendChild(this._buildCard(v, isCurrent, isOwned, player.wallet, false));
    }
  }

  renderStorage(player) {
    const ownedList = VEHICLES_CATALOG.filter((v) => player.ownedCars.includes(v.id));
    this.el.storageCount.textContent = `Owned Cars: ${ownedList.length} / ${VEHICLES_CATALOG.length} • Use any bought car anytime`;
    this.el.storageCards.innerHTML = '';
    for (const v of ownedList) {
      this.el.storageCards.appendChild(this._buildCard(v, v.id === player.carId, true, player.wallet, true));
    }
  }

  _buildCard(v, isCurrent, isOwned, wallet, isStorage) {
    const card = document.createElement('div');
    card.className = `car-card${isCurrent ? ' active' : isOwned ? ' owned' : ''}`;

    const hexColor = `#${v.color.toString(16).padStart(6, '0')}`;
    const topKmh = Math.round(v.maxSpeed * 3.6);
    const rangeKm = (v.maxFuel / 1000).toFixed(1);

    const swatch = document.createElement('div');
    swatch.className = 'car-swatch';
    swatch.style.background = 'rgba(10, 14, 20, 0.85)';
    swatch.innerHTML = this._buildCarPreviewSvg(v);

    const name = document.createElement('div');
    name.className = 'car-name';
    name.textContent = v.name;

    const perk = document.createElement('div');
    perk.className = 'car-perk';
    perk.textContent = v.perk;

    const stats = document.createElement('div');
    stats.className = 'car-stats';
    stats.innerHTML = `⚡ Top: ${topKmh} km/h<br>🚀 Accel: ${v.acceleration}<br>⛽ Range: ${rangeKm} km`;

    const price = document.createElement('div');
    price.className = `car-price${isOwned || isStorage ? ' owned-text' : ''}`;
    price.textContent = isOwned || isStorage ? '✓ OWNED' : v.price === 0 ? 'FREE' : `$${v.price}`;

    const btn = document.createElement('button');
    btn.className = 'hud-btn';
    if (isCurrent) {
      btn.textContent = '⭐ ACTIVE';
      btn.disabled = true;
    } else if (isOwned) {
      btn.textContent = isStorage ? '🚗 USE CAR' : 'SWITCH CAR';
      btn.classList.add('btn-green');
      btn.onclick = () => this.cb.onSelectCar(v.id);
    } else if (wallet >= v.price) {
      btn.textContent = 'BUY CAR';
      btn.classList.add('btn-gold');
      btn.onclick = () => this.cb.onBuyCar(v.id);
    } else {
      btn.textContent = 'LOCKED';
      btn.disabled = true;
    }

    card.append(swatch, name, perk, stats, price, btn);
    return card;
  }

  _buildCarPreviewSvg(v) {
    const col = `#${v.color.toString(16).padStart(6, '0')}`;
    const acc = `#${(v.accent ?? 0x151515).toString(16).padStart(6, '0')}`;
    if (v.bodyType === 'f1') {
      return `<svg viewBox="0 0 120 50" width="104" height="42">
        <rect x="14" y="6" width="18" height="9" rx="2" fill="#111"/><rect x="14" y="35" width="18" height="9" rx="2" fill="#111"/>
        <rect x="78" y="6" width="17" height="9" rx="2" fill="#111"/><rect x="78" y="35" width="17" height="9" rx="2" fill="#111"/>
        <rect x="4" y="10" width="10" height="30" rx="2" fill="${acc}"/>
        <polygon points="98,7 114,12 114,38 98,43" fill="${acc}"/>
        <path d="M12,20 L42,14 L76,17 L108,22 L108,28 L76,33 L42,36 L12,30 Z" fill="${col}"/>
        <circle cx="55" cy="25" r="4.5" fill="#ffd600"/>
      </svg>`;
    }
    const isSuv = v.bodyType === 'suv' || v.bodyType === 'box_suv';
    const hasWing = ['sport', 'gt3', 'hypercar', 'wedge'].includes(v.bodyType);
    return `<svg viewBox="0 0 120 50" width="104" height="42">
      <rect x="20" y="6" width="18" height="6" rx="2" fill="#111"/><rect x="20" y="38" width="18" height="6" rx="2" fill="#111"/>
      <rect x="80" y="6" width="18" height="6" rx="2" fill="#111"/><rect x="80" y="38" width="18" height="6" rx="2" fill="#111"/>
      ${hasWing ? `<rect x="8" y="10" width="6" height="30" rx="2" fill="${acc}"/>` : ''}
      <rect x="12" y="${isSuv ? 10 : 11}" width="96" height="${isSuv ? 30 : 28}" rx="${v.bodyType === 'wedge' ? 4 : 9}" fill="${col}" stroke="${acc}" stroke-width="1.5"/>
      <rect x="34" y="14" width="${isSuv ? 52 : 42}" height="22" rx="5" fill="#16222f"/>
      ${v.bodyType === 'police' ? '<rect x="52" y="13" width="6" height="12" fill="#ff1744"/><rect x="52" y="25" width="6" height="12" fill="#00b0ff"/>' : ''}
      ${v.bodyType === 'taxi' ? '<rect x="53" y="20" width="8" height="10" rx="2" fill="#fff59d"/>' : ''}
    </svg>`;
  }
}
