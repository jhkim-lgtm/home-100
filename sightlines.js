// Match spatial notes to a checked advert. Coordinates are public map centres, not surveyed positions.
window.reviewOutlook = row => {
  const review = {
    daangn_5417579: [4,0,'서쪽 길 건너 어린이공원',
      '회나무로26길 서쪽에 이태원어린이공원이 있어요. 지도 축척상 건물에서 공원 경계까지 약 10~15m로 추정돼요. 2026년 7월 로드뷰에선 나무와 길가 건물이 시야 일부를 가려요. 서쪽 창과 옥탑에서 실제로 공원이 보이는지, 아이들이 이용하는 시간대의 소음과 주차 동선을 확인하세요.',497733,1121865],
    daangn_5511953: [5,6,'복층 테라스에서 보이는 능선',
      '테라스 사진 6에서 낮은 지붕 사이로 산이 보이고 오른쪽에는 높은 건물이 있어요. 지도상 남쪽에도 빌라가 가까워요. 2026년 6월 로드뷰에선 길가에 높은 나무가 보입니다. 거실에서 같은 전망이 나오는지는 미확인입니다.',499106,1108676],
    naver_2669208234: [6,3,'큰 창 너머 도심 전망',
      '사진 3에서 난간 너머로 아파트와 낮은 지붕이 보여요. 창 앞에 바짝 붙은 건물은 보이지 않습니다. 상세 주소가 비공개라 맞은편 건물 높이와 앞길 폭을 대조할 수 없어요.'],
    daangn_4652894: [7,0,'두 면에 창이 있는 상가주택 5층',
      '사진 2·4에서 양쪽 창으로 햇빛이 들어와요. 남쪽과 동쪽에 다른 건물이 가까워요. 2026년 7월 로드뷰에선 좁은 길 양쪽으로 중층 건물이 이어져요. 실제로 멀리 보이는지는 확인이 필요합니다.',504519,1116841],
    daangn_5388328: [10,0,'단독 옥상 옆으로 이웃집이 보여요',
      '사진 8·9에서 옥상 옆에 다른 건물이 보여요. 남서쪽에 어린이공원이 있지만 사이에 주택이 있어 거실 전망은 미확인입니다. 2022년 9월 로드뷰상 골목은 차 한 대 폭으로 보여요. 대형차가 들어갈 수 있는지 확인하세요.',506763,1152826],
    zigbang_51710519: [10,0,'옥상 단독 사용 · 전망 미확인',
      '사진 2에서 양쪽 벽에 창이 보입니다. 옥상 사진은 없고 위치는 추정이라 창 앞 건물과의 간격과 골목 진입 폭을 확인해야 합니다.'],
    dabang_6b0664588042cb284672e237: [11,0,'큰 창과 가까운 건물',
      '사진 1에서 높은 창과 인접 건물이 보여요. 주변은 낮은 건물과 좁은 길이 섞인 주택가입니다. 2026년 7월 로드뷰는 반경 100m 내 추정 위치 기준이라 창 앞 간격을 재기 어렵습니다.'],
    naver_2669639114: [12,0,'남쪽에 빌라가 가까운 3층',
      '일반 지도상 남쪽 인접 빌라와 건물 사이가 약 10m 이내로 보여요. 북쪽과 동쪽에 도로가 있고 2023년 10월 로드뷰에는 담장과 수목이 보입니다. 낮에 남쪽 거실에서 보이는 범위와 사생활을 확인하세요.',500507,1120261],
    daangn_5131927: [14,4,'창 너머 도심과 나무',
      '사진 4에 도심과 이웃 건물이 보여요. 2026년 7월 로드뷰에선 가로수가 저층 창 높이까지 올라오고 골목에 차가 늘어서 있어요. 3층 거실에서 나무가 가리는 범위를 확인하세요.',498906,1119029]
  }[row.k];
  if(!review || review[1]>row.nph)return;
  const sequence=(row.photoUrls||row.naverPhotos||[]).map(url=>url.split('?')[0].split('/').pop().split('.')[0].slice(-10)).join(',');
  if(sequence!==galleryOrder[row.k])return;
  const [rank,photo,title,detail,x,y]=review;
  row.outlookReview={rank,photo,title,detail,x,y};
  if(photo)row.viewPhoto=photo;
};

const galleryOrder={
  "daangn_5417579": "EN001893K9,90Y7KMHKPR,JHK7VNRHPM,XF4XY9H8V7,VSR8E1J2EB,262VMH5HZM,SWN0DHRSD2,V5EPMP583S,8H9AZW6BWY,3SHTRDK569",
  "daangn_5131927": "G1FW13JKZ7,60EPRVP8R7,NP5ZPMXCZ5,SQVBG76FD5,BA4T1VXEZX,5Q7F6VH1ZY,J46NT3EAEJ,W89JGZTZGR,E2JNW2AY3D,HBMF1DMVJY",
  "daangn_5511953": "S4M249MG5N,X930263YG3,76H60V4217,ZK3ZJV0D66,QN52S1WECR,WH4SN66TNC,ZQ7PARW6HP,222C2TKXYX,JD6HYD9YFM,W8XC71Z69V",
  "daangn_4652894": "QZYWDWNCX2,DW5NGX3HNN,MD3BRMAQ4R,0KTPNB3S7T,VFETM03TCH,Y1HY6DJYWA,VJYDKM1N9E,7QK77V9YQF,NGN0PTS9TD,Y32SKV45SY",
  "naver_2669208234": "3358027861,3358027882,3358027883,3358027884,3358027885",
  "naver_2669639114": "3639099883,3639099898,3639099901,3639099905,3639099908,3639099910,3639099914,3639099918",
  "dabang_6b0664588042cb284672e237": "FMgEDl3TgJ,aJjV5o1YEs,6gLoVe_NQq,4Cxy3sp-gw,lzmWkjiaWY,wfLdEhd1qO,NalONLXfxK,_NBh55ph8C,JgoOP6Sp_6,dxRBSyqC_D,NgJRPQTxFL,vHupPtL5c-,4CLrC7M4N3,nFZ6GXw2wy,zKX8LkVZzv,jlv5Gwr3Nq,J3MhpJ13MT,NEY55RXaiF,Dgvl7mymCI,SBbNhOZvTh",
  "daangn_5388328": "543KM0R8NM,PQ5HMFDQYR,ASMRYNRKWJ,6RTHHX60MJ,RRARN0XW8A,V4TH5D86HB,PJY8AYPDDN,1N2EMR49XK,PF1MMNMEDK,8APHC76X2K,SJFAP2TGBV",
  "zigbang_51710519": "1,2,3,4,5,6,7,8"
};
