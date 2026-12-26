"use client";

import { useEffect, useState } from "react";
import { getTeacherChecks, type TeacherCheck } from "@/lib/class-checks";

/**
 * Class checks and how each class did, before and after. The comparison uses
 * only students who finished every check in the set. Only the teacher can
 * assign one, so there are no buttons here.
 */
export function ClassChecksPanel() {
  const [checks, setChecks] = useState<TeacherCheck[]>([]);
  useEffect(() => void getTeacherChecks().then(setChecks), []);
  if (checks.length === 0) return null;
  const num = (v: number | null) => (v === null ? "under 5" : String(v));
  return (
    <div className="sbc-panel" data-panel="class-checks">
      <div className="sbc-panel-head">
        <h2>Class checks</h2>
        <span className="sbc-meta">averages show once 5 students finish</span>
      </div>
      <div className="sbc-panel-body" style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", textAlign: "left", borderSpacing: "0 6px" }}>
          <thead>
            <tr>
              <th>Teacher</th><th>Check</th><th>Class</th><th>Finished</th><th>Average</th><th>Took every check</th><th>Their average</th>
            </tr>
          </thead>
          <tbody>
            {checks.flatMap((c) =>
              c.classes.map((k) => (
                <tr key={`${c.id}:${k.id}`}>
                  <td>{c.teacher ?? "Teacher"}</td>
                  <td>{c.title}{c.assignedAt ? " (open)" : ""}</td>
                  <td>{k.name}</td>
                  <td>{k.finished} of {k.students}</td>
                  <td>{num(k.average)}</td>
                  <td>{k.both}</td>
                  <td>{num(k.bothAverage)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
