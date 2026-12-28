import React from 'react';
import { PLANT_DEFS, PLANT_ORDER } from '../game/constants.js';
import { Plant } from './Plant.jsx';

export function PlantSelector({
  energy,
  cooldowns = {},
  selectedPlant,
  shovelActive,
  onSelectPlant,
  onToggleShovel,
  onDragStartPlant,
}) {
  return (
    <div className="plant-selector" role="toolbar" aria-label="Defensive plants">
      {PLANT_ORDER.map((id) => {
        const def = PLANT_DEFS[id];
        const cdRatio = cooldowns[id] || 0;
        const canAfford = energy >= def.cost;
        const isReady = cdRatio <= 0 && canAfford;
        const isSelected = selectedPlant === id;

        return (
          <button
            key={id}
            type="button"
            draggable={isReady}
            onDragStart={(e) => {
              if (!isReady) {
                e.preventDefault();
                return;
              }
              e.dataTransfer.setData('text/plain', id);
              onDragStartPlant?.(id);
            }}
            onClick={() => onSelectPlant(id)}
            className={`plant-card ${isSelected ? 'selected' : ''} ${
              !canAfford ? 'unaffordable' : ''
            } ${cdRatio > 0 ? 'cooling' : ''}`}
            style={{ '--card-accent': def.accent }}
            title={`${def.name} (${def.cost} Energy) — ${def.description} [Key ${def.hotkey}]`}
            aria-pressed={isSelected}
          >
            <span className="card-hotkey">{def.hotkey}</span>
            <span className="card-tag">{def.tag}</span>
            <div className="card-art">
              <Plant type={id} size={46} />
            </div>
            <div className="card-name">{def.shortName}</div>
            <div className="card-cost">
              <span className="sun-dot" aria-hidden="true" />
              {def.cost}
            </div>
            {cdRatio > 0 && (
              <div
                className="card-cooldown"
                style={{ height: `${Math.min(100, cdRatio * 100)}%` }}
                aria-hidden="true"
              />
            )}
          </button>
        );
      })}

      <button
        type="button"
        onClick={onToggleShovel}
        className={`plant-card shovel-card ${shovelActive ? 'selected' : ''}`}
        title="Shovel: Remove a plant and refund 50% energy [Key X]"
        aria-pressed={shovelActive}
      >
        <span className="card-hotkey">X</span>
        <span className="card-tag">50%</span>
        <div className="card-art shovel-art" aria-hidden="true">
          <svg width="42" height="42" viewBox="0 0 48 48">
            <path d="M16 32 L34 14" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
            <path d="M32 10 L38 16 L41 12 Q42 8 38 7 Q34 6 32 10 Z" fill="#b45309" stroke="#451a03" strokeWidth="1.5" />
            <path d="M21 35 L13 27 L8 37 Q7 41 11 40 Z" fill="#cbd5e1" stroke="#334155" strokeWidth="2.2" strokeLinejoin="round" />
          </svg>
        </div>
        <div className="card-name">Shovel</div>
        <div className="card-cost refund">REFUND</div>
      </button>
    </div>
  );
}
