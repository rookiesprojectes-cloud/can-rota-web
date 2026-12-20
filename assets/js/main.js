(function () {
  var root = document.documentElement;
  var btns = document.querySelectorAll('.lang button');
  var titles = { es: "C’an Rota · The House y Guesthouse · El Majahual, El Salvador", en: "C’an Rota · The House & Guesthouse · El Majahual, El Salvador" };
  function setLang(lang) {
    var en = lang === 'en';
    root.lang = en ? 'en' : 'es';
    root.classList.toggle('lang-en', en);
    document.title = titles[en ? 'en' : 'es'];
    btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === (en ? 'en' : 'es'))); });
    document.querySelectorAll('img[data-alt-en]').forEach(function (img) {
      if (!img.dataset.altEs) img.dataset.altEs = img.getAttribute('alt') || '';
      img.setAttribute('alt', en ? img.dataset.altEn : img.dataset.altEs);
    });
    try { localStorage.setItem('cr-lang', en ? 'en' : 'es'); } catch (e) {}
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { setLang(b.dataset.lang); }); });
  setLang(root.classList.contains('lang-en') ? 'en' : 'es');
  var fab = document.querySelector('.fab'), hero = document.querySelector('.hero');
  if (fab && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { fab.classList.toggle('show', !es[0].isIntersecting); }, { rootMargin: '-40% 0px 0px 0px' }).observe(hero);
  } else if (fab) { fab.classList.add('show'); }
})();
