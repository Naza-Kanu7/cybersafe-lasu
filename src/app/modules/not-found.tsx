import Link from "next/link";
import { statusActionClass, StatusPage } from "@/components/layout/status-page";

export default function ModuleNotFound() {
  return (
    <StatusPage
      title="Page not found"
      body="That module, lesson, quiz, or scenario is not part of this course."
    >
      <Link href="/modules" className={statusActionClass}>
        Back to modules
      </Link>
    </StatusPage>
  );
}
