(function () {
  'use strict';

  const number = value => (typeof value === 'number' || typeof value === 'string') && String(value).trim() !== '' && Number.isFinite(Number(value)) ? Number(value) : null;
  const text = value => typeof value === 'string' ? value.trim() : '';
  const clamp = value => Math.max(0, Math.min(1, value));
  const quantile = (values, part) => {
    const index = (values.length - 1) * part, lower = Math.floor(index);
    return values[lower] + (values[Math.ceil(index)] - values[lower]) * (index - lower);
  };
  const format = value => Number(value.toFixed(2)).toLocaleString('ko-KR');
  const money = value => value >= 10000 ? format(value / 10000) + '억' : format(value) + '만';
  const zoneNames = { yongsan: '용산·이태원·한남권', seoulforest: '서울숲·성수·자양권' };

  function create(rows, favoriteKeys, aliases = {}) {
    const facts = window.ListingFacts;
    if (!facts || typeof facts.conditionScore !== 'function' || typeof facts.parking !== 'function') throw new Error('ListingFacts must load before PreferenceScore');
    const resolve = key => {
      let current = key;
      const visited = new Set();
      while (typeof aliases[current] === 'string' && Object.prototype.hasOwnProperty.call(aliases, current)) {
        if (visited.has(current)) return [...visited].sort()[0];
        visited.add(current);
        current = aliases[current];
      }
      return current;
    };
    const byKey = new Map();
    for (const row of Array.isArray(rows) ? rows : []) {
      if (!row || !text(row.k)) continue;
      const key = resolve(row.k), previous = byKey.get(key);
      // Prefer the current canonical row over its retained historical copy.
      if (!previous || (row.k === key && previous.k !== key) || (row.k === previous.k && previous.status === 'gone' && row.status !== 'gone')) byKey.set(key, row);
    }
    const keys = new Set([...favoriteKeys || []].filter(key => typeof key === 'string' && key.trim()).map(key => resolve(key.trim())));
    const liked = [...keys].map(key => byKey.get(key)).filter(Boolean);
    const favoriteCount = keys.size, matchedCount = liked.length, missingCount = favoriteCount - matchedCount;
    const internal = [];
    const add = (feature, support) => internal.push({ ...feature, support, count: matchedCount });
    const parkingCache = new WeakMap();
    const allocation = row => {
      if (!row || typeof row !== 'object') return null;
      if (!parkingCache.has(row)) parkingCache.set(row, facts.parking(row).allocationCount);
      return number(parkingCache.get(row));
    };

    function category(field, budget, label) {
      const counts = new Map();
      for (const row of liked) {
        const value = text(row[field]);
        if (value) counts.set(value, (counts.get(value) || 0) + 1);
      }
      const winner = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
      if (!winner) return false;
      const [value, support] = winner, tentative = matchedCount === 1;
      if (!tentative && (support < 2 || support / matchedCount < .6)) return false;
      add({
        label: label(value), tentative, budget,
        reliability: support / matchedCount,
        similarity: row => text(row[field]) === value ? 1 : 0,
        matches: row => text(row[field]) === value
      }, support);
      return true;
    }

    if (matchedCount) {
      if (!category('dong', 8, value => value)) category('zone', 8, value => zoneNames[value] || value);
      category('type', 4, value => '유형 ' + value);
    }

    function numeric(field, label, unit, floor) {
      const values = liked.map(row => number(row[field])).filter(value => value !== null && value >= 0 && (field !== 'py' || value > 0)).sort((a, b) => a - b);
      if (values.length < 2) return;
      const median = quantile(values, .5), q1 = quantile(values, .25), q3 = quantile(values, .75), iqr = q3 - q1;
      const scale = Math.max(Math.abs(median), floor), coverage = values.length / matchedCount;
      const concentration = 1 / (1 + Math.pow(2 * iqr / scale, 2));
      // Widely scattered values do not establish a useful common preference.
      if (coverage < .4 || concentration < .25) return;
      const low = Math.max(0, q1 - iqr / 2), high = q3 + iqr / 2;
      const tolerance = Math.max(iqr, scale * .2, floor);
      const render = value => unit === 'money' ? money(value) : format(value) + unit;
      const range = low === high ? render(median) + ' 안팎' : render(low) + '–' + render(high);
      const get = row => {
        const value = number(row[field]);
        return value !== null && value >= 0 && (field !== 'py' || value > 0) ? value : null;
      };
      add({
        label: label + ' ' + range, budget: 4, reliability: coverage * concentration,
        similarity: row => {
          const value = get(row);
          if (value === null) return 0;
          const distance = value < low ? low - value : (value > high ? value - high : 0);
          return clamp(1 - distance / (2 * tolerance));
        },
        matches: row => { const value = get(row); return value !== null && value >= low && value <= high; }
      }, values.filter(value => value >= low && value <= high).length);
    }
    numeric('dep', '보증금', 'money', 1000);
    numeric('rent', '월세', 'money', 30);
    numeric('py', '전용', '평', 5);

    function minimum(label, getter) {
      const support = liked.filter(row => { const value = getter(row); return value !== null && value >= 2; }).length;
      if (support < 2 || support / matchedCount < .6) return;
      add({
        label, budget: 3, reliability: support / matchedCount,
        similarity: row => { const value = getter(row); return value !== null && value >= 2 ? 1 : 0; },
        matches: row => { const value = getter(row); return value !== null && value >= 2; }
      }, support);
    }
    minimum('욕실 2개 이상', row => number(row.baths));
    minimum('주차 2대 이상 · 원문 대수', allocation);

    const missingNote = missingCount ? ` 정보가 없는 하트 ${missingCount}건은 제외했습니다.` : '';
    let summary;
    if (!favoriteCount) summary = '하트를 누르면 선택한 매물의 공통 조건을 점수에 반영합니다.';
    else if (!matchedCount) summary = `하트 ${favoriteCount}건의 정보를 찾지 못해 기본 점수만 표시합니다.`;
    else if (matchedCount === 1) summary = '하트 1건 참고 · 아직 공통 취향을 확정하지 않았습니다.' + missingNote;
    else if (!internal.length) summary = `하트 ${matchedCount}건의 조건이 다양해 뚜렷한 공통 조건은 아직 없습니다.` + missingNote;
    else if (matchedCount < 3) summary = `하트 ${matchedCount}건에서 찾은 잠정 공통 조건입니다.` + missingNote;
    else summary = `하트 ${matchedCount}건에서 찾은 공통 조건입니다.` + missingNote;

    function score(row) {
      const base = facts.conditionScore(row);
      if (base === null) return { total: null, base: null, bonus: 0, reasons: [] };
      if (!matchedCount || !internal.length) return { total: base, base, bonus: 0, reasons: [] };
      const strength = Math.min(1, matchedCount / 5);
      const matches = internal.map(feature => ({
        feature, contribution: feature.budget * feature.reliability * feature.similarity(row)
      }));
      const bonus = Math.max(0, Math.min(30, Math.round(strength * matches.reduce((sum, item) => sum + item.contribution, 0))));
      const reasons = bonus ? matches.filter(item => item.contribution > 0 && item.feature.matches(row)).sort((a, b) => b.contribution - a.contribution).slice(0, 3).map(item => item.feature.label) : [];
      return { total: Math.min(100, base + bonus), base, bonus, reasons };
    }

    return {
      favoriteCount, matchedCount, missingCount,
      features: internal.map(({ label, support, count, tentative = false }) => ({ label, support, count, tentative })),
      summary, score
    };
  }

  window.PreferenceScore = { create };
})();
