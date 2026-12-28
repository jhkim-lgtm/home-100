// Match spatial notes to a checked advert. Coordinates are public map centres, not surveyed positions.
window.reviewOutlook = row => {
  const review = {
    daangn_4630626: [1,1,'길 건너 숲, 북동쪽엔 이웃집',
      '사진 1·8에서 창 너머로 잔디와 나무가 보여요. 남쪽 길 건너는 숲이에요. 지도 축척으로 보면 집 남쪽 끝에서 길까지 약 10m, 북동쪽 이웃 건물과는 가장 가까운 곳이 약 5m예요. 2025년 8월 로드뷰에는 차 한 대 폭의 진입로와 양쪽의 키 큰 나무가 보여요. 두 차가 엇갈릴 공간과 여름 채광을 확인하세요.',575847,1013471],
    dabang_6b063a2fe2f32f02bdbfea57: [2,1,'큰 창 너머 잔디 정원',
      '사진 1·17·18에서 거실과 정원 사이의 큰 창, 정원을 감싼 수목이 보여요. 추정 지점 남서쪽에 검산초가 있지만 운동장이 창 앞으로 트였는지는 확인되지 않았어요. 2026년 9월 주변 로드뷰에는 낮은 건물과 좁은 길이 보입니다. 항공사진이 흐리고 위치가 반경 100m 내 추정이라 집 앞 도로 폭과 이웃집 간격은 미확인입니다.'],
    daangn_3942659: [3,1,'2층 거실에서 보이는 산 능선',
      '사진 1·2에서는 나무 위로 산 능선이 보이고, 16·17에는 도로와 지붕이 보여요. 하천은 매물 설명에만 나옵니다. 상세 위치가 비공개라 하천 방향과 도로 폭을 대조하지 못했어요. 아래층이 있어 방음도 확인해야 합니다.'],
    daangn_5417579: [4,0,'서쪽 길 건너 어린이공원',
      '회나무로26길 서쪽에 이태원어린이공원이 있어요. 지도 축척상 건물에서 공원 경계까지 약 10~15m로 추정돼요. 2026년 7월 로드뷰에선 나무와 길가 건물이 시야 일부를 가려요. 서쪽 창과 옥탑에서 실제로 공원이 보이는지, 아이들이 이용하는 시간대의 소음과 주차 동선을 확인하세요.',497733,1121865],
    daangn_5511953: [5,6,'복층 테라스에서 보이는 능선',
      '테라스 사진 6에서 낮은 지붕 사이로 산이 보이고 오른쪽에는 높은 건물이 있어요. 지도상 남쪽에도 빌라가 가까워요. 2026년 6월 로드뷰에선 길가에 높은 나무가 보입니다. 거실에서 같은 전망이 나오는지는 미확인입니다.',499106,1108676],
    naver_2669208234: [6,3,'큰 창 너머 도심 전망',
      '사진 3에서 난간 너머로 아파트와 낮은 지붕이 보여요. 창 앞에 바짝 붙은 건물은 보이지 않습니다. 상세 주소가 비공개라 맞은편 건물 높이와 앞길 폭을 대조할 수 없어요.'],
    daangn_4652894: [7,0,'두 면에 창이 있는 상가주택 5층',
      '사진 2·4에서 양쪽 창으로 햇빛이 들어와요. 남쪽과 동쪽에 다른 건물이 가까워요. 2026년 7월 로드뷰에선 좁은 길 양쪽으로 중층 건물이 이어져요. 실제로 멀리 보이는지는 확인이 필요합니다.',504519,1116841],
    daangn_5272075: [8,0,'남쪽 골목 너머 이웃집',
      '지도상 남쪽에 길이 있고 그 건너편에도 건물이 있어요. 2025년 7월 로드뷰에선 차 한 대 폭의 길과 가까운 2층 안팎 건물이 보입니다. 사진은 야간 위주라 낮에 거실 창을 확인하세요.',576683,1017035],
    daangn_4850450: [9,0,'창 맞은편에 이웃집',
      '사진 7에 다른 집이 보이고 항공사진에서도 남쪽을 따라 주택이 이어집니다. 2020년 7월 로드뷰엔 길 양쪽으로 2~3층 주택이 있어요. 촬영 시점이 오래돼 지금의 나무 높이와 도로 상태는 확인해야 합니다.',574269,1047233],
    dabang_6b28714b7ed67739a44b1da5: [10,0,'거실 맞은편에 다른 세대',
      '사진 4에 이웃 건물이 보입니다. 2026년 10월 주변 로드뷰에는 대로와 가로수, 아파트가 함께 보여요. 위치가 반경 100m 내 추정이라 어느 방향의 창이 길을 향하는지와 전용 옥상에서의 전망은 미확인입니다.'],
    dabang_6b0664588042cb284672e237: [11,0,'큰 창과 가까운 건물',
      '사진 1에서 높은 창과 인접 건물이 보여요. 주변은 낮은 건물과 좁은 길이 섞인 주택가입니다. 2026년 7월 로드뷰는 반경 100m 내 추정 위치 기준이라 창 앞 간격을 재기 어렵습니다.'],
    naver_2669639114: [12,0,'남쪽에 빌라가 가까운 3층',
      '일반 지도상 남쪽 인접 빌라와 건물 사이가 약 10m 이내로 보여요. 북쪽과 동쪽에 도로가 있고 2023년 10월 로드뷰에는 담장과 수목이 보입니다. 낮에 남쪽 거실에서 보이는 범위와 사생활을 확인하세요.',500507,1120261],
    daangn_5351436: [13,0,'외관만 공개된 독채',
      '공개된 사진 한 장에는 외관만 나옵니다. 상세 주소도 비공개라 주차장 출입구와 거실 창 앞 건물, 도로 폭은 확인하기 어렵습니다.'],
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
  "daangn_4630626": "32YD90G3YW,NVWB17PC73,01FK94VYQ6,Z6Z38DDDH7,7P370BB57V,QR12R8KV4B,YC6EGZJXPY,RTVFECM20J,1RZJBBT6CR,QCY4KTGYDT,FRJJ15SX6T,EW43DNAHQW,GHDZ732GTQ,G2HM1A2GBE",
  "daangn_3942659": "9M0N4DNJWX,J3P1EVV9BX,01SS8V2HKQ,JJT1D0SGGW,JDQHWTSXMK,GVWZE3Z3QE,XS644920GX,EDZWGVT5J2,8J6GM437YC,AP6Z367JYE,NT37CN6BWC,41E7BNZW6E,8NA3D61Y0B,HWVNJN79DH,Y0BQVJCP8N,J40A5PCQYH,MG5F70ZKS6,XQZ103TT6M",
  "daangn_4850450": "1QNV8KGERK,ZQNWY0RJ32,0XB0WJWNQ6,TP15F6Q1S6,WV9Y87ZYMT,8XVBHWR4FC,FEAGX6KJVW,7K2VSVK9CY,Q2BDRFSM8J",
  "daangn_5272075": "5B2CKVM24Z,P1A5FH0ZZD,0FK47SX7DJ,WJDN0GM4M0,PKQFW9CD14,PJ8HA0STAE,E7MGXXBWVG,4BTD1CQZY4,959R7DFF9C,BEHST6K1EG,M5Z3ZX58ZY,ZH92RXSXM4,AB29KDQCMM,S34SF47MA8,E936A9RS7E",
  "daangn_5351436": "0KNEE3EKFZ",
  "daangn_5511953": "S4M249MG5N,X930263YG3,76H60V4217,ZK3ZJV0D66,QN52S1WECR,WH4SN66TNC,ZQ7PARW6HP,222C2TKXYX,JD6HYD9YFM,W8XC71Z69V",
  "daangn_4652894": "QZYWDWNCX2,DW5NGX3HNN,MD3BRMAQ4R,0KTPNB3S7T,VFETM03TCH,Y1HY6DJYWA,VJYDKM1N9E,7QK77V9YQF,NGN0PTS9TD,Y32SKV45SY",
  "naver_2669208234": "3358027861,3358027882,3358027883,3358027884,3358027885",
  "naver_2669639114": "3639099883,3639099898,3639099901,3639099905,3639099908,3639099910,3639099914,3639099918",
  "dabang_6b0664588042cb284672e237": "FMgEDl3TgJ,aJjV5o1YEs,6gLoVe_NQq,4Cxy3sp-gw,lzmWkjiaWY,wfLdEhd1qO,NalONLXfxK,_NBh55ph8C,JgoOP6Sp_6,dxRBSyqC_D,NgJRPQTxFL,vHupPtL5c-,4CLrC7M4N3,nFZ6GXw2wy,zKX8LkVZzv,jlv5Gwr3Nq,J3MhpJ13MT,NEY55RXaiF,Dgvl7mymCI,SBbNhOZvTh",
  "dabang_6b063a2fe2f32f02bdbfea57": "fSYS4Y_lma,Knv7RgjskD,VjsE09rRDq,meBbuYW1Ok,xFzCeAEIjv,Z8oQDfFxNa,G1gblOWMzc,zx0eRtvDa-,xgxG46s119,b1305fTxFw,HYyc4Fhxcu,wm0O419Quv,ECijmaP3f0,JXibqYB72t,CcuT0TBY7o,E_syBvX4YY,03E69oZkdp,OkRt5DnHSk",
  "dabang_6b28714b7ed67739a44b1da5": "2KaptIFX52,Bkna9BhpWB,211YEpfgF-,ctpSo73grp,QjubuEnBAA,ESqNemk9ag,wgp3hOXo8u,tV732Ywqla,a-0G7Pl0xw,fuEnGQB8Qm,PpdKOE1XLU,Jo9plUnFtr,95bE_uYnQh,fCRzFx09z6,1pww9llf-T,y52O-ecmjp"
};
