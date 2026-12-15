// A demo preference only. Dropping a Kaiju element into another site writes no storage.
{
  const button = document.querySelector('[data-effects]');
  const key = 'kaiju.effects';
  function setEffects(enabled) {
    window.Kaiju.effectsMuted = !enabled;
    button.setAttribute('aria-pressed', String(enabled));
    button.textContent = enabled ? 'Effects on' : 'Effects off';
  }
  let enabled = true;
  try { enabled = localStorage.getItem(key) !== 'off'; } catch {}
  setEffects(enabled);
  button.onclick = () => {
    setEffects(window.Kaiju.effectsMuted);
    try { localStorage.setItem(key, window.Kaiju.effectsMuted ? 'off' : 'on'); } catch {}
  };
}
