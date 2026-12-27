(function () {
  'use strict';

  const finite = value => value !== null && value !== undefined && String(value).trim() !== '' && Number.isFinite(Number(value)) ? Number(value) : null;
  const countText = value => Number(value).toLocaleString('ko-KR', { maximumFractionDigits: 2 });
  const won = value => {
    const amount = finite(value);
    if (amount === null) return '미기재';
    return amount >= 10000
      ? (amount / 10000).toLocaleString('ko-KR', { maximumFractionDigits: 4 }) + '억'
      : amount.toLocaleString('ko-KR', { maximumFractionDigits: 2 }) + '만';
  };

  function title(row) {
    const py = finite(row.py);
    return `보증금 ${won(row.dep)} / 월세 ${won(row.rent)} / ${row.excl ? "전용" : row.gross ? "연면적" : "면적"} ${py === null ? '미기재' : countText(py) + '평'}`;
  }

  function parking(row) {
    const checked = row.parkingEvidence;
    if (checked && ['known','unavailable','conditional','unknown','conflict'].includes(checked.kind)
        && typeof checked.title === 'string' && typeof checked.detail === 'string'
        && typeof checked.compact === 'string') {
      const count = checked.allocationCount;
      if (checked.kind !== 'known' || (Number.isSafeInteger(count) && count > 0)) {
        return { ...checked, allocationCount: checked.kind === 'known' ? count
          : checked.kind === 'unavailable' ? 0 : null };
      }
    }
    // Legacy, stale or incomplete sources never qualify for the two-car filter.
    // Keep the original form and broker's statement visible as separate clues.
    const raw = String(row.park ?? '').trim();
    const total = finite(row.parkN) ?? finite(raw) ?? finite(raw.match(/총\s*주차\s*(?:대수)?\s*[:：-]?\s*(\d+)\s*대/)?.[1]);
    const average = finite(raw.match(/세대당\s*(?:주차\s*)?(?:대수)?\s*[:：-]?\s*(\d+(?:\.\d+)?)\s*대/)?.[1]);
    const no = /^(?:N|(?:주차\s*)?불가(?:능)?)$/i.test(raw);
    const possible = /^(?:Y|(?:주차\s*)?가능)$/i.test(raw);
    const description = String(row.desc ?? '').normalize('NFKC').replace(/[ \t:：-]+/g,'');
    const statesNo = /주차(?:여부|대수)?(?:는|가)?(?:불가|안됨|없음|[Xx])/.test(description);
    const statesYes = /주차(?:는|가)?(?:가능|[Oo]|[1-9]\d*대)|[1-9]대(?:지정)?주차/.test(description);
    const conflict = ((no || statesNo) && (possible || statesYes));
    const kind = conflict ? 'conflict' : no || statesNo ? 'unavailable' : 'unknown';
    const compact = conflict ? '정보 상충' : kind === 'unavailable' ? '불가' : '대수 미확인';
    const detail = [
      no ? '등록 주차 불가' : possible ? '등록 주차 가능' : '',
      statesNo ? '설명에 주차 불가' : '',
      statesYes ? '설명에 주차 관련 표기' : '',
      total !== null ? '건물 전체 ' + countText(total) + '대' : '',
      average !== null ? '세대당 평균 ' + countText(average) + '대' : '',
      '원문 재확인 필요'
    ].filter(Boolean).join(' · ');
    return { kind, compact, title: '주차 ' + compact, detail,
      allocationCount: kind === 'unavailable' ? 0 : null };
  }

  function conditionScore(row) {
    const raw = finite(row.taste);
    return raw === null ? null : Math.round(Math.max(0, Math.min(16.5, raw)) / 16.5 * 100);
  }
  const scoreText = row => {
    const score = conditionScore(row);
    return score === null ? '조건 점수 미산정' : `조건 점수 ${score} / 100점`;
  };
  const scoreHelp = '욕실·면적·주차·법인 계약 가능성 등 기존 자동 조건 점수를 최대 가점 16.5점 기준으로 100점 만점에 환산했습니다. 감점 후 음수는 0점으로 표시합니다.';

  window.ListingFacts = { won, title, parking, scoreText, scoreHelp, conditionScore };
})();
