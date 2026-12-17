import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EmptyState, SkeletonBlock } from '../common/StateFeedback';

function LiveMarkerLabel({ viewBox }) {
  if (!viewBox) return null;
  const { x, y } = viewBox;
  return (
    <g transform={`translate(${x}, ${Math.max(y - 2, 4)})`}>
      <rect x={-10} y={0} width={20} height={36} rx={4} fill="#D92D20" />
      <text
        x={0}
        y={18}
        textAnchor="middle"
        dominantBaseline="central"
        fill="#FFFFFF"
        fontSize={9}
        fontWeight={700}
        letterSpacing="0.06em"
        transform="rotate(-90, 0, 18)"
      >
        LIVE
      </text>
    </g>
  );
}

export default function OccupancyChart({ loading, series = [], showLive = true }) {
  const latestPoint = series.length > 0 ? series[series.length - 1] : null;

  return (
    <section className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h3 className="text-sm font-semibold text-gray-800 sm:text-[15px]">
          Overall Occupancy
        </h3>
        <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
          <span className="h-2.5 w-2.5 rounded-full bg-[#4A9E9C]" />
          <span>Occupancy</span>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3 pt-2">
          <SkeletonBlock className="h-[260px] w-full rounded-lg" />
        </div>
      ) : series.length === 0 ? (
        <EmptyState
          title="No occupancy data for today"
          description="Occupancy trend buckets will appear here once entries are recorded for this site."
        />
      ) : (
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={series}
              margin={{ top: 28, right: 20, left: 4, bottom: 20 }}
            >
              <defs>
                <linearGradient id="occupancyAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4A9E9C" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#4A9E9C" stopOpacity={0.02} />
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
                formatter={(value) => [Math.round(Number(value)), 'Occupancy']}
                labelFormatter={(label) => `Time: ${label}`}
              />

              <Area
                type="monotone"
                dataKey="occupancy"
                stroke="#4A9E9C"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#occupancyAreaFill)"
                isAnimationActive={false}
              />

              {showLive && latestPoint && (
                <ReferenceLine
                  x={latestPoint.timeLabel}
                  stroke="#DC2626"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  label={<LiveMarkerLabel />}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
