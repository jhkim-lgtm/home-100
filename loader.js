(function () {
  'use strict';
  const base = 'https://raw.githubusercontent.com/jhkim-lgtm/home-100/refs/heads/main/';
  const state = document.getElementById('load-state');
  const title = document.getElementById('load-title');
  const message = document.getElementById('load-message');
  const retry = document.getElementById('load-retry');
  const controls = [...document.querySelectorAll('header button,header input,header select,.fast button,#copyfav,#copyall')];
  let loading = false;
  let initialized = false;

  function parseAssignment(text, variable) {
    const leadingComments = '(?:\\s|//[^\\r\\n]*(?:\\r?\\n|$)|/\\*[\\s\\S]*?\\*/)*';
    const pattern = new RegExp('^' + leadingComments + 'window\\.' + variable + '\\s*=\\s*');
    const match = text.match(pattern);
    if (!match) throw new Error('Unexpected data format: ' + variable);
    return JSON.parse(text.slice(match[0].length).trim().replace(/;\s*$/, ''));
  }

  async function fetchData(file, variable, controller, requestId) {
    const response = await fetch(base + file + '?refresh=' + requestId, {
      cache: 'no-store',
      mode: 'cors',
      credentials: 'omit',
      signal: controller.signal
    });
    if (!response.ok) throw new Error('Source response: ' + response.status);
    return parseAssignment(await response.text(), variable);
  }

  // Also enforce the city boundary on cached feeds and links from earlier releases.
  const districts = new Set('강남구 강동구 강북구 강서구 관악구 광진구 구로구 금천구 노원구 도봉구 동대문구 동작구 마포구 서대문구 서초구 성동구 성북구 송파구 양천구 영등포구 용산구 은평구 종로구 중구 중랑구'.split(' '));
  function inSeoul(row) {
    if (row.zone === 'gyeonggi' || typeof row.addr !== 'string') return false;
    const [first,second] = row.addr.trim().split(/\s+/);
    if (['서울','서울시','서울특별시'].includes(first)) return districts.has(second);
    if (first === '중구') return ['신당동','약수동','장충동1가','장충동2가'].includes(row.dong);
    return districts.has(first) && !['강서구','강동구','강북구'].includes(first);
  }

  function validate(data, reco, view) {
    if (!data || !Array.isArray(data.top) || !Array.isArray(data.rest) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(data.built) || !/^\d{4}-\d{2}-\d{2}$/.test(data.collected)) {
      throw new Error('Missing listing data');
    }
    for (const selection of [reco, view]) {
      if (!selection || !Array.isArray(selection.picks) || !Array.isArray(selection.criteria) || !Array.isArray(selection.excluded)) {
        throw new Error('Missing recommendation data');
      }
    }
    for (const row of [...data.top, ...data.rest]) {
      if (!/^[a-z]+_[a-zA-Z0-9_-]+$/.test(row.k)) throw new Error('Invalid listing key');
      if (row.photoUrls) {
        const safePhoto = url => {
          if (typeof url!=='string' || !/^[a-zA-Z0-9_-]+$/.test(row.id)) return false;
          if (row.k==='daangn_'+row.id) return url.startsWith('https://img.kr.gcp-karroter.net/realty/article/'+row.id+'/') &&
            /^https:\/\/img\.kr\.gcp-karroter\.net\/realty\/article\/\d+\/[\w.-]+\?[a-zA-Z0-9_.=&-]+$/.test(url);
          if (row.k==='zigbang_'+row.id) return url.startsWith('https://ic.zigbang.com/ic/items/'+row.id+'/') &&
            /^https:\/\/ic\.zigbang\.com\/ic\/items\/\d+\/\d+\.jpg\?w=1280&h=960&q=80&a=1$/.test(url);
          if (row.k==='dabang_'+row.id) return /^https:\/\/d1774jszgerdmk\.cloudfront\.net\/1024\/[a-zA-Z0-9_-]+$/.test(url);
          return false;
        };
        if (!Array.isArray(row.photoUrls) || !row.nph || row.nph!==row.photoUrls.length ||
            !row.photoUrls.every(safePhoto)) throw new Error('Invalid gallery');
      }
      if (row.naverPhotos || row.luxePhotos) {
        const naver = !!row.naverPhotos;
        const photos = naver ? row.naverPhotos : row.luxePhotos;
        const safe = naver
          ? url => /^https:\/\/landthumb-phinf\.pstatic\.net\/[\w/-]+\/\d+_[\w-]+\.jpg$/.test(url) && url.includes('/' + row.id + '_')
          : url => /^https:\/\/image\.realvalue\.kr\/property-images\/property\/\d{4}\/\d\d\/\d\d\/[\w-]+\/[\w-]+\.jpg$/.test(url);
        if (row.photoUrls || (row.naverPhotos && row.luxePhotos) || !/^\d+$/.test(row.id) ||
            row.k !== (naver ? 'naver_' : 'luxe_') + row.id || !Array.isArray(photos) ||
            !photos.length || row.nph !== photos.length || !photos.every(safe)) throw new Error('Invalid listing photos');
        row.photoUrls = photos;
      }
      if (row.map) {
        if (!/^maps\/[a-zA-Z0-9_-]+\.jpg$/.test(row.map)) throw new Error('Invalid map path');
        row.map = base + row.map;
      }
    }
  }

  async function load() {
    if (loading || initialized) return;
    loading = true;
    controls.forEach(control => { control.disabled = true; });
    document.body.dataset.loading = 'true';
    document.querySelector('main').setAttribute('aria-busy', 'true');
    state.hidden = false;
    retry.hidden = true;
    title.textContent = '매물을 불러오고 있습니다';
    message.textContent = '사진과 최신 매물 정보를 준비하고 있습니다.';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    const requestId = Date.now().toString();
    try {
      const [data, reco, view] = await Promise.all([
        fetchData('data.js', 'DATA', controller, requestId),
        fetchData('reco.js', 'RECO', controller, requestId),
        fetchData('view30.js', 'VIEW30', controller, requestId)
      ]);
      validate(data, reco, view);
      const known = new Set();
      const allowed = row => {
        if (!inSeoul(row)) return false;
        const source = row.k.split('_')[0];
        const individual = (source==='naver' && !!row.naverPhotos) ||
          ((source==='zigbang' || source==='dabang') && !!row.photoUrls);
        const stamp = individual ? data.verifiedListings?.[row.k] : data.verifiedSources?.[source];
        if (!stamp || (!individual && data.unavailableSources?.includes(source)) || row.status !== 'live' ||
            row.goneAt || row.lastSeen !== stamp.slice(0,10) || known.has(row.k)) return false;
        const age = Date.now()-Date.parse(stamp.replace(' ', 'T') + '+09:00');
        if (!Number.isFinite(age) || age > 36*3600000) return false;
        known.add(row.k);
        return true;
      };
      data.top = data.top.filter(allowed);
      data.rest = data.rest.filter(allowed);
      if (!known.size && (!Object.keys(data.verifiedSources || {}).length ||
        Object.values(data.verifiedSources).every(t=>Date.now()-Date.parse(t.replace(' ','T')+'+09:00') > 36*3600000))) {
        throw new Error('stale');
      }
      window.DATA = data;
      window.RECO = reco;
      window.VIEW30 = view;
      window.initializeHomeViewer();
      initialized = true;
      document.body.dataset.loading = 'false';
      document.querySelector('main').setAttribute('aria-busy', 'false');
      controls.forEach(control => { control.disabled = false; });
      state.hidden = true;
    } catch (error) {
      controller.abort();
      title.textContent = '매물 정보를 불러오지 못했습니다';
      message.textContent = '연결 상태를 확인한 뒤 다시 불러오기를 눌러주세요. 원천 데이터를 확인할 수 없어 매물 목록을 표시하지 않았습니다.';
      if (error.message === 'stale') {
        title.textContent = '최근 게시 상태를 확인할 수 없습니다';
        message.textContent = '오래된 매물은 숨겼습니다. 수집이 끝나면 다시 불러와 주세요.';
      }
      retry.hidden = false;
      document.querySelector('main').setAttribute('aria-busy', 'false');
    } finally {
      clearTimeout(timeout);
      loading = false;
    }
  }

  retry.addEventListener('click', load);
  load();
})();
