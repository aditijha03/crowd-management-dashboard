import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EmptyState, SkeletonBlock } from '../common/StateFeedback';

export default function DemographicsTrendChart({ loading, series = [] }) {
  return (
    <section className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-gray-800 sm:text-[15px]">
          Demographics Analysis
        </h3>
        <div className="flex items-center gap-4 text-xs font-medium text-gray-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#6FA3A3]" />
            Male
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#A9D1D1]" />
            Female
          </span>
        </div>
      </div>

      {loading ? (
        <SkeletonBlock className="h-[260px] w-full rounded-lg" />
      ) : series.length === 0 ? (
        <EmptyState
          title="No demographics trend data"
          description="Hourly male and female visitor trends will appear here once recorded."
        />
      ) : (
        <div className="h-[270px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={series}
              margin={{ top: 14, right: 16, left: 4, bottom: 20 }}
            >
              <defs>
                <linearGradient id="maleFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6FA3A3" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#6FA3A3" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="femaleFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#A9D1D1" stopOpacity={0.26} />
                  <stop offset="95%" stopColor="#A9D1D1" stopOpacity={0.02} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />

              <XAxis
                dataKey="timeLabel"
                tick={{ fontSize: 11, fill: '#6B7280' }}
                axisLine={{ stroke: '#E5E7EB' }}
                tickLine={false}
                minTickGap={22}
                label={{
                  value: 'Time',
                  position: 'insideBottom',
                  offset: -12,
                  fill: '#6B7280',
                  fontSize: 11,
                }}
              />

              <YAxis
                tick={{ fontSize: 11, fill: '#6B7280' }}
                axisLine={false}
                tickLine={false}
                width={42}
                label={{
                  value: 'Count',
                  angle: -90,
                  position: 'insideLeft',
                  fill: '#6B7280',
                  fontSize: 11,
                }}
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#E5E7EB',
                  borderRadius: '8px',
                  fontSize: '12px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                }}
                formatter={(val, name) => [
                  Math.round(Number(val)),
                  name === 'male' ? 'Male' : 'Female',
                ]}
                labelFormatter={(label) => `Time: ${label}`}
              />

              <Area
                type="monotone"
                dataKey="male"
                stroke="#6FA3A3"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#maleFill)"
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="female"
                stroke="#A9D1D1"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#femaleFill)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
