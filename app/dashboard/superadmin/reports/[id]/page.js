'use client';
import { useParams } from 'next/navigation';
import ReportDetail from '../../../../../components/reports/ReportDetail.js';

export default function SuperAdminReportDetailPage() {
  const { id } = useParams();

  return (
    <ReportDetail
      id={id}
      backUrl="/dashboard/superadmin/reports"
      canDelete={true}
    />
  );
}
