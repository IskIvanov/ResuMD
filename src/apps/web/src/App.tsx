import { EXAMPLE_RESUME_MD } from "@resumd/core/resume-md/example.ts";
import { parseResumeMd } from "@resumd/core/resume-md/parser.ts";

const resumeMd = parseResumeMd(EXAMPLE_RESUME_MD);

export function App(): React.JSX.Element {
  
  return (
    <main>
      <h1>{resumeMd.header.name}</h1>
      <h2>{resumeMd.header.headline}</h2>
      <ul>
        {resumeMd.jobs.map((job) => (
          <li key={`${job.company}-${job.role}`}>
            {job.role}, {job.company}
          </li>
        ))}
      </ul>
    </main>
  );
}
