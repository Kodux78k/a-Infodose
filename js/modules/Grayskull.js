(() => {
  window.Grayskull?.destroy?.();

  const config = {
    idle: 60000,
    fade: 60000,
    maxGray: 0.95,
    minOpacity: 0.85
  };

  let last = Date.now();
  const controller = new AbortController();

  function wake() {
    last = Date.now();
    render();
  }

  function render() {
    const age = Date.now() - last;

    const p = Math.min(1, Math.max(
      0, (age - config.idle) / config.fade
    ));

    document.querySelectorAll('[data-gray]')
      .forEach(el => {
        el.style.setProperty(
          '--gray', p * config.maxGray
        );

        el.style.setProperty(
          '--alpha',
          1 - p * (1 - config.minOpacity)
        );
      });
  }

  ['pointerdown', 'keydown', 'wheel']
    .forEach(event => {
      document.addEventListener(event, wake, {
        passive: true,
        signal: controller.signal
      });
    });

  const timer = setInterval(render, 1000);

  window.Grayskull = {
    config,
    wake,
    destroy() {
      clearInterval(timer);
      controller.abort();
    }
  };

  render();
})();
