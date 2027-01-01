"use client";

export function SkillPicker({ t, options, value, onChange }) {
  function toggle(item) {
    onChange(value.includes(item) ? value.filter((entry) => entry !== item) : [...value, item]);
  }
  return (
    <div className="chip-row">
      {options.map((key) => (
        <button type="button" key={key} className={`pill ${value.includes(key) ? "on" : ""}`} onClick={() => toggle(key)}>
          {t[key] || key}
        </button>
      ))}
    </div>
  );
}
