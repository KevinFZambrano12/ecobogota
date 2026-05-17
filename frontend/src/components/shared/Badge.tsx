interface Props {
  type: 'urgencia' | 'estado'
  value: string
}

const urgenciaClass: Record<string, string> = {
  Baja:    'bg-gray-100 text-gray-700',
  Media:   'bg-amber-50 text-amber-800',
  Alta:    'bg-orange-50 text-orange-800',
  Crítica: 'bg-red-100 text-red-800',
}
const estadoClass: Record<string, string> = {
  Pendiente:   'bg-yellow-100 text-yellow-800',
  'En proceso':'bg-blue-100 text-blue-800',
  Resuelto:    'bg-green-100 text-green-800',
}

export default function Badge({ type, value }: Props) {
  const cls = type === 'urgencia' ? urgenciaClass[value] : estadoClass[value]
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${cls || 'bg-gray-100 text-gray-700'}`}>
      {value}
    </span>
  )
}
