"use client";

import { Children } from "react";
import type { ComponentType, ReactNode } from "react";
import AnimatedContentJs from "./AnimatedContent";

const AnimatedContent = AnimatedContentJs as unknown as ComponentType<
  Record<string, unknown>
>;

export default function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <AnimatedContent
      container="#top"
      distance={100}
      direction="vertical"
      duration={0.8}
      ease="power3.out"
      blur={0}
      stagger={Children.count(children) > 1 ? 0.08 : 0}
      threshold={0.1}
      delay={delay / 1000}
      className={className}
    >
      {children}
    </AnimatedContent>
  );
}