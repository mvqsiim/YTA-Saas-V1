interface ScriptBeat {
  timecode: string;
  purpose: string;
  voiceover: string;
  broll: string[];
  retention_device: string;
}

export interface ScriptPayload {
  meta: { title: string; niche: string; length_minutes: number; voice: string };
  hook: { line: string; pattern_interrupt: string; open_loop: string };
  beats: ScriptBeat[];
  midroll_reset: { device: string };
  cta_soft: string;
  outro: { callback: string; next_video_seed: string };
}

export function scriptToMarkdown(script: ScriptPayload) {
  const lines: string[] = [];
  lines.push(`# ${script.meta.title}`);
  lines.push(`**Niche:** ${script.meta.niche}`);
  lines.push(`**Voice:** ${script.meta.voice}`);
  lines.push('');
  lines.push('## Hook');
  lines.push(`- Line: ${script.hook.line}`);
  lines.push(`- Pattern Interrupt: ${script.hook.pattern_interrupt}`);
  lines.push(`- Open Loop: ${script.hook.open_loop}`);
  lines.push('');
  lines.push('## Beats');
  script.beats.forEach((beat) => {
    lines.push(`### ${beat.timecode} — ${beat.purpose}`);
    lines.push(`- Voiceover: ${beat.voiceover}`);
    if (beat.broll?.length) {
      lines.push(`- B-roll: ${beat.broll.join(', ')}`);
    }
    lines.push(`- Retention Device: ${beat.retention_device}`);
    lines.push('');
  });
  lines.push('## Mid-roll Reset');
  lines.push(script.midroll_reset.device);
  lines.push('');
  lines.push('## Soft CTA');
  lines.push(script.cta_soft);
  lines.push('');
  lines.push('## Outro');
  lines.push(`- Callback: ${script.outro.callback}`);
  lines.push(`- Next Video Seed: ${script.outro.next_video_seed}`);
  return lines.join('\n');
}

export function scriptToSrt(script: ScriptPayload) {
  return script.beats
    .map((beat, idx) => {
      const [start, end] = beat.timecode.split('-');
      return `${idx + 1}\n${formatSrtTimestamp(start)} --> ${formatSrtTimestamp(end)}\n${beat.voiceover}\n`;
    })
    .join('\n');
}

function formatSrtTimestamp(time: string) {
  const [minutes, seconds] = time.split(':').map(Number);
  return `00:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')},000`;
}
