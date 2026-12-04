import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { createFerrofluid } from '../lib/ferrofluid';

export default function AmbientFerrofluid() {
  const { pathname } = useLocation();
  const section = pathname.split('/')[1] || 'home';
  const canvas = useRef(null);
  const renderer = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    const surface = createFerrofluid(canvas.current, (moving, reduced) => {
      setPlaying(moving);
      setAvailable(!reduced);
    }, () => setAvailable(false), { ambient: true });
    renderer.current = surface;
    return () => { surface.dispose(); renderer.current = null; };
  }, []);

  useEffect(() => {
    renderer.current?.refreshLighting({ animate: true });
  }, [section]);

  return <>
    <div className="ambient-fluid" data-lighting="prism" data-fluid-section={section} aria-hidden="true">
      <canvas ref={canvas} />
    </div>
    {available && <button className="ambient-toggle" type="button" onClick={() => renderer.current?.toggle()}>
      {playing ? 'Pause background' : 'Play background'}
    </button>}
  </>;
}
