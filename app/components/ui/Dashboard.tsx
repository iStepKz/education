import type { ReactNode } from "react";
import { Container } from "./Container";

type DashboardProps = {
  header: ReactNode;
  sidebar?: ReactNode;
  children: ReactNode;
};

export function Dashboard({ header, sidebar, children }: DashboardProps) {
  return (
    <Container className="py-8 text-brand-navy lg:py-12">
      <header className="mb-6">{header}</header>
      <div className={sidebar ? "grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]" : undefined}>
        {sidebar && <aside className="min-w-0">{sidebar}</aside>}
        <div className="min-w-0">{children}</div>
      </div>
    </Container>
  );
}
