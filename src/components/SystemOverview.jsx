export default function SystemOverview() {
  return <figure className="system-overview">
    <svg viewBox="0 0 360 450" role="img" aria-labelledby="system-title system-description">
      <title id="system-title">Apps, local LastDB, and the optional cloud relay</title>
      <desc id="system-description">Apps send requests to LastDB on the device. LastDB checks permissions and commits encrypted records. LastDB Cloud carries encrypted backup and sharing traffic to other devices. The publisher checks member proposals inside LastDB.</desc>
      <defs>
        <pattern id="overview-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V6" stroke="var(--diagram-dim)" strokeWidth="0.5" /></pattern>
        <marker id="overview-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto-start-reverse"><path d="M0 0L6 3.5L0 7" fill="none" stroke="var(--diagram-ink)" strokeWidth="1" /></marker>
      </defs>
      <g fontFamily="var(--mono)" fontSize="13" fill="var(--diagram-ink)" stroke="var(--diagram-ink)" strokeWidth="1">
        <path d="M12 28H348M12 23V33M348 23V33" fill="none" /><text x="180" y="18" textAnchor="middle" stroke="none" fontSize="11">ON YOUR DEVICE</text>
        <rect x="12" y="48" width="336" height="78" fill="none" />
        <text x="26" y="74" stroke="none">APPS</text><text x="26" y="98" stroke="none" fontSize="12">Request records by schema and key.</text>
        <path d="M180 126V162" markerStart="url(#overview-arrow)" markerEnd="url(#overview-arrow)" fill="none" /><text x="196" y="149" stroke="none" fontSize="10">requests / results</text>
        <rect x="12" y="170" width="336" height="126" fill="none" />
        <text x="26" y="196" stroke="none">LASTDB</text><text x="26" y="219" stroke="none" fontSize="12">Check permissions and record rules.</text><text x="26" y="240" stroke="none" fontSize="12">Commit before local success.</text>
        <rect x="26" y="254" width="308" height="26" fill="url(#overview-hatch)" /><rect x="75" y="258" width="210" height="18" fill="var(--diagram-paper)" stroke="none" /><text x="180" y="271" textAnchor="middle" stroke="none" fontSize="11">ENCRYPTED LOCAL DISK</text>
        <path d="M180 296V340" markerStart="url(#overview-arrow)" markerEnd="url(#overview-arrow)" fill="none" /><text x="196" y="323" stroke="none" fontSize="10">encrypted bytes</text>
        <rect x="12" y="348" width="336" height="72" fill="none" strokeDasharray="5 4" /><text x="26" y="374" stroke="none">LASTDB CLOUD · OPTIONAL</text><text x="26" y="399" stroke="none" fontSize="12">Relay to other devices and backup.</text>
        <text x="180" y="442" textAnchor="middle" stroke="none" fontSize="10">Each device has its own LastDB.</text>
      </g>
    </svg>
    <figcaption>Local commits, cloud uploads, and publisher acceptance are separate events. The publisher checks shared proposals inside LastDB.</figcaption>
  </figure>;
}
