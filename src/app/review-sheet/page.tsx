import { Suspense } from "react";
import "./review-sheet.css";
import { ReviewSheetApp } from "./ReviewSheetApp";

export default function ReviewSheetPage() {
  return (
    <Suspense fallback={null}>
      <ReviewSheetApp />
    </Suspense>
  );
}
