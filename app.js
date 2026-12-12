'use strict';

(() => {
  const cards = new Map();
  const locks = new Map();
  const rollButtons = [...document.querySelectorAll('[data-roll]')];
  const clearLocks = document.querySelector('#clear-locks');
  const lockCount = document.querySelector('#lock-count');
  const announcer = document.querySelector('#announcer');
  const blingFairness = document.querySelector('#bling-fairness');
  const terribleClass = document.querySelector('#terrible-class-mode');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const template = document.querySelector('#slot-template');
  let current = mw2.initial;
  let rolling = false;
  let perkForced = false;

  function isHeld(slotId) {
    return locks.has(slotId) || (slotId === 'perk1' && perkForced);
  }

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function itemDetail(item, weapon) {
    return item.detail ?? (weapon ? item.group : '') ?? '';
  }

  function showText(card, item) {
    card.value.textContent = item.name;
    const detail = itemDetail(item, card.weapon);
    card.detail.textContent = detail;
    card.detail.hidden = !detail;
  }

  function show(card, item) {
    card.element.hidden = !item;
    if (!item) return;
    showText(card, item);
    card.element.dataset.item = item.id;
    card.element.toggleAttribute('data-empty', item.id === 'none');
    card.image.hidden = !item.image;
    if (item.image && card.image.getAttribute('src') !== item.image) card.image.src = item.image;
  }

  function makeCard(slot, className, selected) {
    const element = template.content.firstElementChild.cloneNode(true);
    element.classList.add(className);
    element.dataset.slot = slot.id;
    const label = element.querySelector('.slot-label');
    label.textContent = slot.label;
    const name = slot.fullLabel || slot.label;
    element.setAttribute('aria-label', name);
    const button = element.querySelector('.lock-button');
    const card = {
      element, button, name,
      weapon: className === 'weapon-card',
      value: element.querySelector('.slot-value'),
      detail: element.querySelector('.slot-detail'),
      image: element.querySelector('.slot-art'),
    };
    // Stack each possible label in the same grid cell to reserve space at the current width.
    const text = element.querySelector('.slot-text');
    for (const item of slot.pool) {
      const measure = createElement('div', 'slot-measure');
      measure.setAttribute('aria-hidden', 'true');
      const detail = itemDetail(item, card.weapon);
      if (detail) measure.append(createElement('p', 'item-detail', detail));
      measure.append(createElement('p', 'item-name', item.name));
      text.append(measure);
    }
    card.image.addEventListener('error', () => { card.image.hidden = true; });
    show(card, selected);
    return card;
  }

  function makeLoadoutCard(slot, className) {
    const card = makeCard(slot, className, current[slot.id]);
    card.button.addEventListener('click', () => {
      if (rolling) return;
      if (slot.id === 'perk1' && perkForced) {
        announcer.textContent = 'Perk 1 is held by your other locks.';
        return;
      }
      const item = current[slot.id];
      const wasForced = perkForced;
      const wasLocked = locks.delete(slot.id);
      if (!wasLocked) locks.set(slot.id, item.id);
      updateLocks();
      if (slot.id === 'perk1' && perkForced) {
        announcer.textContent = 'Perk 1 is now held by your other locks.';
        return;
      }
      const value = item.detail && slot.fullLabel ? `${item.name}, ${item.detail}` : item.name;
      announcer.textContent = wasLocked ? `${card.name} unlocked.` : `${card.name} locked at ${value}.`;
      if (perkForced !== wasForced) {
        announcer.textContent += perkForced ? ' Perk 1 locked automatically.' : ' Automatic Perk 1 lock released.';
      }
    });
    cards.set(slot.id, card);
    return card.element;
  }

  function setLock(card, locked, busy, reason = '') {
    const { element, button, name } = card;
    const label = name.toLowerCase();
    element.toggleAttribute('data-locked', locked);
    element.toggleAttribute('data-auto-locked', Boolean(reason));
    button.setAttribute('aria-pressed', String(locked));
    button.setAttribute('aria-disabled', String(busy || Boolean(reason)));
    button.setAttribute('aria-label', reason ? `${name} locked automatically by ${reason}` : `Lock ${label}`);
    button.title = reason ? `${name} is held by ${reason}` : `${locked ? 'Unlock' : 'Lock'} ${label}`;
  }

  function setRollButton(button, label, busy, allLocked) {
    button.querySelector('[data-roll-label]').textContent = busy ? 'Shuffling…' : allLocked ? 'All slots locked' : label;
    button.setAttribute('aria-disabled', String(busy || allLocked));
    button.toggleAttribute('data-busy', busy);
  }

  function updateLocks() {
    perkForced = mw2.isPerkForced(locks);
    lockCount.textContent = `${locks.size + Number(perkForced)} locked`;
    clearLocks.disabled = rolling || !locks.size;
    const allLocked = mw2.slots.every(slot => !current[slot.id] || isHeld(slot.id));
    for (const slot of mw2.slots) {
      const isAutoLocked = slot.id === 'perk1' && perkForced;
      setLock(cards.get(slot.id), isHeld(slot.id), rolling, isAutoLocked ? 'your other locks' : '');
    }
    for (const button of rollButtons) setRollButton(button, 'Randomize class', rolling, allLocked);
  }

  function renderCards() {
    const weapons = document.querySelector('#weapon-grid');
    for (const role of ['primary', 'secondary']) {
      const column = createElement('div', 'weapon-column');
      const attachments = createElement('div', 'attachment-grid');
      const [weapon, ...attachmentSlots] = mw2.slots.filter(slot => slot.id.startsWith(role));
      column.append(makeLoadoutCard(weapon, 'weapon-card'), attachments);
      for (const slot of attachmentSlots) attachments.append(makeLoadoutCard(slot, 'attachment-card'));
      weapons.append(column);
    }
    const gear = document.querySelector('#gear-grid');
    const perks = document.querySelector('#perk-grid');
    for (const slot of mw2.slots) {
      if (slot.id.startsWith('perk')) perks.append(makeLoadoutCard(slot, 'compact-card'));
      if (slot.id === 'equipment' || slot.id === 'grenade') gear.append(makeLoadoutCard(slot, 'compact-card'));
    }
  }

  function animate(card, slot, next, duration) {
    return new Promise(resolve => {
      card.element.removeAttribute('data-landed');
      card.element.toggleAttribute('data-rolling', true);
      const spin = setInterval(() => {
        const preview = slot.pool[Math.floor(Math.random() * slot.pool.length)];
        showText(card, preview);
      }, 68);
      setTimeout(() => {
        clearInterval(spin);
        card.element.removeAttribute('data-rolling');
        if (next) {
          show(card, next);
          card.element.toggleAttribute('data-landed', true);
          setTimeout(() => card.element.removeAttribute('data-landed'), 300);
        }
        resolve();
      }, duration);
    });
  }

  async function randomize() {
    if (rolling || mw2.slots.every(slot => !current[slot.id] || isHeld(slot.id))) return;
    const next = mw2.roll(locks, Math.random, {
      blingFairness: blingFairness.checked,
      terribleClass: terribleClass.checked,
    });
    const slotsToRoll = mw2.slots.filter(slot => !isHeld(slot.id) && (current[slot.id] || next[slot.id]));
    if (reducedMotion.matches) {
      for (const slot of slotsToRoll) show(cards.get(slot.id), next[slot.id]);
    } else {
      rolling = true;
      updateLocks();
      const visibleSlots = slotsToRoll.filter(slot => current[slot.id]);
      await Promise.all(visibleSlots.map((slot, index) => animate(cards.get(slot.id), slot, next[slot.id], 360 + index * 34)));
      for (const slot of slotsToRoll) {
        if (!current[slot.id] || !next[slot.id]) show(cards.get(slot.id), next[slot.id]);
      }
      rolling = false;
    }
    current = next;
    updateLocks();
    const changes = slotsToRoll.filter(slot => current[slot.id]).map(slot => `${slot.fullLabel || slot.label}, ${current[slot.id].name}`);
    announcer.textContent = `Class rolled. ${changes.join('. ')}.`;
  }

  function renderKillstreakGenerator() {
    const pool = mw2.killstreaks;
    const grid = document.querySelector('#killstreak-grid');
    const roll = document.querySelector('#killstreak-roll');
    const clear = document.querySelector('#clear-killstreak-locks');
    const status = document.querySelector('#killstreak-announcer');
    const count = document.querySelector('#killstreak-lock-count');
    const nukeMode = document.querySelector('#nuke-mode');
    const tacticalNuke = pool.find(option => option.id === 'tactical-nuke');
    const held = new Set();
    const startingRewards = ['uav', 'care-package', nukeMode.checked ? tacticalNuke.id : 'predator-missile'];
    let streaks = startingRewards.map(id => pool.find(option => option.id === id));
    const last = streaks.length - 1;
    let busy = false;

    const slots = streaks.map((selected, index) => {
      const slot = { id: `killstreak-${index + 1}`, label: `Streak ${index + 1}`, pool };
      const card = makeCard(slot, 'compact-card', selected);
      card.element.classList.add('killstreak-card');
      grid.append(card.element);
      return { index, slot, card };
    });

    function streakIsHeld(index) {
      return held.has(index) || (nukeMode.checked && index === last);
    }

    function update() {
      const lockedCount = held.size + Number(nukeMode.checked && !held.has(last));
      count.textContent = `${lockedCount} locked`;
      clear.disabled = busy || held.size === 0;
      nukeMode.disabled = busy;
      for (const { index, card } of slots) {
        const reason = nukeMode.checked && index === last ? 'Nuke mode' : '';
        setLock(card, streakIsHeld(index), busy, reason);
      }
      setRollButton(roll, 'Randomize killstreaks', busy, lockedCount === slots.length);
    }

    for (const { index, slot, card } of slots) {
      card.button.addEventListener('click', () => {
        if (busy || (nukeMode.checked && index === last)) return;
        const wasLocked = held.delete(index);
        if (!wasLocked) held.add(index);
        update();
        status.textContent = wasLocked ? `${slot.label} unlocked.` : `${streaks[index].name} locked.`;
      });
    }
    clear.addEventListener('click', () => {
      if (busy) return;
      held.clear();
      update();
      status.textContent = nukeMode.checked ? 'Manual killstreak locks cleared.' : 'All killstreak slots unlocked.';
    });
    nukeMode.addEventListener('change', () => {
      if (nukeMode.checked && streaks[last] !== tacticalNuke) {
        held.delete(last);
        streaks[last] = tacticalNuke;
        show(slots[last].card, tacticalNuke);
      }
      update();
      status.textContent = nukeMode.checked ? 'Tactical Nuke locked as the last streak.' : 'Nuke mode off.';
    });
    roll.addEventListener('click', async () => {
      if (busy) return;
      const unlocked = slots.filter(({ index }) => !streakIsHeld(index));
      if (!unlocked.length) return;
      const next = mw2.rollKillstreaks(streaks.map((streak, index) => streakIsHeld(index) ? streak : undefined));
      if (reducedMotion.matches) {
        for (const { index, card } of unlocked) show(card, next[index]);
      } else {
        busy = true;
        update();
        await Promise.all(unlocked.map(({ index, slot, card }, order) => animate(card, slot, next[index], 360 + order * 64)));
        busy = false;
      }
      streaks = next;
      update();
      status.textContent = `Killstreaks rolled. ${streaks.map(streak => `${streak.name}, ${streak.detail}`).join('. ')}.`;
    });
    update();
  }

  function optionList(items) {
    const list = createElement('ul', 'option-list');
    for (const item of items) {
      const row = createElement('li');
      if (item.image) {
        const image = createElement('img');
        image.src = item.image;
        image.loading = 'lazy';
        image.alt = '';
        image.width = 24;
        image.height = 20;
        image.addEventListener('error', () => { image.hidden = true; });
        row.append(image);
      }
      const quantity = item.detail?.startsWith('×') ? ` ${item.detail}` : '';
      row.append(`${item.name}${quantity}`);
      list.append(row);
    }
    return list;
  }

  function catalogPanel(title, groups, count) {
    const panel = createElement('section', 'catalog-panel');
    const heading = createElement('div', 'catalog-panel-head');
    heading.append(createElement('h3', '', title));
    if (count) heading.append(createElement('span', 'option-count', `${count} options`));
    panel.append(heading);
    for (const { label, items } of groups) {
      const section = createElement('div', 'catalog-subgroup');
      if (label) section.append(createElement('h4', 'catalog-heading', label));
      section.append(optionList(items));
      panel.append(section);
    }
    return panel;
  }

  function compatibilityTable() {
    const details = createElement('details', 'catalog-detail');
    details.append(createElement('summary', '', 'Attachment compatibility by weapon'));
    const table = createElement('table', 'compatibility');
    table.append(createElement('caption', 'visually-hidden', 'Multiplayer attachment options by weapon'));
    const body = createElement('tbody');
    for (const weapon of mw2.weapons) {
      const row = createElement('tr');
      const name = createElement('th', '', weapon.name);
      name.scope = 'row';
      const available = mw2.attachmentsFor(weapon).map(item => item.detail ? `${item.name} (${item.detail})` : item.name);
      row.append(name, createElement('td', '', [mw2.none.name, ...available].join(', ')));
      body.append(row);
    }
    table.append(body);
    details.append(table);
    return details;
  }

  function killstreakTable() {
    const table = createElement('table', 'killstreak-table');
    table.append(createElement('caption', 'visually-hidden', 'Base kill requirements for killstreak rewards'));
    const head = table.createTHead().insertRow();
    for (const label of ['Base kills', 'Rewards']) {
      const column = createElement('th', '', label);
      column.scope = 'col';
      head.append(column);
    }
    const groups = new Map();
    for (const streak of mw2.killstreaks) {
      if (!groups.has(streak.kills)) groups.set(streak.kills, []);
      groups.get(streak.kills).push(streak);
    }
    const body = table.createTBody();
    for (const [kills, rewards] of groups) {
      const row = body.insertRow();
      const count = createElement('th', '', `${kills}`);
      count.scope = 'row';
      const options = createElement('td');
      options.append(optionList(rewards));
      row.append(count, options);
    }
    return table;
  }

  function renderCatalog() {
    const catalog = document.querySelector('#catalog');
    catalog.classList.add('catalog-grid');
    const countWeapons = groups => groups.reduce((count, group) => count + group.items.length, 0);
    const primaries = catalogPanel('Primary weapons', mw2.primary, countWeapons(mw2.primary));
    const secondaries = catalogPanel('Secondary weapons', mw2.secondary, countWeapons(mw2.secondary));
    secondaries.append(createElement('p', 'info-note', 'One Man Army Pro replaces the secondary weapon with a class swap pack.'));
    const gear = catalogPanel('Equipment & grenades', [
      { label: 'Equipment', items: mw2.equipment }, { label: 'Special Grenade', items: mw2.grenades },
    ]);
    gear.append(createElement('p', 'info-note', 'The original menu gives each class one Equipment item (lethal or utility) and one type of Special Grenade.'));
    const perks = catalogPanel('Perks', mw2.perks.map((items, index) => ({ label: `Tier ${index + 1}`, items })));
    perks.append(createElement('p', 'info-note', 'All perk rolls use the Pro upgrades.'));
    const attachments = catalogPanel('Weapon attachments', [{ items: [...mw2.attachments, mw2.none] }]);
    attachments.classList.add('catalog-panel--wide');
    attachments.append(
      createElement('p', 'info-note', 'Bling Pro adds a second attachment slot to each weapon. Locking a second attachment or the One Man Army Pack automatically holds the matching perk.'),
      compatibilityTable(),
    );
    const killstreaks = catalogPanel('Killstreaks', [], mw2.killstreaks.length);
    killstreaks.classList.add('catalog-panel--wide');
    killstreaks.append(killstreakTable());
    catalog.append(primaries, secondaries, gear, perks, attachments, killstreaks);
  }

  renderCards();
  renderKillstreakGenerator();
  renderCatalog();
  updateLocks();
  for (const button of rollButtons) button.addEventListener('click', randomize);
  clearLocks.addEventListener('click', () => {
    if (rolling) return;
    locks.clear();
    updateLocks();
    announcer.textContent = 'All slots unlocked.';
  });
  document.querySelector('.footer a[href="#sources"]').addEventListener('click', () => { document.querySelector('#sources').open = true; });
  if ('IntersectionObserver' in window) {
    const dock = document.querySelector('#mobile-roll');
    const loadout = document.querySelector('#loadout');
    const observer = new IntersectionObserver(() => {
      dock.hidden = rollButtons[0].getBoundingClientRect().bottom > 0 || loadout.getBoundingClientRect().bottom <= 0;
    });
    observer.observe(rollButtons[0]);
    observer.observe(loadout);
  }
})();
