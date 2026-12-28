(() => {
  'use strict';
  const attribution = '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';

  function mount(el, row) {
    const L = window.L;
    const center = [Number(row.lat), Number(row.lon)];
    const approximate = row.loc === 'approx';
    const label = approximate ? (row.src === '다방' ? '추정 위치 · 반경 100m' : '주변 추정 위치') :
      row.loc === 'hidden' ? '주소 비공개 · 좌표 기준' : '매물 위치';
    const fallback = row.map;
    if (!L || !row.lat || !row.lon || !center.every(Number.isFinite)) {
      el.textContent = '지도를 불러오지 못했습니다.';
      if (fallback) {
        const image = new Image();
        image.src = fallback;
        image.alt = label;
        el.replaceChildren(image);
      }
      return null;
    }
    el.replaceChildren();
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', label + ' 지도');
    const animate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const map = L.map(el, {
      zoomControl: false, minZoom: 3, maxZoom: 19,
      scrollWheelZoom: true, touchZoom: true, dragging: true,
      zoomAnimation: animate, fadeAnimation: animate, maxBoundsViscosity: 1
    }).setView(center, 17);
    map.attributionControl.setPrefix(false);
    L.control.zoom({zoomInTitle: '지도 확대', zoomOutTitle: '지도 축소'}).addTo(map);
    const points = L.layerGroup().addTo(map);
    if (approximate && row.src === '다방') {
      L.circle(center, {
        radius: 100, weight: 2, color: '#cf353f', fillColor: '#ef464c',
        fillOpacity: .14, interactive: false
      }).addTo(points);
    }
    L.circleMarker(center, {
      radius: 7, color: '#fff', weight: 2.5, fillColor: '#c32735',
      fillOpacity: 1, interactive: false
    }).addTo(points).bindTooltip(label, {
      permanent: true, direction: 'top', offset: [0, -9], opacity: 1
    });

    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution, maxZoom: 19
    });
    const status = document.createElement('span');
    status.className = 'home-map-status';
    status.setAttribute('role', 'status');
    el.appendChild(status);
    let preview = null;
    let removed = false;
    const timer = window.setTimeout(usePreview, 6000);
    function usePreview() {
      if (removed || preview) return;
      clearTimeout(timer);
      if (!fallback) {
        status.textContent = '지도 로딩 실패';
        return;
      }
      // Existing listing JPGs are centered 640 × 320 crops at Web Mercator zoom 17.
      const origin = map.project(center, 17);
      const bounds = L.latLngBounds(
        map.unproject(origin.subtract([320, 160]), 17),
        map.unproject(origin.add([320, 160]), 17)
      );
      preview = L.imageOverlay(fallback, bounds, {alt: label, attribution});
      preview.once('load', () => {
        if (removed) return;
        tiles.remove();
        points.remove(); // The saved map already contains the marker and radius.
        map.setMinZoom(16);
        map.setView(center, 17, {animate: false});
        map.setMaxBounds(bounds);
        status.textContent = '저장된 지도';
      });
      preview.once('error', () => {
        if (removed) return;
        preview.remove();
        status.textContent = '지도 로딩 실패';
      });
      preview.addTo(map);
    }
    const resize = new ResizeObserver(() => {
      if (!removed) map.invalidateSize({animate: false, pan: false});
    });
    resize.observe(el);
    map.once('unload', () => {
      removed = true;
      clearTimeout(timer);
      resize.disconnect();
      status.remove();
    });
    tiles.once('tileerror', usePreview);
    tiles.once('load', () => clearTimeout(timer));
    tiles.addTo(map);
    return map;
  }
  window.HomeMap = {mount};
})();
