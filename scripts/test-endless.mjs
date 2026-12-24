// Runs the endless practice test once per course, side by side: the courses do
// not depend on each other, and together they take about as long as the slowest.
import { spawn } from "node:child_process";

const COURSES = ["pre-algebra", "algebra-1", "geometry", "algebra-2"];
const run = (course) =>
  new Promise((done) => {
    const p = spawn(
      process.execPath,
      ["--no-warnings", "--max-old-space-size=400", "--experimental-strip-types", "--import", "./src/lib/__tests__/alias.mjs", "src/lib/__tests__/endless.test.ts"],
      { env: { ...process.env, COURSE: course } }
    );
    let out = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (out += d));
    p.on("close", (code) => {
      console.log(out.trim());
      done(code);
    });
  });

const codes = await Promise.all(COURSES.map(run));
process.exit(codes.some(Boolean) ? 1 : 0);
