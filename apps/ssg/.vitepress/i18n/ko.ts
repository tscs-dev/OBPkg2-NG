export default {
  brand: {
    title: 'HSRoutes',
    subtitle: '',
  },
  nav: {
    home: '홈',
    packages: '애드온 목록',
    about: '소개',
    menu: '메뉴',
    language: '언어',
  },
  stats: {
    downloads: '총 다운로드',
    users: '총 이용자',
    packages: '수록 노선 패키지',
    operating: '운영 기간',
    unitTenThousand: '만 회',
    unitTimes: '회',
    unitUsers: '명',
    unitPackages: '개',
    unitYears: '년',
    unitDays: '일',
  },
  landing: {
    headline: 'HSRoutes: 철도 시뮬레이터 노선 원클릭 다운로드 및 설치',
    summary:
      'HSRoutes는 커뮤니티 제작자의 허가를 받아 공유되는 Hmmsim 2 및 OpenBVE 호환 노선을 한곳에 모아, 클라우드에서 파일을 찾고 압축을 풀어 폴더에 옮기는 번거로운 과정을 생략합니다.',
    downloadApk: 'Android 앱 다운로드 (APK)',
    browseCatalog: '웹 카탈로그 보기',
    metaLicense: '무료 · 오픈 소스',
    metaPlatforms: 'Android(Hmmsim 2) 및 PC(OpenBVE) 지원',
    badgeTitle: '최신 버전',
    recentHeading: '최근 업데이트 노선',
    viewAllPackages: '모두 보기',
    recentFallback:
      '최근 노선을 불러오지 못했습니다. 웹 카탈로그에서 전체 콘텐츠를 확인할 수 있습니다.',
    quickStartHeading: '빠른 시작',
    steps: [
      {
        num: '01',
        title: 'Android 앱 다운로드 및 설치',
        detail:
          'Android 기기에 HSRoutes APK를 설치하고 앱을 실행하면, 이름이나 플랫폼별로 커뮤니티 노선을 검색할 수 있습니다.',
      },
      {
        num: '02',
        title: '원클릭 다운로드 및 자동 설치',
        detail:
          '노선을 선택하면 앱이 자동으로 다운로드하고 설치합니다. Hmmsim 2를 열면 바로 운전할 수 있습니다.',
      },
      {
        num: '03',
        title: 'PC / OpenBVE 사용자는 직접 다운로드',
        detail:
          '앱을 설치할 필요 없이 웹 카탈로그에서 OpenBVE 호환 노선 압축 파일을 찾아 바로 다운로드할 수 있습니다.',
      },
    ],
    uploadHeading: '나의 노선 업로드',
    uploadBody:
      '직접 제작했거나 배포 허가를 받은 노선을 HSRoutes에 게시하여 커뮤니티에 공유해 보세요.',
    uploadTutorial: '업로드 가이드',
    creatorPortal: '크리에이터 포털',
    licenseHeading: '오픈 소스 및 콘텐츠 권리',
    licenseSoftware:
      'HSRoutes 앱은 {gplLink}에 따라 무료 오픈 소스로 제공되며, 소스 코드는 {githubLink}에서 확인할 수 있습니다.',
    licenseGplLink: 'GPLv3 라이선스',
    licenseGithubLink: 'GitHub',
    licenseContentNotice:
      '사이트 내 노선 및 기타 콘텐츠의 저작권은 각 원작자에게 있습니다. 원작자가 별도로 허가하지 않는 한, 재배포·수정·상업적 이용에는 사전 허가가 필요합니다.',
  },
  footer: {
    credit: 'HSRoutes는 Zbx1425이 개발하고 운영합니다',
    about: '소개',
    gplv3: 'GPLv3 라이선스',
    github: 'GitHub',
  },
  announcement: {
    title: '공지사항',
    openOnWiki: 'Wiki에서 보기',
    loadError: '공지사항을 불러오지 못했습니다.',
    retry: '재시도',
  },
  ad: {
    disclaimer:
      '이 페이지에는 제3자 광고가 포함될 수 있습니다. 해당 광고는 본 사이트에서 제공하는 것이 아니며, 본 사이트에서 관리하는 콘텐츠가 아니므로 이용 시 주의해 주시기 바랍니다.',
  },
  install: {
    wechatQqTip:
      'WeChat/QQ 인앱 브라우저를 사용 중입니다. 일부 기능이 제한될 수 있습니다. 오른쪽 상단 메뉴에서 "브라우저에서 열기"를 선택해 주세요.',
    intro:
      'HSRoutes는 이 노선의 공식 설치 도구입니다. 앱을 다운로드하면 원클릭으로 설치할 수 있습니다.',
    downloadApk: 'HSRoutes Android 앱 다운로드 (APK)',
    openInClient: 'HSRoutes 앱에서 열기',
    fallbackHint: '자동으로 열리지 않으면 앱에서 직접 검색해 주세요',
    copyButton: '복사',
    copiedButton: '복사됨',
    viewDetail: '상세 보기',
    errorInvalidLink: '설치 링크가 유효하지 않거나 손상되었습니다',
    errorInvalidLinkDesc:
      '링크에서 유효한 노선 정보를 확인할 수 없습니다. URL이 완전한지 확인해 주세요.',
    errorUnsupportedPlatform: '해당 플랫폼의 원클릭 설치를 지원하지 않습니다',
    errorUnsupportedPlatformDesc:
      '현재 Hmmsim 2 플랫폼만 원클릭 설치를 지원합니다. 다른 플랫폼은 카탈로그에서 직접 다운로드해 주세요.',
    errorNotFound: '해당 노선 패키지를 찾을 수 없습니다',
    errorNotFoundDesc:
      '제작자가 삭제했거나 존재하지 않는 노선입니다.',
    errorNetwork: '노선 정보를 가져오지 못했습니다',
    errorNetworkDesc: '네트워크 연결을 확인한 후 다시 시도해 주세요.',
    retryButton: '재시도',
    goHome: '홈으로 돌아가기',
    browseCatalog: '카탈로그 보기',
  },
  android: {
    credit:
      '이 사이트는 1인 개발자 {author} 님이 자비로 개발·운영 및 유지보수하고 있습니다. 공식 사이트: {website} · 문제가 있으면 연락처({contact})로 문의해 주세요.',
    uploadRowTitle: '자작 또는 허가받은 노선 업로드',
    uploadRowAction: '업로드 가이드',
    licenseSoftware:
      '이 앱은 {gplLink}에 따라 무료로 배포되며 자유롭게 사용 및 공유할 수 있습니다.',
    licenseGplLink: 'GPLv3 라이선스',
    licenseContentNotice:
      '앱 내 노선 및 기타 콘텐츠의 저작권은 각 원작자에게 있습니다. 원작자가 별도로 허가하지 않는 한, 배포·수정·상업적 이용에는 사전 허가가 필요합니다.',
  },
}