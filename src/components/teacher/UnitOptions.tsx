import { visibleCourses } from "@/data/curriculum";

/** Every unit a teacher can assign or lock, grouped by course, as <option>s for a unit <select>. */
export function UnitOptions() {
  return (
    <>
      {visibleCourses().map((c) => (
        <optgroup key={c.id} label={c.title}>
          {c.units.map((u) => (
            <option key={u.id} value={u.id}>
              {c.id === "algebra-1" ? "" : `${c.title} `}Unit {u.number}: {u.title}
            </option>
          ))}
        </optgroup>
      ))}
    </>
  );
}
