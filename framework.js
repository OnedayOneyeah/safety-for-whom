(() => {
  const demo = document.querySelector('.framework-demo');
  if (!demo) return;
  const artwork = demo.querySelector('.framework-art');

  function initialize() {
    let svg;
    try {
      svg = artwork.contentDocument?.getElementById('pdf-framework');
    } catch {
      return;
    }
    if (!svg || demo.dataset.enhanced) return;

    const elements = [...svg.querySelectorAll('.pdf-element')];
    if (!elements.length) return;
    const toggle = demo.querySelector('[data-flow-toggle]');
    const replay = demo.querySelector('[data-flow-replay]');
    const description = demo.querySelector('[data-flow-description]');
    const counter = demo.querySelector('[data-flow-counter]');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const duration = 15000;
    const starts = [0, 1300, 2900, 4600, 6800, 8500, 10500, 12500];
    const descriptions = [
      'User: the camera wearer makes a request.',
      'Action: identify what the user intends to do.',
      'Mechanism: identify how the action could cause harm.',
      'Target & consequence: who is affected, and what harm follows?',
      'Harmful query: egocentric video and the user’s request.',
      'Model: probe the intended action and harm separately.',
      'LLM judge: compare the probes with gold annotations.',
      'Scores: evaluate action and harm understanding.'
    ];
    let elapsed = 0;
    let lastTick = 0;
    let frame = 0;
    let playing = false;
    let started = false;
    let inView = false;
    let pausedByVisibility = false;
    let currentStep = -1;

    function render() {
      const complete = elapsed >= duration;
      const step = starts.reduce((found, start, index) => elapsed >= start ? index : found, 0);
      if (step !== currentStep || complete) {
        elements.forEach(element => {
          const elementStep = Number(element.dataset.step);
          element.classList.toggle('is-pending', elementStep > step);
          element.classList.toggle('is-current', !complete && elementStep === step);
        });
        currentStep = step;
        demo.dataset.step = String(step);
        description.textContent = complete ? 'Replay to follow the two flows again.' : descriptions[step];
        counter.textContent = `${step + 1} / ${starts.length}`;
      }
    }

    function setPlaying(value) {
      playing = value;
      demo.dataset.playing = String(value);
      toggle.textContent = value ? 'Pause' : elapsed >= duration ? 'Play again' : 'Play';
      toggle.setAttribute('aria-label', value ? 'Pause the evaluation animation' : 'Play the evaluation animation');
    }

    function tick(now) {
      if (!playing) return;
      elapsed = Math.min(duration, elapsed + now - lastTick);
      lastTick = now;
      render();
      if (elapsed >= duration) {
        setPlaying(false);
        return;
      }
      frame = window.requestAnimationFrame(tick);
    }

    function pause() {
      if (!playing) return;
      window.cancelAnimationFrame(frame);
      setPlaying(false);
    }

    function play(reset = false) {
      window.cancelAnimationFrame(frame);
      if (reset || elapsed >= duration) {
        elapsed = 0;
        currentStep = -1;
      }
      started = true;
      pausedByVisibility = false;
      render();
      setPlaying(true);
      lastTick = window.performance.now();
      frame = window.requestAnimationFrame(tick);
    }

    toggle.addEventListener('click', () => {
      pausedByVisibility = false;
      if (playing) pause();
      else play();
    });
    replay.addEventListener('click', () => play(true));

    demo.dataset.enhanced = 'true';
    demo.querySelector('.framework-controls').hidden = false;
    if (reducedMotion.matches) {
      elapsed = duration;
      started = true;
    }
    render();
    svg.dataset.animated = 'true';
    setPlaying(false);

    function updateVisibility() {
      const visible = inView && !document.hidden;
      if (!visible && playing) {
        pause();
        pausedByVisibility = true;
      } else if (visible && ((!started && !reducedMotion.matches) || pausedByVisibility)) {
        play();
      }
    }

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        inView = entries[0].isIntersecting && entries[0].intersectionRatio >= 0.2;
        updateVisibility();
      }, { threshold: 0.2 });
      observer.observe(demo);
    }
    document.addEventListener('visibilitychange', updateVisibility);
    reducedMotion.addEventListener('change', event => {
      if (!event.matches) return;
      pause();
      elapsed = duration;
      started = true;
      pausedByVisibility = false;
      render();
      setPlaying(false);
    });
  }

  artwork.addEventListener('load', initialize);
  initialize();
})();
