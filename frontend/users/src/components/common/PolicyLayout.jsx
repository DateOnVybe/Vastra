import React from "react";

export const PolicyLayout = ({ updated, children }) => {
  return (
    <section className="container-luxe py-6 md:py-10">
      <div className="max-w-3xl mx-auto">
        <p className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground mb-10">
          Last updated: {updated}
        </p>

        <article className="prose-vastramaya space-y-6">
          {children}
        </article>
      </div>
    </section>
  );
};

export const PolicySection = ({ title, children }) => {
  return (
    <section>
      <h2 className="font-display text-2xl md:text-3xl text-foreground mb-3">
        {title}
      </h2>

      <div className="gold-divider mb-5" />

      <div className="text-muted-foreground leading-relaxed space-y-3 [&_a]:text-primary [&_strong]:text-foreground">
        {children}
      </div>
    </section>
  );
};

