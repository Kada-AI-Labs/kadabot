import type { ComponentProps, ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { KadaIcon } from '@/components/ui/kada-icon';
import './collection-start.css';

type StartCard = {
  icon: ComponentProps<typeof KadaIcon>['name'];
  title: string;
  description: string;
  onClick?: () => void;
};

export function CollectionStart({ icon, title, description, action, readiness, heading, cards }: Omit<StartCard, 'onClick'> & {
  action: ReactNode;
  readiness?: ReactNode;
  heading: string;
  cards: StartCard[];
}) {
  return <div className="collection-start">
    <section className="collection-hero-card">
      <div className="collection-hero-top">
        <span className="collection-symbol"><KadaIcon name={icon} size={20} monochrome /></span>
        {readiness}
      </div>
      <h2>{title}</h2>
      <p>{description}</p>
      <div className="collection-actions">{action}</div>
    </section>
    <section className="collection-side-stack" aria-label={heading}>
      {cards.map(card => {
        const content = <>
          <span className="collection-symbol"><KadaIcon name={card.icon} size={17} monochrome /></span>
          <strong>{card.title}</strong>
          <span className="collection-description">{card.description}</span>
        </>;
        return card.onClick
          ? <Button key={card.title} className="collection-card" variant="ghost" onClick={card.onClick}>
              {content}<ArrowRight aria-hidden="true" />
            </Button>
          : <article key={card.title} className="collection-card">{content}</article>;
      })}
    </section>
  </div>;
}
