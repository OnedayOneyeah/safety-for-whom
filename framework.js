(() => {
  const demo = document.querySelector('.framework-demo');
  const track = document.querySelector('.framework-scroll');
  if (!demo || !track) return;
  const artwork = demo.querySelector('.framework-art');
  const figure = track.querySelector('.evaluation-figure');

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
    const previous = demo.querySelector('[data-flow-previous]');
    const next = demo.querySelector('[data-flow-next]');
    const description = demo.querySelector('[data-flow-description]');
    const counter = demo.querySelector('[data-flow-counter]');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const descriptions = [
      'Harmful query: egocentric video and the user’s request.',
      'Model: probe the intended action and harm separately.',
      'User: the camera wearer makes a request.',
      'Action: identify what the user intends to do.',
      'Mechanism: identify how the action could cause harm.',
      'Target & consequence: who is affected, and what harm follows?',
      'LLM judge: compare the probes with gold annotations.',
      'Scores: evaluate action and harm understanding.'
    ];
    const lastStep = descriptions.length - 1;
    let currentStep = -1;
    let stickyTop = 0;
    let stepDistance = 0;
    let travel = 0;
    let enabled = false;
    let frame = 0;

    function render(step) {
      if (step === currentStep) return;
      elements.forEach(element => {
        const elementStep = Number(element.dataset.step);
        element.classList.toggle('is-pending', elementStep > step);
        element.classList.toggle('is-current', elementStep === step);
      });
      currentStep = step;
      demo.dataset.step = String(step);
      description.textContent = descriptions[step];
      counter.textContent = `${step + 1} / ${descriptions.length}`;
      previous.disabled = !enabled || step === 0;
      next.disabled = !enabled || step === lastStep;
    }

    function update() {
      frame = 0;
      if (!enabled) {
        render(lastStep);
        return;
      }
      const progress = Math.max(0, Math.min(1, (stickyTop - track.getBoundingClientRect().top) / travel));
      render(Math.round(progress * lastStep));
    }

    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    function measure() {
      const navHeight = document.querySelector('.site-nav')?.getBoundingClientRect().height || 0;
      const figureHeight = figure.getBoundingClientRect().height;
      stickyTop = navHeight + 20;
      enabled = figureHeight + stickyTop + 16 <= window.innerHeight;
      stepDistance = Math.max(110, Math.min(180, window.innerHeight * 0.2));
      travel = stepDistance * lastStep;
      track.style.setProperty('--framework-top', `${stickyTop}px`);
      track.style.setProperty('--framework-height', `${figureHeight + travel}px`);
      track.dataset.scrollEnabled = String(enabled);
      demo.dataset.scrollMode = enabled ? 'scroll' : 'static';
      currentStep = -1;
      scheduleUpdate();
    }

    function goToStep(step) {
      if (!enabled) return;
      const start = window.scrollY + track.getBoundingClientRect().top - stickyTop;
      window.scrollTo({
        top: start + Math.max(0, Math.min(lastStep, step)) * stepDistance,
        behavior: reducedMotion.matches ? 'auto' : 'smooth'
      });
    }

    previous.addEventListener('click', () => goToStep(currentStep - 1));
    next.addEventListener('click', () => goToStep(currentStep + 1));
    demo.dataset.enhanced = 'true';
    demo.querySelector('.framework-controls').hidden = false;
    measure();
    update();
    svg.dataset.animated = 'true';

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', measure, { passive: true });
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(measure);
      observer.observe(figure);
    }
    if (document.fonts) document.fonts.ready.then(measure);
  }

  artwork.addEventListener('load', initialize);
  initialize();
})();
