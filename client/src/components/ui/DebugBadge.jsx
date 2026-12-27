// Shows where the page data came from. Visible with ?debug, and (red) while developing if the SAMPLE data is shown instead of the live file.
// Green = live data from the published file. Red = the SAMPLE file (the live file could not be used).
export default function DebugBadge({ content }) {
  const s = content._source || {};
  const m = content.meta;
  return (
    <div className={`debug ${s.sample ? 'bad' : ''}`}>
      {s.sample ? 'SAMPLE DATA (not live)' : 'Live data'}{import.meta.env.DEV ? `: ${s.url}` : ''}
      {m ? ` | version ${m.version} | published ${m.publishedAt}` : ' | no version info'}
      {` | trainers ${content.trainers?.length ?? 0} | gallery ${content.gallery?.length ?? 0}`}
      {s.error ? ` | problem: ${s.error}` : ''}
    </div>
  );
}
