import {
  Timeline,
  TimelineContent,
  TimelineDate,
  TimelineHeader,
  TimelineIndicator,
  TimelineItem,
  TimelineSeparator,
} from "@resumd/ui/components/reui/timeline.tsx";
import type { ResumeVersion } from "../api/timeline.ts";

const EMPTY_TIMELINE = "Save to start your timeline.";
const DESCRIPTION_PLACEHOLDER = "No description yet";
const DATE_FORMAT = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

type VersionTimelineProps = {
  versions: ResumeVersion[];
  selectedVersionId: number | undefined;
  onSelect: (versionId: number) => void;
};

export const VersionTimeline = ({
  versions,
  selectedVersionId,
  onSelect,
}: VersionTimelineProps): React.JSX.Element => {
  if (versions.length === 0) {
    return (
      <p className="px-4 text-sm text-muted-foreground">{EMPTY_TIMELINE}</p>
    );
  }

  return (
    // No step is "completed": only the selected Version is highlighted.
    <Timeline value={0} className="px-4 py-2">
      {versions.map((version, position) => (
        <TimelineItem key={version.id} step={position + 1}>
          <TimelineIndicator className="group-has-[[aria-current=true]]/timeline-item:border-primary group-has-[[aria-current=true]]/timeline-item:bg-primary" />
          <TimelineSeparator />
          <button
            type="button"
            aria-current={version.id === selectedVersionId}
            onClick={() => onSelect(version.id)}
            className="-ms-2 -mt-1 cursor-pointer px-2 py-1 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-[current=true]:bg-muted"
          >
            <TimelineHeader render={<span />} className="block">
              <TimelineDate dateTime={version.createdAt}>
                {DATE_FORMAT.format(new Date(version.createdAt))}
              </TimelineDate>
            </TimelineHeader>
            <TimelineContent render={<span />} className="block">
              {DESCRIPTION_PLACEHOLDER}
            </TimelineContent>
          </button>
        </TimelineItem>
      ))}
    </Timeline>
  );
};
