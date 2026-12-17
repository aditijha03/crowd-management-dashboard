import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { EmptyState, SkeletonBlock } from '../common/StateFeedback';

const COLORS = ['#6FA3A3', '#B4D8D8'];

function GenderPersonIcon({ color }) {
  return (
    <svg
      width="12"
      height="18"
      viewBox="0 0 12 18"
      fill={color}
      aria-hidden="true"
    >
      <circle cx="6" cy="3" r="2.2" />
      <path d="M2.5 7.5C2.5 6.4 3.4 5.5 4.5 5.5H7.5C8.6 5.5 9.5 6.4 9.5 7.5V12H8V17.5H4V12H2.5V7.5Z" />
    </svg>
  );
}

export default function DemographicsDonut({ loading, summary }) {
  const hasData = summary?.hasData;
  const malePct = summary?.malePct ?? 0;
  const femalePct = summary?.femalePct ?? 0;

  const pieData = [
    { name: 'Males', value: malePct },
    { name: 'Females', value: femalePct },
  ];

  return (
    <section className="flex flex-col rounded-xl border border-gray-100 bg-white p-5 shadow-xs sm:p-6">
      <h3 className="text-sm font-semibold text-gray-800 sm:text-[15px]">
        Chart of Demographics
      </h3>

      {loading ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 py-8">
          <SkeletonBlock className="h-44 w-44 rounded-full" />
          <SkeletonBlock className="h-4 w-32" />
          <SkeletonBlock className="h-4 w-32" />
        </div>
      ) : !hasData ? (
        <EmptyState
          title="No demographics data"
          description="Gender split will appear once visitor counts are recorded."
        />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center pt-2">
          <div className="relative h-[200px] w-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={84}
                  paddingAngle={4}
                  cornerRadius={6}
                  startAngle={90}
                  endAngle={-270}
                  stroke="none"
                  isAnimationActive={false}
                >
                  {pieData.map((entry, idx) => (
                    <Cell key={entry.name} fill={COLORS[idx]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val) => [`${val}%`, 'Share']}
                  contentStyle={{
                    borderRadius: '8px',
                    borderColor: '#E5E7EB',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Center label */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[11px] font-medium text-gray-500">
                Total Crowd
              </span>
              <span className="text-lg font-bold text-gray-900">100%</span>
            </div>
          </div>

          <div className="mt-3 space-y-2.5 self-start pl-2">
            <div className="flex items-center gap-2.5 text-sm text-gray-700">
              <GenderPersonIcon color={COLORS[0]} />
              <span>
                <strong className="font-semibold text-gray-900">{malePct}%</strong>{' '}
                Males
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-gray-700">
              <GenderPersonIcon color={COLORS[1]} />
              <span>
                <strong className="font-semibold text-gray-900">{femalePct}%</strong>{' '}
                Females
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
