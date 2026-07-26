import { FiAward, FiZap } from 'react-icons/fi';

const LEVEL_XP_THRESHOLD = 100; // mirrors server/config/constants.js

const BADGE_LABELS = {
  'first-analysis': 'First Analysis',
  'streak-7': '7-Day Streak',
  'streak-30': '30-Day Streak',
  'bug-hunter': 'Bug Hunter',
  optimizer: 'Optimizer',
  polyglot: 'Polyglot',
};

export default function StreakBadgesCard({ stats }) {
  const xpIntoLevel = stats.xp % LEVEL_XP_THRESHOLD;
  const xpProgressPct = Math.round((xpIntoLevel / LEVEL_XP_THRESHOLD) * 100);

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold font-display text-slate-800 dark:text-slate-100">
          Progress
        </h3>
        <span className="flex items-center gap-1 text-xs font-medium text-orange-500">
          <FiZap /> {stats.currentStreak} day streak
        </span>
      </div>

      <div className="mb-5">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
          <span>Level {stats.level}</span>
          <span>
            {xpIntoLevel} / {LEVEL_XP_THRESHOLD} XP
          </span>
        </div>
        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-primary-500 rounded-full transition-all duration-500"
            style={{ width: `${xpProgressPct}%` }}
          />
        </div>
      </div>

      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
          Badges
        </p>
        {stats.badges?.length ? (
          <div className="flex flex-wrap gap-2">
            {stats.badges.map((badge) => (
              <span
                key={badge}
                className="inline-flex items-center gap-1 text-xs font-medium bg-primary-50 text-primary-700 dark:bg-primary-500/10 dark:text-primary-300 px-2.5 py-1 rounded-full"
              >
                <FiAward size={12} />
                {BADGE_LABELS[badge] || badge}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400">
            No badges yet — analyze some code to start earning them.
          </p>
        )}
      </div>
    </div>
  );
}
