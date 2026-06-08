'use client';
import { useParams } from 'next/navigation';
import ReportDetail from '../../../../../components/reports/ReportDetail.js';

export default function AdminReportDetailPage() {
  const { id } = useParams();

  return (
    <ReportDetail
      id={id}
      backUrl="/dashboard/admin/reports"
      canDelete={false}
    />
  );
}
