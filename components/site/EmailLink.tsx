"use client";

import { useRef, useState } from "react";

const EMAIL = "joebeckgusi@gmail.com";

// mailto: does nothing on computers with no mail app set up (common on Windows), so a
// click also copies the address and says so. Where a mail app exists it still opens.
export default function EmailLink({ className }: { className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  const onClick = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard blocked: the mailto link still runs */
    }
  };
  return (
    <a className={`em-link ${className ?? ""}`} href={`mailto:${EMAIL}`} onClick={onClick}>
      Email
      <span className="em-tip" role="status" data-show={copied || undefined}>
        {copied ? `Copied ${EMAIL}` : ""}
      </span>
    </a>
  );
}
