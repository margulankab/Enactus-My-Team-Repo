// A slow ribbon of every lab's logo and name under the hero. It loops sideways, pauses under the pointer, and each lab is a
// link to the Models list filtered to it. Two copies of the row make the loop seamless; the second is hidden from screen readers
// and from the keyboard. Under reduced motion the ribbon holds still and wraps.
import { LabLogo } from "../domain/Logo";

export function LabStrip({ labs, countOf, onOpen }: { labs: readonly string[]; countOf(lab: string): number; onOpen(lab: string): void }) {
  const row = (copy: boolean) => (
    <ul className="ls-row" aria-hidden={copy || undefined}>
      {labs.map((lab) => (
        <li key={lab}>
          <button type="button" className="ls-item" tabIndex={copy ? -1 : undefined} onClick={() => onOpen(lab)} aria-label={copy ? undefined : `${lab}, ${countOf(lab)} models`}>
            <LabLogo lab={lab} size="lg" />
            <span className="ls-name">{lab}</span>
            <span className="ls-count">{countOf(lab)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
  return (
    <section className="ls" aria-label="Labs in the atlas">
      <div className="ls-track">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}
