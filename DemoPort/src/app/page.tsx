import { ArrowRight, Bot, Clock, Mail, Smartphone, Sparkles, Terminal, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyEmailButton } from "@/components/copy-email-button";
import { Section } from "@/components/section";
import { SiteHeader } from "@/components/site-header";
import { about, courses, expertise, profile, type ExpertiseIcon } from "@/data/profile";

const icons: Record<ExpertiseIcon, LucideIcon> = {
  sparkles: Sparkles,
  bot: Bot,
  terminal: Terminal,
  smartphone: Smartphone,
};

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="top" className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,color-mix(in_oklch,var(--primary),transparent_82%),transparent_60%)]"
          />
          <div className="relative mx-auto max-w-5xl px-4 py-20 sm:py-28">
            <p className="font-mono text-sm text-muted-foreground">
              <span className="text-primary">$</span> whoami
            </p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-6xl">{profile.name}</h1>
            <p className="mt-3 text-xl font-medium text-primary sm:text-2xl">{profile.tagline}</p>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {profile.intro}
            </p>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="전문 분야">
              {expertise.map((e) => (
                <li key={e.title}>
                  <Badge variant="secondary">{e.title}</Badge>
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href="#contact" className={buttonVariants({ size: "lg", className: "px-4" })}>
                강의 문의하기
                <ArrowRight data-icon="inline-end" />
              </a>
              <a
                href="#courses"
                className={buttonVariants({ variant: "outline", size: "lg", className: "px-4" })}
              >
                강의 보기
              </a>
            </div>
          </div>
        </section>

        {/* About */}
        <Section id="about" eyebrow="About" title="안녕하세요, 김땅콩입니다">
          <div className="grid gap-10 md:grid-cols-[3fr_2fr]">
            <div className="space-y-4 leading-relaxed text-muted-foreground">
              {about.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <ul className="space-y-4">
              {about.principles.map((pr, i) => (
                <li key={pr.title} className="flex gap-4">
                  <span className="font-mono text-sm font-semibold text-primary">0{i + 1}</span>
                  <div>
                    <p className="font-semibold">{pr.title}</p>
                    <p className="text-sm text-muted-foreground">{pr.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        {/* Expertise */}
        <Section id="expertise" eyebrow="Expertise" title="전문 분야" className="bg-muted/40">
          <div className="grid gap-4 sm:grid-cols-2">
            {expertise.map((e) => {
              const Icon = icons[e.icon];
              return (
                <Card key={e.title}>
                  <CardHeader>
                    <span className="mb-2 flex size-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <CardTitle className="text-lg font-semibold">{e.title}</CardTitle>
                    <CardDescription className="font-mono text-xs">{e.subtitle}</CardDescription>
                  </CardHeader>
                  <CardContent className="leading-relaxed text-muted-foreground">
                    {e.description}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </Section>

        {/* Courses */}
        <Section id="courses" eyebrow="Courses" title="강의 및 커리큘럼">
          <div className="grid gap-4 md:grid-cols-2">
            {courses.map((c) => (
              <Card key={c.title}>
                <CardHeader>
                  <div className="mb-1 flex flex-wrap gap-1.5">
                    {c.tags.map((t) => (
                      <Badge key={t} variant="outline">
                        {t}
                      </Badge>
                    ))}
                  </div>
                  <CardTitle className="text-lg font-semibold">{c.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <dl className="space-y-1.5 text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <dt>
                        <Users className="size-4" aria-label="대상" />
                      </dt>
                      <dd>{c.audience}</dd>
                    </div>
                    <div className="flex items-center gap-2">
                      <dt>
                        <Clock className="size-4" aria-label="기간" />
                      </dt>
                      <dd>{c.duration}</dd>
                    </div>
                  </dl>
                  <ul className="space-y-1 border-t pt-4">
                    {c.topics.map((t) => (
                      <li key={t} className="flex gap-2">
                        <span className="text-primary" aria-hidden>
                          ›
                        </span>
                        {t}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
          <p className="mt-6 text-sm text-muted-foreground">
            기업·기관 맞춤 강의도 가능합니다. 원하는 주제와 일정을 알려주세요.
          </p>
        </Section>

        {/* Contact */}
        <Section id="contact" eyebrow="Contact" title="강의 · 협업 문의" className="bg-muted/40">
          <div className="max-w-2xl">
            <p className="leading-relaxed text-muted-foreground">
              강의 섭외, 기업 교육, 협업 제안은 이메일로 보내주세요. 확인 후 답장 드리겠습니다.
            </p>
            <p className="mt-6 font-mono text-lg font-semibold break-all sm:text-xl">
              {profile.email}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={`mailto:${profile.email}`}
                className={buttonVariants({ size: "lg", className: "px-4" })}
              >
                <Mail data-icon="inline-start" />
                이메일 보내기
              </a>
              <CopyEmailButton email={profile.email} />
            </div>
          </div>
        </Section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-5xl flex-col gap-1 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {profile.name}. All rights reserved.</p>
          <a href={`mailto:${profile.email}`} className="hover:text-foreground">
            {profile.email}
          </a>
        </div>
      </footer>
    </>
  );
}
