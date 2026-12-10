import { EXAMPLE_RESUME_MD } from "@resumd/core/resume-md/example.ts";
import { parseResumeMd } from "@resumd/core/resume-md/parser.ts";
import { Button } from "@/components/ui/button.tsx";

const REPOSITORY_URL = "https://github.com/IskIvanov/ResuMD";
const REPOSITORY_LINK_TEXT = "View on GitHub";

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
      <Button
        nativeButton={false}
        render={<a href={REPOSITORY_URL} />}
        variant="outline"
      >
        {REPOSITORY_LINK_TEXT}
      </Button>
    </main>
  );
}
