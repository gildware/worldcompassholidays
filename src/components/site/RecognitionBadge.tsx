import { recognition } from "@/lib/recognition";

/** "JK Govt. Recognised" line shown at the top of the site and the landing page. */
export function RecognitionBadge({ className }: { className: string }) {
  return (
    <p
      className={className}
      translate="no"
      data-skip-i18n=""
      title={`${recognition.category}, ${recognition.authority}. Registration ${recognition.registrationNumber}, valid to ${recognition.validUpto}.`}
    >
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3 4.5 6v5.5c0 4.4 3.1 8.1 7.5 9.5 4.4-1.4 7.5-5.1 7.5-9.5V6L12 3z" />
        <path d="m8.6 12.2 2.4 2.4 4.4-4.6" />
      </svg>
      <strong>{recognition.label}</strong>
      <span>Reg. No. {recognition.registrationNumber}</span>
    </p>
  );
}
