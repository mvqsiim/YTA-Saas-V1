import { Button } from './ui/button';

interface DownloadButtonsProps {
  onDownloadJson?: () => void;
  onDownloadMarkdown?: () => void;
  onDownloadSrt?: () => void;
}

export default function DownloadButtons({ onDownloadJson, onDownloadMarkdown, onDownloadSrt }: DownloadButtonsProps) {
  return (
    <div className="flex flex-wrap gap-3">
      {onDownloadJson && (
        <Button variant="outline" onClick={onDownloadJson}>
          Download JSON
        </Button>
      )}
      {onDownloadMarkdown && (
        <Button variant="outline" onClick={onDownloadMarkdown}>
          Download Markdown
        </Button>
      )}
      {onDownloadSrt && (
        <Button variant="outline" onClick={onDownloadSrt}>
          Export .srt
        </Button>
      )}
    </div>
  );
}
