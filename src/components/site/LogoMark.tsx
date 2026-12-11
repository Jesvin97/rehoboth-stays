import { useId } from "react";

/** Brand mark: pink blob with a hatched offset shadow and a white ichthys (fish). */
export function LogoMark({ className = "", color = "#bd4f8d" }: { className?: string; color?: string }) {
  const id = useId();
  const blob =
    "M38 78C30 48 58 34 88 38C116 42 142 36 160 58C176 80 158 116 140 146C124 172 104 190 78 182C54 174 56 146 52 124C48 104 42 96 38 78Z";
  return (
    <svg viewBox="26 24 164 170" className={className} aria-hidden="true">
      <defs>
        <pattern id={`${id}-h`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(55)">
          <line x1="0" y1="0" x2="0" y2="6" stroke={color} strokeWidth="2.2" />
        </pattern>
      </defs>
      <path d={blob} transform="translate(22 -10)" fill={`url(#${id}-h)`} />
      <path d={blob} fill={color} />
      <g fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M54 108Q94 72 138 120" />
        <path d="M54 108Q94 144 138 96" />
      </g>
    </svg>
  );
}
