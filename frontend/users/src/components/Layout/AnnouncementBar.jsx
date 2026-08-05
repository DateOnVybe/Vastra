export function AnnouncementBar() {
  const messages = [
    " Complementry Shipping across India",
    "Signature keepsake packaging with every order",
    "Visit our store in Lucknow — see & feel our sarees in person",

  ];

  return (
    <div className="bg-[#8B1E3F] text-white text-[11px] uppercase tracking-[0.24em] py-2.5 shadow-sm">
      <div className="container-luxe flex items-center justify-center gap-8 overflow-hidden">
        {messages.map((m, i) => (
          <span
            key={i}
            className={i === 0 ? "" : "hidden md:inline"}
          >
            • {m}
          </span>
        ))}
      </div>
    </div>
  );
}