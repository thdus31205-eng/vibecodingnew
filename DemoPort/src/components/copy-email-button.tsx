"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

function legacyCopy(text: string) {
  const el = document.createElement("textarea");
  el.value = text;
  el.setAttribute("readonly", "");
  el.style.position = "fixed";
  el.style.opacity = "0";
  document.body.appendChild(el);
  el.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  el.remove();
  return ok;
}

export function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      // 클립보드 권한이 막힌 환경을 위한 대체 방식
      if (legacyCopy(email)) setCopied(true);
      else window.prompt("이메일 주소를 복사하세요", email);
    }
  }

  return (
    <>
      <Button variant="outline" size="lg" onClick={copy}>
        {copied ? <Check /> : <Copy />}
        {copied ? "복사됨" : "주소 복사"}
      </Button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "이메일 주소를 복사했습니다" : ""}
      </span>
    </>
  );
}
