// Effet local déclenché par le bouton Meteor.
window.KOBMeteor = function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const trail = document.createElement('i');
  trail.setAttribute('aria-hidden','true');
  trail.style.cssText='position:fixed;pointer-events:none;z-index:2147483601;top:6vh;left:5vw;width:72px;height:3px;border-radius:100%;background:linear-gradient(90deg,transparent,var(--kob-voice-primary,#81d8d0),white)';
  document.body.append(trail);
  const animation = trail.animate([{transform:'rotate(38deg)',opacity:0},{opacity:1,offset:.15},{transform:'translate(78vw,55vh) rotate(38deg)',opacity:0}],650);
  animation.onfinish = animation.oncancel = () => trail.remove();
};
