import { content } from "./content.ts";

export function PortfolioBrand() {
  return (
    <span className="portfolio-brand">
      <span className="glass-signature">
        <span className="glass-root"><img src={content.brand.symbol} alt="" width="192" height="192" /></span>
        <img src={content.brand.wordmark} alt={content.brand.name} width="368" height="117" />
      </span>
      <small>{content.brand.creator}</small>
    </span>
  );
}
