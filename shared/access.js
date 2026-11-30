(() => {
  const script = document.currentScript;
  const root = new URL('../', script.src);
  const key = 'fun-x:admission:v1';
  const declared = () => {
    try { return sessionStorage.getItem(key) === 'yes'; }
    catch { return false; }
  };
  const exit = () => {
    try { sessionStorage.removeItem(key); } catch {}
    location.replace(root);
  };
  window.funAdmission = {
    enter() {
      try { sessionStorage.setItem(key, 'yes'); } catch { return false; }
      const destination = new URL(location.href).searchParams.get('next');
      location.replace(new URL(['hub/', 'advent/', 'original/'].includes(destination) ? destination : 'hub/', root));
      return true;
    },
    exit
  };
  if (!script.hasAttribute('data-gate')) return;
  const check = () => {
    if (declared()) return true;
    if (document.body) document.body.hidden = true;
    const entrance = new URL(root);
    const page = location.pathname.slice(root.pathname.length).split('/')[0];
    entrance.searchParams.set('next', page + '/');
    location.replace(entrance);
    return false;
  };
  check();
  document.addEventListener('DOMContentLoaded', () => {
    if (!check()) return;
    document.body.hidden = false;
    document.querySelectorAll('[data-exit]').forEach(button => button.addEventListener('click', exit));
  });
  window.addEventListener('pagehide', () => { document.body.hidden = true; });
  window.addEventListener('pageshow', () => { if (check()) document.body.hidden = false; });
})();
