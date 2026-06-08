const statusConfig = {
  pending:     { label: 'Menunggu',   className: 'badge-pending' },
  received:    { label: 'Diterima',   className: 'badge-received' },
  in_progress: { label: 'Diproses',   className: 'badge-in_progress' },
  resolved:    { label: 'Selesai',    className: 'badge-resolved' },
  rejected:    { label: 'Ditolak',    className: 'badge-rejected' },
};

export default function StatusBadge({ status }) {
  const config = statusConfig[status] || { label: status, className: 'badge-pending' };
  return <span className={config.className}>{config.label}</span>;
}
