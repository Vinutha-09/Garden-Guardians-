import React from 'react';

export function TutorialOverlay({ step, onNext, onSkip }) {
  const steps = [
    {
      title: 'Collect Sunlight Energy',
      text: 'Glowing Sun Orbs fall from the sky and sprout from Sunflower Guardians. Hover or tap them to collect energy!',
      badge: 'STEP 1 OF 3',
    },
    {
      title: 'Plant Your Guardians',
      text: 'Click (or drag) a Sunflower Guardian card (key 1) and place it on the grass grid to build a steady energy economy.',
      badge: 'STEP 2 OF 3',
    },
    {
      title: 'Defend Every Lane!',
      text: 'Place Peashooters (key 2) in front of approaching goblins. Use Ice Flowers to slow fast runners and Bomb Berries for crowds!',
      badge: 'STEP 3 OF 3',
    },
  ];

  const current = steps[step];
  if (!current) return null;

  return (
    <div className="tutorial-toast" role="status" aria-live="polite">
      <div className="tutorial-badge">{current.badge}</div>
      <div className="tutorial-content">
        <h4>{current.title}</h4>
        <p>{current.text}</p>
      </div>
      <div className="tutorial-actions">
        <button type="button" className="btn-ghost-sm" onClick={onSkip}>
          Skip
        </button>
        <button type="button" className="btn-primary-sm" onClick={onNext}>
          {step < steps.length - 1 ? 'Next' : 'Got It!'}
        </button>
      </div>
    </div>
  );
}
