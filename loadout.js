'use strict';

const mw2 = (() => {
  const none = { id: 'none', name: 'No attachment' };
  const attachment = (id, name, group) => ({ id, name, group, image: `assets/attachments/${id}.webp` });
  const attachments = [
    attachment('red-dot-sight', 'Red Dot Sight', 'optic'),
    attachment('acog-scope', 'ACOG Scope', 'optic'),
    attachment('holographic-sight', 'Holographic Sight', 'optic'),
    attachment('thermal-scope', 'Thermal Scope', 'optic'),
    attachment('silencer', 'Silencer'),
    attachment('grenade-launcher', 'Grenade Launcher', 'underbarrel'),
    attachment('shotgun', 'Shotgun', 'underbarrel'),
    attachment('heartbeat-sensor', 'Heartbeat Sensor'),
    attachment('rapid-fire', 'Rapid Fire'),
    attachment('fmj', 'FMJ'),
    attachment('extended-mags', 'Extended Mags'),
    attachment('tactical-knife', 'Tactical Knife'),
    attachment('akimbo', 'Akimbo'),
    attachment('grip', 'Grip', 'underbarrel'),
  ];
  const attachmentById = new Map([none, ...attachments].map(item => [item.id, item]));
  const optics = ['red-dot-sight', 'holographic-sight', 'acog-scope', 'thermal-scope'];
  const ammoOptions = ['fmj', 'extended-mags'];
  const assault = [...optics, 'silencer', 'grenade-launcher', 'shotgun', 'heartbeat-sensor', ...ammoOptions];
  const smg = [...optics, 'silencer', 'rapid-fire', 'akimbo', ...ammoOptions];
  const lmg = [...optics, 'silencer', 'grip', 'heartbeat-sensor', ...ammoOptions];
  const sniper = ['acog-scope', 'thermal-scope', 'silencer', 'heartbeat-sensor', ...ammoOptions];
  const machinePistol = ['red-dot-sight', 'holographic-sight', 'silencer', 'akimbo', ...ammoOptions];
  const shotgun = ['red-dot-sight', 'holographic-sight', 'silencer', 'grip', ...ammoOptions];
  const sideBySide = ['akimbo', 'fmj'];
  const heavyPistol = ['akimbo', 'tactical-knife', 'fmj'];
  const pistol = [...heavyPistol, 'silencer', 'extended-mags'];

  function weaponGroup(label, group, weapons, defaults = []) {
    return {
      label,
      items: weapons.map(([id, name, available = defaults, variants = {}]) => ({
        id, name, group, available, variants, image: `assets/weapons/${id}.webp`,
      })),
    };
  }

  const primary = [
    weaponGroup('Assault Rifles', 'Assault Rifle', [
      ['m4a1', 'M4A1'], ['famas', 'FAMAS'], ['scar-h', 'SCAR-H'],
      ['tar-21', 'TAR-21', assault, { 'red-dot-sight': 'MARS Sight' }],
      ['fal', 'FAL'], ['m16a4', 'M16A4'], ['acr', 'ACR'],
      ['f2000', 'F2000', assault, { 'red-dot-sight': 'Telescopic Sight' }], ['ak-47', 'AK-47'],
    ], assault),
    weaponGroup('Submachine Guns', 'Submachine Gun', [
      ['mp5k', 'MP5K'], ['ump45', 'UMP45'], ['vector', 'Vector'], ['p90', 'P90'], ['mini-uzi', 'Mini-Uzi'],
    ], smg),
    weaponGroup('Light Machine Guns', 'Light Machine Gun', [
      ['l86-lsw', 'L86 LSW', lmg, { 'acog-scope': 'SUSAT' }],
      ['rpd', 'RPD'], ['mg4', 'MG4'], ['aug-hbar', 'AUG HBAR'], ['m240', 'M240'],
    ], lmg),
    weaponGroup('Sniper Rifles', 'Sniper Rifle', [
      ['intervention', 'Intervention'], ['barrett', 'Barrett .50cal'], ['wa2000', 'WA2000'], ['m21-ebr', 'M21 EBR'],
    ], sniper),
    weaponGroup('Shield', 'Shield', [['riot-shield', 'Riot Shield']]),
  ];

  const secondary = [
    weaponGroup('Machine Pistols', 'Machine Pistol', [
      ['pp2000', 'PP2000'], ['g18', 'G18'], ['m93-raffica', 'M93 Raffica'], ['tmp', 'TMP'],
    ], machinePistol),
    weaponGroup('Shotguns', 'Shotgun', [
      ['spas-12', 'SPAS-12'], ['aa-12', 'AA-12'], ['striker', 'Striker'],
      ['ranger', 'Ranger', sideBySide], ['m1014', 'M1014'], ['model-1887', 'Model 1887', sideBySide],
    ], shotgun),
    weaponGroup('Handguns', 'Handgun', [
      ['usp-45', 'USP .45'], ['44-magnum', '.44 Magnum', heavyPistol], ['m9', 'M9'], ['desert-eagle', 'Desert Eagle', heavyPistol],
    ], pistol),
    weaponGroup('Launchers', 'Launcher', [
      ['at4-hs', 'AT4-HS'], ['thumper', 'Thumper'], ['stinger', 'Stinger'], ['javelin', 'Javelin'], ['rpg-7', 'RPG-7'],
    ]),
  ];
  const primaryWeapons = primary.flatMap(group => group.items);
  const secondaryWeapons = secondary.flatMap(group => group.items);
  const armyPack = { id: 'army-pack', name: 'One Man Army Pack', group: 'Class Swap Kit', available: [], variants: {}, image: 'assets/weapons/one-man-army.webp' };
  const weapons = [...primaryWeapons, ...secondaryWeapons, armyPack];

  function items(folder, entries) {
    return entries.map(([id, name, detail]) => ({ id, name, detail, image: `assets/${folder}/${id}.webp` }));
  }

  const equipment = items('equipment', [
    ['frag', 'Frag', 'Lethal'], ['semtex', 'Semtex', 'Lethal'], ['throwing-knife', 'Throwing Knife', 'Lethal'],
    ['tactical-insertion', 'Tactical Insertion', 'Utility'], ['blast-shield', 'Blast Shield', 'Utility'],
    ['claymore', 'Claymore', 'Lethal'], ['c4', 'C4', 'Lethal'],
  ]);
  const grenades = items('grenades', [
    ['flash', 'Flash Grenade', '×2'], ['stun', 'Stun Grenade', '×2'], ['smoke', 'Smoke Grenade', '×1'],
  ]);
  const perks = [
    items('perks', [
      ['marathon', 'Marathon Pro'], ['sleight-of-hand', 'Sleight of Hand Pro'], ['scavenger', 'Scavenger Pro'],
      ['bling-pro', 'Bling Pro'], ['one-man-army', 'One Man Army Pro'],
    ]),
    items('perks', [
      ['stopping-power', 'Stopping Power Pro'], ['lightweight', 'Lightweight Pro'], ['hardline', 'Hardline Pro'],
      ['cold-blooded', 'Cold-Blooded Pro'], ['danger-close', 'Danger Close Pro'],
    ]),
    items('perks', [
      ['commando', 'Commando Pro'], ['steady-aim', 'Steady Aim Pro'], ['scrambler', 'Scrambler Pro'],
      ['ninja', 'Ninja Pro'], ['sitrep', 'SitRep Pro'], ['last-stand', 'Last Stand Pro'],
    ]),
  ];

  const killstreaks = [
    ['uav', 'UAV', 3],
    ['care-package', 'Care Package', 4],
    ['counter-uav', 'Counter-UAV', 4],
    ['sentry-gun', 'Sentry Gun', 5],
    ['predator-missile', 'Predator Missile', 5],
    ['precision-airstrike', 'Precision Airstrike', 6],
    ['harrier-strike', 'Harrier Strike', 7],
    ['attack-helicopter', 'Attack Helicopter', 7],
    ['emergency-airdrop', 'Emergency Airdrop', 8],
    ['pave-low', 'Pave Low', 9],
    ['stealth-bomber', 'Stealth Bomber', 9],
    ['chopper-gunner', 'Chopper Gunner', 11],
    ['ac-130', 'AC-130', 11],
    ['emp', 'EMP', 15],
    ['tactical-nuke', 'Tactical Nuke', 25],
  ].map(([id, name, kills]) => ({ id, name, kills, detail: `${kills} kills`, image: `assets/killstreaks/${id}.webp` }));

  function canPair(first, second) {
    if (first.id === second.id || (first.group && first.group === second.group)) return false;
    const [akimbo, other] = first.id === 'akimbo' ? [first, second] : [second, first];
    return akimbo.id !== 'akimbo' || (other.group !== 'optic' && other.id !== 'tactical-knife');
  }

  function attachmentsFor(weapon) {
    return weapon.available.map(id => {
      const item = attachmentById.get(id);
      const variant = weapon.variants[id];
      // A weapon-specific optic occupies the same menu option, but locks keep the displayed optic.
      return variant ? { ...item, id: `${id}:${weapon.id}`, name: item.name, detail: variant } : item;
    });
  }

  const byWeapon = new Map(weapons.map(weapon => {
    const available = attachmentsFor(weapon);
    const singles = [[none], ...available.map(item => [item])];
    const pairs = available.flatMap(first => available.filter(second => canPair(first, second)).map(second => [first, second]));
    return [weapon.id, {
      singles,
      bling: [...singles.map(([item]) => [item, none]), ...pairs],
      secondOnly: available.map(item => [none, item]),
    }];
  }));

  const independentSlots = [
    { id: 'equipment', label: 'Equipment', pool: equipment },
    { id: 'grenade', label: 'Special grenade', pool: grenades },
    { id: 'perk2', label: 'Perk 2', pool: perks[1] },
    { id: 'perk3', label: 'Perk 3', pool: perks[2] },
  ];
  const attachmentPool = [none, ...attachments];
  const primaryAttachmentPool = [...attachmentPool, ...primaryWeapons.flatMap(attachmentsFor).filter(item => item.detail)];
  const slots = [
    { id: 'primary', label: 'Primary weapon', pool: primaryWeapons },
    { id: 'primary1', label: 'Attachment', fullLabel: 'Primary attachment', pool: primaryAttachmentPool },
    { id: 'primary2', label: 'Attachment 2', fullLabel: 'Second primary attachment', pool: primaryAttachmentPool },
    { id: 'secondary', label: 'Secondary weapon', pool: [...secondaryWeapons, armyPack] },
    { id: 'secondary1', label: 'Attachment', fullLabel: 'Secondary attachment', pool: attachmentPool },
    { id: 'secondary2', label: 'Attachment 2', fullLabel: 'Second secondary attachment', pool: attachmentPool },
    { id: 'perk1', label: 'Perk 1', pool: perks[0] },
    ...independentSlots,
  ];

  function eligible(items, locked) {
    return locked ? items.filter(item => item.id === locked) : items;
  }

  function weaponChoices(role, pool, capacity, locks) {
    const first = locks.get(`${role}1`);
    const second = locks.get(`${role}2`);
    if (second && capacity === 1) return [];
    // A single attachment normally goes first. Locks can require it in the second slot.
    const allowSecondOnly = first === none.id || (second && second !== none.id);
    return eligible(pool, locks.get(role)).flatMap(weapon => {
      const { singles, bling, secondOnly } = byWeapon.get(weapon.id);
      let candidates = singles;
      if (capacity === 2) candidates = allowSecondOnly ? [...bling, ...secondOnly] : bling;
      const sets = candidates.filter(([front, back]) =>
        (!first || front.id === first) && (!second || back?.id === second));
      return sets.length ? [{ weapon, sets }] : [];
    });
  }

  function pick(items, random) {
    return items[Math.floor(random() * items.length)];
  }

  function rollKillstreaks(held, random = Math.random) {
    const usedKillCounts = new Set(held.filter(Boolean).map(streak => streak.kills));
    return held.map(streak => {
      if (streak) return streak;
      const next = pick(killstreaks.filter(option => !usedKillCounts.has(option.kills)), random);
      usedKillCounts.add(next.kills);
      return next;
    });
  }

  function pickAttachments(sets, fillSlots, random) {
    if (!fillSlots) return pick(sets, random);

    const filled = sets.map(set => set.filter(item => item !== none).length);
    const maximum = Math.max(...filled);
    return pick(sets.filter((_, index) => filled[index] === maximum), random);
  }

  function perkChoices(locks) {
    return eligible(perks[0], locks.get('perk1')).flatMap(perk => {
      const attachmentLimit = perk.id === 'bling-pro' ? 2 : 1;
      const primaryOptions = weaponChoices('primary', primaryWeapons, attachmentLimit, locks);
      const secondaryPool = perk.id === 'one-man-army' ? [armyPack] : secondaryWeapons;
      const secondaryOptions = weaponChoices('secondary', secondaryPool, attachmentLimit, locks);
      return primaryOptions.length && secondaryOptions.length ? [{ perk, primaryOptions, secondaryOptions }] : [];
    });
  }

  function isPerkForced(locks) {
    return locks.size > 0 && !locks.has('perk1') && perkChoices(locks).length === 1;
  }

  function pickClass(choices, locks, random, blingFairness) {
    const { perk, primaryOptions, secondaryOptions } = pick(choices, random);
    const primaryChoice = pick(primaryOptions, random);
    const secondaryChoice = pick(secondaryOptions, random);
    const fillSlots = blingFairness && perk.id === 'bling-pro';
    const [primary1, primary2] = pickAttachments(primaryChoice.sets, fillSlots, random);
    const [secondary1, secondary2] = pickAttachments(secondaryChoice.sets, fillSlots, random);
    return {
      primary: primaryChoice.weapon, primary1, primary2,
      secondary: secondaryChoice.weapon, secondary1, secondary2,
      perk1: perk,
      ...Object.fromEntries(independentSlots.map(({ id, pool }) =>
        [id, pick(eligible(pool, locks.get(id)), random)])),
    };
  }

  function terribleClassScore(loadout) {
    const { primary, secondary, perk2, perk3, equipment, grenade } = loadout;
    const primaryAttachments = [loadout.primary1, loadout.primary2];
    const secondaryAttachments = [loadout.secondary1, loadout.secondary2];
    const attachments = [...primaryAttachments, ...secondaryAttachments].filter(Boolean);
    let score = 0;

    const scopedSmg = primary.group === 'Submachine Gun' && primaryAttachments.some(item =>
      item?.id === 'acog-scope' || item?.id === 'thermal-scope');
    if (scopedSmg) score += 6;
    if (secondary.group === 'Shotgun' && secondaryAttachments.some(item => item?.group === 'optic')) score += 2;

    if (perk3.id !== 'steady-aim') {
      if (primaryAttachments.some(item => item?.id === 'akimbo')) score += 5;
      if (secondaryAttachments.some(item => item?.id === 'akimbo')) score += 5;
    }

    if (['tactical-insertion', 'blast-shield', 'throwing-knife'].includes(equipment.id)) score += 2;
    if (grenade.id === 'smoke' && !attachments.some(item => item.id === 'thermal-scope')) score += 2;

    if (perk3.id === 'scrambler') {
      score += 3;
      const stealthy = perk2.id === 'cold-blooded' || attachments.some(item => item.id === 'silencer');
      if (stealthy) score += 3;
    }

    if (primary.id === 'riot-shield' && (secondary.group === 'Launcher' || secondary.id === 'army-pack')) score += 5;
    if (perk2.id === 'danger-close') {
      const hasExplosives = secondary.group === 'Launcher' || ['frag', 'semtex', 'claymore', 'c4'].includes(equipment.id)
        || attachments.some(item => item.id === 'grenade-launcher');
      if (!hasExplosives) score += 2;
    }

    return score;
  }

  function roll(locks, random = Math.random, { blingFairness = true, terribleClass = false } = {}) {
    const choices = perkChoices(locks);
    let selected = pickClass(choices, locks, random, blingFairness);
    if (!terribleClass) return selected;

    // Compare complete rolls to favor awkward combinations while keeping all game rules in play.
    let bestScore = terribleClassScore(selected);
    for (let sample = 1; sample < 12; sample += 1) {
      const candidate = pickClass(choices, locks, random, blingFairness);
      const score = terribleClassScore(candidate);
      if (score > bestScore) {
        selected = candidate;
        bestScore = score;
      }
    }
    return selected;
  }

  const initial = {
    primary: primaryWeapons.find(weapon => weapon.id === 'acr'),
    primary1: attachmentById.get('red-dot-sight'),
    secondary: secondaryWeapons.find(weapon => weapon.id === 'spas-12'),
    secondary1: attachmentById.get('grip'),
    equipment: equipment.find(item => item.id === 'semtex'),
    grenade: grenades.find(item => item.id === 'stun'),
    perk1: perks[0][1], perk2: perks[1][0], perk3: perks[2][3],
  };

  return { primary, secondary, weapons, equipment, grenades, perks, killstreaks, rollKillstreaks, attachments, attachmentsFor, none, slots, initial, isPerkForced, roll };
})();
