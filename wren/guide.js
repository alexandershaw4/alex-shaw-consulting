// A single hypothetical binary observation. Each change starts from equal priors.
// No calls to the live system and no stored visitor choices.
(() => {
  'use strict';
  const panel = document.querySelector('.exercise');
  const text = (id, value) => { document.getElementById(id).textContent = value; };
  function update() {
    const high = panel.querySelector('input[name=tide]:checked').value === 'high';
    const cloudy = panel.querySelector('input[name=water]:checked').value === 'cloudy';
    const rainForecast = 0.8;
    const tideForecast = high ? 0.8 : 0.2;
    const likelihood = p => cloudy ? p : 1 - p;
    const a = likelihood(rainForecast);
    const b = likelihood(tideForecast);
    const rain = Math.round(100 * a / (a + b));
    const forecast = high
      ? 'Both explanations give an 80% chance of cloudy water at high tide after rain.'
      : 'At low tide after rain, the rain explanation gives an 80% chance of cloudy water. The tide explanation gives it just 20%.';
    const explanation = high
      ? (cloudy ? 'Both expected cloudy water. Seeing it gives neither an advantage. Try low tide.' : 'Clear water surprised both models equally. It gives no reason to favour one over the other. Try low tide.')
      : cloudy
        ? 'Cloudy water was four times as likely under the rain explanation. That shifts the odds to four to one in its favour.'
        : 'Clear water was four times as likely under the tide explanation. That shifts the odds to four to one in its favour.';
    text('forecast', forecast);
    text('rain-result', 'Rain ' + rain + '%');
    text('tide-result', 'Tide ' + (100 - rain) + '%');
    document.getElementById('rain-share').style.width = rain + '%';
    text('explanation', explanation);
    text('spoken', forecast + ' Confidence after this reading. Rain ' + rain + '%, tide ' + (100 - rain) + '%. ' + explanation);
  }
  panel.addEventListener('change',update);
  update();
  panel.querySelector('.controls').hidden = false;
  panel.querySelector('.demo-output').hidden = false;

  // Keep the contents list useful while reading or following a section link.
  const links = Array.from(document.querySelectorAll('.contents a'));
  const sections = links.map(a => document.querySelector(a.hash));
  let current = -1;
  const mark = () => {
    let index = sections.findLastIndex(s => s.getBoundingClientRect().top <= window.innerHeight * 0.32);
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8) index = links.length - 1;
    if (current === index) return;
    links.forEach((a, i) => {
      if (i === index) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
    current = index;
  };
  if (typeof sections.findLastIndex === 'function') {
    mark();
    window.addEventListener('scroll',mark,{passive:true});
    window.addEventListener('resize',mark);
    document.querySelectorAll('details').forEach(item => item.addEventListener('toggle',mark));
  }
})();
