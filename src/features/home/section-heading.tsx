import type { ReactNode } from 'react';

export const WIDTH = 'mx-auto w-full max-w-[86rem] px-4 sm:px-6';

export function SectionHeading({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 id={id} className="font-title text-[clamp(2.6rem,5vw,4.5rem)] leading-[0.95] font-black">
      {children}
    </h2>
  );
}
