(() => {
  const config = window.ZOMBIEMOD_CONFIG || { servers: [] };
  const cards = [...document.querySelectorAll('.server-card')];
  const toast = document.querySelector('.toast');
  let toastTimer;

  const year = document.querySelector('#year');
  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // Показываем предупреждение один раз и сохраняем подтверждение в браузере.
  const disclaimer = document.querySelector('#disclaimer');
  const acceptDisclaimer = document.querySelector('#disclaimer-accept');
  const disclaimerKey = 'zombiemod-disclaimer-accepted-v1';

  if (disclaimer) {
    try {
      if (localStorage.getItem(disclaimerKey) === 'yes') {
        disclaimer.hidden = true;
      } else {
        disclaimer.hidden = false;
        document.body.classList.add('modal-open');
      }

      acceptDisclaimer?.addEventListener('click', () => {
        localStorage.setItem(disclaimerKey, 'yes');
        disclaimer.hidden = true;
        document.body.classList.remove('modal-open');
      });
    } catch {
      // Если localStorage недоступен, кнопка всё равно должна закрыть окно.
      disclaimer.hidden = false;
      document.body.classList.add('modal-open');

      acceptDisclaimer?.addEventListener('click', () => {
        disclaimer.hidden = true;
        document.body.classList.remove('modal-open');
      });
    }
  }

  function notify(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  async function copyAddress(address) {
    if (!address || address.startsWith('ВПИШИ')) {
      notify('Сначала укажи IP в файле config.js');
      return;
    }

    try {
      await navigator.clipboard.writeText(address);
      notify('IP скопирован!');
    } catch {
      const field = document.createElement('textarea');
      field.value = address;
      document.body.appendChild(field);
      field.select();
      document.execCommand('copy');
      field.remove();
      notify('IP скопирован!');
    }
  }

  cards.forEach((card, index) => {
    const server = config.servers[index] || {};
    const address = server.address || 'IP НЕ НАСТРОЕН';

    const title = card.querySelector('h3');
    const description = card.querySelector('.server-desc');
    const addressElement = card.querySelector('.server-address');
    const copyButton = card.querySelector('.copy-btn');
    const joinButton = card.querySelector('.join-btn');

    if (title) title.textContent = server.name || `СЕРВЕР ${index + 1}`;
    if (description) description.textContent = server.description || '';
    if (addressElement) addressElement.textContent = address;

    copyButton?.addEventListener('click', () => copyAddress(address));
    joinButton?.addEventListener('click', () => copyAddress(address));

    const status = card.querySelector('.status');
    const count = card.querySelector('.online-count');
    const bar = card.querySelector('.online-bar i');

    if (!address || address.startsWith('ВПИШИ')) {
      if (status) status.innerHTML = '<i></i> НАСТРОЙ IP';
      if (count) count.textContent = '— / —';
      return;
    }

    fetch(`https://api.mcsrvstat.us/3/${encodeURIComponent(address)}`)
      .then(response => response.json())
      .then(data => {
        if (data.online) {
          if (status) {
            status.classList.add('online');
            status.innerHTML = '<i></i> ОНЛАЙН';
          }

          const players = data.players || {};
          if (count) {
            count.textContent = `${players.online ?? 0} / ${players.max ?? '—'}`;
          }

          const percent = players.max
            ? Math.min(100, players.online / players.max * 100)
            : 0;

          if (bar) bar.style.width = `${percent}%`;
        } else {
          if (status) {
            status.classList.add('offline');
            status.innerHTML = '<i></i> ОФЛАЙН';
          }
          if (count) count.textContent = '0 / —';
        }
      })
      .catch(() => {
        if (status) status.innerHTML = '<i></i> НЕТ ДАННЫХ';
        if (count) count.textContent = '— / —';
      });
  });

  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }
})();