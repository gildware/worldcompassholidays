/** Small inline icons for the Kashmir landing page buttons. They inherit the button's text colour. */
export function GwIcon({ name }: { name: "phone" | "whatsapp" | "quote" }) {
  if (name === "whatsapp") {
    return (
      <svg className="gw-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M12 3.2A8.7 8.7 0 0 0 4.4 16.3L3.2 20.8l4.6-1.2A8.8 8.8 0 1 0 12 3.2zm4.8 12.3c-.2.6-1.2 1.1-1.7 1.1-.4 0-.9.2-3.1-.7-2.6-1-4.2-3.6-4.3-3.8-.2-.2-1.3-1.7-1.3-3.2s.8-2.3 1.1-2.6c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5.2.6.8 2 .8 2.1.1.2 0 .3-.1.5l-.4.5c-.1.2-.3.3-.1.6.2.3.7 1.2 1.6 1.9 1.1.9 2 1.1 2.3 1.3.2.1.4.1.5-.1l.6-.7c.2-.2.3-.2.6-.1l2 .9c.3.1.4.2.5.4.1.2 0 .8-.2 1.4z"
        />
      </svg>
    );
  }
  if (name === "quote") {
    return (
      <svg className="gw-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <path d="M14 3v5h5" />
        <path d="M9 13h6M9 17h4" />
      </svg>
    );
  }
  return (
    <svg className="gw-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 4h2l1.2 3-1.6 1a12 12 0 0 0 5.4 5.4l1-1.6L19 13v2a2 2 0 0 1-2.2 2A16 16 0 0 1 6 8.2 2 2 0 0 1 8 4z" />
    </svg>
  );
}
