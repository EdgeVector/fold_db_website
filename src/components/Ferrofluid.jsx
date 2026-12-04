import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { createFerrofluid } from '../lib/ferrofluid';

export default function Ferrofluid() {
  const canvas = useRef(null);
  const renderer = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    setUnavailable(false);
    const surface = createFerrofluid(canvas.current, (moving, reduceMotion) => {
      setPlaying(moving);
      setReduced(reduceMotion);
    }, () => setUnavailable(true));
    renderer.current = surface;
    return () => { surface.dispose(); renderer.current = null; };
  }, []);

  return <div className="ferrofluid" data-lighting="prism">
    <div className="ferrofluid-stage">
      <canvas ref={canvas} role="img" aria-label="A black metallic liquid. Spikes travel across its reflective surface and gently follow your cursor." />
      {unavailable && <p className="ferrofluid-fallback">The liquid surface needs WebGL. You can still explore every part of LastDB below.</p>}
    </div>
    <div className="ferrofluid-actions">
      <div className="ferrofluid-links"><Link className="fg-btn fg-btn-primary" to="/developer">Build with LastDB</Link><Link className="ferro-cloud-link" to="/cloud">Explore LastDB Cloud</Link></div>
      {!unavailable && <button className="surface-toggle" type="button" onClick={() => renderer.current?.toggle()}>
        {reduced ? 'Change surface' : playing ? 'Pause surface' : 'Play surface'}
      </button>}
    </div>
  </div>;
}
