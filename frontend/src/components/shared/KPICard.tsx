interface Props {
  value: string | number
  label: string
  color: string
  change?: string
  changeType?: 'up' | 'down' | 'neutral'
}

export default function KPICard({ value, label, color, change, changeType }: Props) {
  return (
    <div className="card p-5">
      <div className="text-3xl font-bold mb-1" style={{ color }}>{value}</div>
      <div className="text-sm text-gray-500">{label}</div>
      {change && (
        <div className={`text-xs mt-1.5 font-medium ${changeType === 'up' ? 'text-green-600' : changeType === 'down' ? 'text-red-500' : 'text-gray-400'}`}>
          {changeType === 'up' ? '↑' : changeType === 'down' ? '↓' : ''} {change}
        </div>
      )}
    </div>
  )
}
