// 사이트 콘텐츠는 이 파일만 고치면 바뀐다.
// [샘플] 표시가 있는 항목은 실제 데이터로 교체해야 한다.

export const profile = {
  name: "김땅콩",
  role: "AI 코딩 강사",
  tagline: "AI 시대의 코딩을 가르치는 강사",
  intro:
    "바이브코딩과 에이전틱코딩으로 아이디어를 빠르게 서비스로 만드는 방법, 그리고 그 바탕이 되는 Python과 SwiftUI를 가르칩니다.",
  email: "5190939@smrte.co.kr",
};

export const about = {
  paragraphs: [
    "코드를 한 줄씩 외우는 시대는 지나가고 있습니다. 이제는 AI와 대화하며 무엇을 만들지 정하고, AI가 만든 결과를 읽고 판단하는 힘이 더 중요해졌습니다.",
    "강의에서는 개념 설명보다 직접 만들어 보는 시간을 더 많이 둡니다. 수강생이 수업이 끝날 때 동작하는 결과물을 하나씩 가져가는 것을 목표로 합니다.",
  ],
  principles: [
    { title: "만들면서 배운다", description: "매 수업마다 실제로 동작하는 결과물을 완성합니다." },
    { title: "AI를 동료처럼", description: "AI에게 일을 맡기고 결과를 검토하는 습관을 기릅니다." },
    { title: "기초는 단단하게", description: "AI가 만든 코드를 읽고 고칠 수 있는 기본기를 다집니다." },
  ],
};

export type ExpertiseIcon = "sparkles" | "bot" | "terminal" | "smartphone";

export const expertise: {
  title: string;
  subtitle: string;
  description: string;
  icon: ExpertiseIcon;
}[] = [
  {
    title: "바이브코딩",
    subtitle: "Vibe Coding",
    description: "AI와 대화하며 아이디어를 빠르게 동작하는 서비스로 만드는 방법을 배웁니다.",
    icon: "sparkles",
  },
  {
    title: "에이전틱코딩",
    subtitle: "Agentic Coding",
    description: "Claude Code 같은 AI 에이전트에게 작업을 맡기고, 결과를 검토하며 함께 개발합니다.",
    icon: "bot",
  },
  {
    title: "Python",
    subtitle: "Python",
    description: "입문 문법부터 업무 자동화와 데이터 처리까지, 실무에 바로 쓰는 Python을 다룹니다.",
    icon: "terminal",
  },
  {
    title: "SwiftUI",
    subtitle: "SwiftUI",
    description: "선언형 UI로 iOS 앱 화면을 만들고, 앱 하나를 처음부터 끝까지 완성합니다.",
    icon: "smartphone",
  },
];

// [샘플] 실제 강의 목록으로 교체
export const courses: {
  title: string;
  audience: string;
  duration: string;
  topics: string[];
  tags: string[];
}[] = [
  {
    title: "바이브코딩으로 나만의 웹서비스 만들기",
    audience: "코딩 경험이 없는 입문자",
    duration: "4주 · 주 1회 3시간",
    topics: ["AI에게 요구사항을 잘 전달하는 법", "웹페이지 만들고 배포하기", "결과물 다듬고 공유하기"],
    tags: ["바이브코딩", "입문"],
  },
  {
    title: "Claude Code로 배우는 에이전틱코딩",
    audience: "기본 코딩 경험이 있는 개발자",
    duration: "2일 · 하루 6시간",
    topics: ["에이전트에게 작업 맡기기", "결과 검토와 테스트", "실제 프로젝트에 적용하기"],
    tags: ["에이전틱코딩", "실무"],
  },
  {
    title: "업무 자동화를 위한 Python",
    audience: "반복 업무를 줄이고 싶은 직장인",
    duration: "6주 · 주 1회 2시간",
    topics: ["Python 기초 문법", "엑셀·파일 처리 자동화", "웹 데이터 수집"],
    tags: ["Python", "자동화"],
  },
  {
    title: "SwiftUI로 첫 iOS 앱 출시하기",
    audience: "iOS 앱을 만들어 보고 싶은 입문자",
    duration: "8주 · 주 1회 3시간",
    topics: ["SwiftUI 화면 구성", "데이터 저장과 상태 관리", "앱 완성과 배포 준비"],
    tags: ["SwiftUI", "iOS"],
  },
];

export const navItems = [
  { href: "#about", label: "소개" },
  { href: "#expertise", label: "전문 분야" },
  { href: "#courses", label: "강의" },
  { href: "#contact", label: "문의" },
];
