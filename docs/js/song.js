// The song of the week. To change it, put the new one here: the id is the last part of its Spotify link.
const SONG = { id: '15H4AkVcMFNG5CFTjxwIB2', title: 'Feel The Power', artist: 'IDEMI' };

(() => {
  let api = null; const decks = [];
  // Spotify's own player only loads when someone gets close to the DJ.
  const spotify = () => api || (api = new Promise((ok) => {
    window.onSpotifyIframeApiReady = ok;
    const s = document.createElement('script'); s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.async = true; document.body.append(s);
  }));
  document.querySelectorAll('[data-tune]').forEach((tune) => {
    const stage = tune.closest('section'), button = stage.querySelector('[data-play]'), tray = tune.querySelector('[data-tray]'), box = tray.querySelector('.songbox'), line = tune.querySelector('[data-line]');
    const name = SONG.title + ' by ' + SONG.artist, say = (x) => tune.querySelectorAll('.say').forEach((e) => { e.textContent = x; }), small = tune.querySelector('.say').textContent;
    let player = null, on = false, started = false, wanted = false, wait = 0;
    tune.querySelectorAll('[data-song-title]').forEach((e) => { e.textContent = SONG.title; }); tune.querySelectorAll('[data-song-artist]').forEach((e) => { e.textContent = SONG.artist; });
    tray.querySelector('a').href = 'https://open.spotify.com/track/' + SONG.id;
    // The bar, the pizza, the notes and the DJ follow the music.
    const show = (v) => {
      if (v) { clearTimeout(wait); started = true; say(small); }
      if (v === on) return;
      on = v; stage.classList.toggle('tune-on', on); window.lateLunchLoud = on;
      button.setAttribute('aria-pressed', String(on)); button.setAttribute('aria-label', (on ? 'Pause ' : 'Play ') + name);
      stage.querySelectorAll('.spin').forEach((e) => e.getAnimations().forEach((a) => a.updatePlaybackRate(on ? 2.4 : 1)));
    };
    const play = () => {
      if (started) player.resume(); else player.play();
      // Some phones only let the player start itself, so point at it.
      clearTimeout(wait); wait = setTimeout(() => { if (!on) say('Now press play on the player'); }, 2500);
    };
    button.setAttribute('aria-label', 'Play ' + name);
    button.addEventListener('click', () => {
      stage.classList.add('tune-open'); if (window.innerWidth < 821) setTimeout(() => tray.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 460);
      if (!player) { wanted = true; return; }
      if (on) player.pause(); else play();
    });
    const near = new IntersectionObserver((seen) => {
      if (!seen.some((s) => s.isIntersecting)) return;
      near.disconnect();
      spotify().then((S) => {
        const slot = document.createElement('div'); box.append(slot);
        S.createController(slot, { uri: 'spotify:track:' + SONG.id, width: '100%', height: 80 }, (c) => {
          c.addListener('ready', () => { if (player) return; player = c; tray.querySelector('a').hidden = true; if (wanted) play(); });
          c.addListener('playback_update', (e) => { const d = e.data; if (d.duration) line.style.transform = 'scaleX(' + Math.min(1, d.position / d.duration).toFixed(4) + ')'; if (!d.isBuffering) show(!d.isPaused); });
        });
      });
    }, { rootMargin: '900px 0px' });
    near.observe(tune);
    decks.push(() => { if (player) player.pause(); show(false); });
  });
  // Turning a tablet swaps the phone and desktop pages, so the hidden one goes quiet.
  window.matchMedia('(min-width: 821px)').addEventListener('change', () => decks.forEach((f) => f()));
})();
