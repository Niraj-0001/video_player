export interface SubtitleCue {
  id: string;
  startTime: number; // in seconds
  endTime: number; // in seconds
  text: string;
}

// Convert timestamp (00:00:00,000 or 00:00.000) to seconds
const parseTimestamp = (timeStr: string): number => {
  const parts = timeStr.trim().replace(',', '.').split(':');
  let seconds = 0;
  
  if (parts.length === 3) {
    // hh:mm:ss.ms
    const hrs = parseFloat(parts[0]);
    const mins = parseFloat(parts[1]);
    const secs = parseFloat(parts[2]);
    seconds = hrs * 3600 + mins * 60 + secs;
  } else if (parts.length === 2) {
    // mm:ss.ms
    const mins = parseFloat(parts[0]);
    const secs = parseFloat(parts[1]);
    seconds = mins * 60 + secs;
  } else {
    seconds = parseFloat(parts[0]) || 0;
  }
  
  return seconds;
};

export const parseSubtitles = (text: string): SubtitleCue[] => {
  const cues: SubtitleCue[] = [];
  
  // Normalize newlines and clean up carriage returns
  const cleanText = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  
  // Split by double newlines (which separates cues)
  // Sometimes multiple empty lines exist, filter empty blocks
  const blocks = cleanText.split(/\n\n+/);
  
  blocks.forEach((block, index) => {
    const lines = block.trim().split('\n');
    if (lines.length < 2) return;
    
    let timeLineIndex = 0;
    // For SRT, the first line is usually the index (e.g. "1")
    // Let's verify if the first line has "-->" or if it is the index
    if (!lines[0].includes('-->')) {
      timeLineIndex = 1;
    }
    
    if (lines[timeLineIndex] && lines[timeLineIndex].includes('-->')) {
      const timeParts = lines[timeLineIndex].split('-->');
      if (timeParts.length === 2) {
        const startTime = parseTimestamp(timeParts[0]);
        const endTime = parseTimestamp(timeParts[1]);
        
        // The remaining lines are the subtitle text
        const textLines = lines.slice(timeLineIndex + 1);
        const text = textLines.join('\n').replace(/<[^>]+>/g, ''); // strip HTML tags
        
        cues.push({
          id: `cue-${index}`,
          startTime,
          endTime,
          text
        });
      }
    }
  });
  
  return cues.sort((a, b) => a.startTime - b.startTime);
};
