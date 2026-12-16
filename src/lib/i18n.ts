export type Locale = "ko" | "en";

export const dict = {
  ko: {
    nav: { about: "About", vision: "Vision", work: "What we do", values: "Values", contact: "Contact", notice: "공고" },
    navLabel: "주요 메뉴",
    langLabel: "언어 선택",
    menuOpen: "메뉴 열기",
    menuClose: "메뉴 닫기",
    skip: "본문으로 건너뛰기",
    hero: {
      slogan: "Beyond the Ordinary.",
      sub: "익숙함을 넘어, 새로운 가능성으로.",
      scroll: "아래로 스크롤",
    },
    about: {
      heading: "About",
      lead: "브레이브미르는 디지털 위에서 새로운 가능성을 발견하고, 지속 가능한 가치를 만들어가는 기업입니다.",
      body: "사람과 정보, 그리고 브랜드가 더 나은 방식으로 만나도록. 변화에 대한 용기와 본질에 대한 깊은 고민을 바탕으로, 새로운 경험과 기회를 만들어갑니다.",
    },
    vision: {
      heading: "Vision",
      statement: "Creating Value Beyond Boundaries.",
      body: "정해진 경계를 넘어 새로운 가능성을 발견하고, 기술과 아이디어로 사람과 사회에 의미 있는 가치를 제공하는 기업을 지향합니다.",
    },
    work: {
      heading: "What we do",
      items: [
        { name: "Digital Experience", desc: "사람들이 매일 쓰는 디지털 경험을 만듭니다." },
        { name: "Connected Platforms", desc: "정보와 사람이 자연스럽게 만나는 공간을 만듭니다." },
        { name: "Brand Communication", desc: "브랜드의 이야기가 닿아야 할 사람에게 닿도록 돕습니다." },
        { name: "Technology Partnership", desc: "기업이 변화 앞에서 한 걸음 먼저 나아가도록 함께 고민합니다." },
      ],
    },
    values: {
      heading: "Core Values",
      items: [
        { name: "Courage", desc: "새로운 가능성에 도전하는 용기" },
        { name: "Integrity", desc: "정직함과 책임감을 기반으로 한 신뢰" },
        { name: "Growth", desc: "끊임없는 배움과 지속적인 성장" },
      ],
    },
    contact: {
      heading: "Contact",
      lead: "브레이브미르와 함께할 이야기가 있다면 메일로 보내주세요.",
      note: "보내주신 문의는 확인 후 담당자가 회신드립니다.",
      emailLabel: "기업 문의",
      copy: "주소 복사",
      copied: "복사됨",
    },
    notice: {
      heading: "공고",
      lead: "브레이브미르의 공고를 안내합니다.",
      empty: "아직 등록된 공고가 없습니다.",
      dateLabel: "게시일",
      titleLabel: "제목",
      attachments: "첨부파일",
      back: "목록으로",
    },
    footer: {
      ceoLabel: "대표이사",
      regLabel: "사업자등록번호",
      officeLabel: "본점 소재지",
      rights: "Copyright © BRAVEMIR. All rights reserved.",
      top: "맨 위로",
    },
  },
  en: {
    nav: { about: "About", vision: "Vision", work: "What we do", values: "Values", contact: "Contact", notice: "Notice" },
    navLabel: "Main menu",
    langLabel: "Choose language",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    skip: "Skip to content",
    hero: {
      slogan: "Beyond the Ordinary.",
      sub: "Past the familiar, toward new possibility.",
      scroll: "Scroll down",
    },
    about: {
      heading: "About",
      lead: "BRAVEMIR finds new possibilities in the digital world and builds value that lasts.",
      body: "So that people, information and brands can meet in better ways. With the courage to change and a deep regard for what matters, we create new experiences and opportunities.",
    },
    vision: {
      heading: "Vision",
      statement: "Creating Value Beyond Boundaries.",
      body: "We aim to move past set boundaries, find new possibilities, and bring meaningful value to people and society through technology and ideas.",
    },
    work: {
      heading: "What we do",
      items: [
        { name: "Digital Experience", desc: "We build the digital experiences people use every day." },
        { name: "Connected Platforms", desc: "We build spaces where people and information meet naturally." },
        { name: "Brand Communication", desc: "We help a brand's story reach the people it is meant for." },
        { name: "Technology Partnership", desc: "We work with companies to stay a step ahead of change." },
      ],
    },
    values: {
      heading: "Core Values",
      items: [
        { name: "Courage", desc: "The courage to take on new possibilities" },
        { name: "Integrity", desc: "Trust built on honesty and responsibility" },
        { name: "Growth", desc: "Constant learning and steady growth" },
      ],
    },
    contact: {
      heading: "Contact",
      lead: "If you have something to discuss with BRAVEMIR, send us an email.",
      note: "We read every message and reply as soon as we can.",
      emailLabel: "Business inquiries",
      copy: "Copy address",
      copied: "Copied",
    },
    notice: {
      heading: "Notice",
      lead: "Official notices from BRAVEMIR. Notices are published in Korean.",
      empty: "No notices have been posted yet.",
      dateLabel: "Date",
      titleLabel: "Title",
      attachments: "Attachments",
      back: "Back to list",
    },
    footer: {
      ceoLabel: "CEO",
      regLabel: "Business Registration No.",
      officeLabel: "Head Office",
      rights: "Copyright © BRAVEMIR. All rights reserved.",
      top: "Back to top",
    },
  },
} as const;

export type Dict = (typeof dict)["ko"];
