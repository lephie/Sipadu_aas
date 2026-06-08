export default function StatCard({ icon, iconBg, iconColor, value, label, trend, trendColor }) {
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-2.5">
        <div className={`w-[34px] h-[34px] rounded-lg flex items-center justify-center ${iconBg}`}>
          <i className={`ti ${icon} text-lg ${iconColor}`} />
        </div>
        {trend && (
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${trendColor}`}>
            {trend}
          </span>
        )}
      </div>
      <p className="text-[22px] font-bold text-[#2D2D2D] leading-none mb-1">{value}</p>
      <p className="text-[11px] text-[#ABABAB]">{label}</p>
    </div>
  );
}
