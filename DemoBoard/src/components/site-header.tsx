import Link from "next/link";
import { Suspense } from "react";
import { LogOut, PenSquare, UserRound } from "lucide-react";
import { logout } from "@/app/actions/auth";
import { Button, buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-bold tracking-tight">
          DemoBoard
        </Link>
        <Suspense fallback={<div className="h-8 w-40" />}>
          <UserMenu />
        </Suspense>
      </div>
    </header>
  );
}

async function UserMenu() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <nav className="flex items-center gap-2">
        <Link href="/login" className={buttonVariants({ variant: "ghost" })}>
          로그인
        </Link>
        <Link href="/signup" className={buttonVariants()}>
          회원가입
        </Link>
      </nav>
    );
  }

  return (
    <nav className="flex items-center gap-2">
      <span className="hidden items-center gap-1 text-sm text-muted-foreground sm:flex">
        <UserRound className="size-4" />
        <strong className="text-foreground">{user.id}</strong>님
      </span>
      <Link href="/posts/new" className={buttonVariants({ variant: "outline" })}>
        <PenSquare />
        글쓰기
      </Link>
      <form action={logout}>
        <Button type="submit" variant="ghost">
          <LogOut />
          로그아웃
        </Button>
      </form>
    </nav>
  );
}
