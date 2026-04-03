import LostFoundStudent from "@/pages/student/LostFound";
import { ErrorBoundary } from "@/App";

export default function StaffLostFound() {
  return (
    <ErrorBoundary>
      <LostFoundStudent />
    </ErrorBoundary>
  );
}
