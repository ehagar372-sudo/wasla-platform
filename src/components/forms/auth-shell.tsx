import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { LogoMark } from "@/components/ui/logo";

export function AuthShell({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="hero-glow">
      <Container className="grid min-h-[calc(100vh-4.5rem)] place-items-center py-12">
        <div className="card enter enter-scale w-full max-w-md p-7 sm:p-9">
          <LogoMark className="animate-float mb-5 size-11" />
          <h1 className="text-3xl font-black">{title}</h1>
          <p className="mb-8 mt-2 text-muted">{text}</p>
          <div className="stagger-fields">{children}</div>
        </div>
      </Container>
    </div>
  );
}
