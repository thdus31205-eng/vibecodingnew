# DemoBoard

Next.js 16 (App Router) + TypeScript + Tailwind CSS + shadcn/ui 로 만든 게시판입니다.

## 실행

```bash
npm install
npm run dev     # http://localhost:3000
```

배포용 빌드: `npm run build` 후 `npm start`

## 기능

- 회원가입 / 로그인 / 로그아웃 (아이디 + 비밀번호)
  - 아이디: 영문·숫자·`_` 4~20자, 비밀번호: 6자 이상
  - 비밀번호는 bcrypt로 해시해 저장, 세션은 httpOnly 쿠키(7일)
- 게시판은 로그인한 사용자만 이용 가능
- 글 목록(페이지당 10개), 검색(제목·내용·작성자), 글쓰기
- 글 상세, 조회수(사용자당 1회 집계), 본인 글 수정·삭제
- 댓글 작성, 본인 댓글 삭제

## 구조

```
src/
  app/
    page.tsx               글 목록
    login/, signup/        로그인, 회원가입
    posts/new/             글쓰기
    posts/[id]/            글 상세 + 댓글
    posts/[id]/edit/       글 수정
    actions/auth.ts        로그인·회원가입 서버 액션
    actions/posts.ts       글·댓글 서버 액션
  components/              헤더, 폼 등 (ui/ 는 shadcn 컴포넌트)
  lib/
    db.ts                  JSON 파일 저장소 (data/db.json)
    auth.ts                세션·현재 사용자
    posts.ts               글 조회
```

## 데이터

데이터는 `data/db.json` 파일에 저장됩니다(처음 가입할 때 자동 생성, git 제외).
데모용 저장 방식이라 서버 한 대에서만 쓰는 것을 전제로 합니다.
초기화하려면 서버를 끄고 `data` 폴더를 지우면 됩니다.
