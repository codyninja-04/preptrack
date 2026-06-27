import type { ReadinessResult } from '@/lib/types';

// The headline number. A semicircular SVG arc that fills from red through amber
// to green as the score climbs, with the gaps listed as warning chips below.
export function ReadinessGauge({ readiness }: { readiness: ReadinessResult }) {
  const { score, label, gaps } = readiness;
  const color = scoreColor(score);

  const radius = 90;
  const circumference = Math.PI * radius; // semicircle
  const filled = (score / 100) * circumference;

  return (
    <div className="rounded-2xl border border-border bg-surface p-6">
      <div className="flex flex-col items-center">
        <svg width="220" height="130" viewBox="0 0 220 130" className="overflow-visible">
          {/* Track */}
          <path
            d="M 20 120 A 90 90 0 0 1 200 120"
            fill="none"
            stroke="#374151"
            strokeWidth="14"
            strokeLinecap="round"
          />
          {/* Filled arc */}
          <path
            d="M 20 120 A 90 90 0 0 1 200 120"
            fill="none"
            stroke={color}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={`${filled} ${circumference}`}
          />
          <text x="110" y="100" textAnchor="middle" className="fill-ink" fontSize="44" fontWeight="700">
            {score}
          </text>
          <text x="110" y="122" textAnchor="middle" className="fill-muted" fontSize="13">
            out of 100
          </text>
        </svg>

        <p className="mt-1 text-lg font-semibold" style={{ color }}>
          {label}
        </p>
      </div>

      {gaps.length > 0 && (
        <ul className="mt-5 space-y-2">
          {gaps.slice(0, 3).map((gap, i) => (
            <li
              key={i}
              className="flex items-start gap-2 rounded-xl border border-border bg-bg px-3 py-2 text-sm text-muted"
            >
              <span className="mt-0.5 text-review">!</span>
              <span>{gap}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function scoreColor(score: number): string {
  if (score >= 80) return '#22C55E';
  if (score >= 50) return '#F59E0B';
  return '#EF4444';
}
