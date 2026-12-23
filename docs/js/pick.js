// This week's track. To change it, put the new song here: the id is the last part of its Spotify link.
const PICK = { id: '15H4AkVcMFNG5CFTjxwIB2', title: 'Feel The Power', artist: 'IDEMI' };

(() => {
  const link = 'https://open.spotify.com/track/' + PICK.id, bars = Array.from(document.querySelectorAll('[data-pick]'));
  let api = null, players = [];
  // The pizza, the notes and the DJ follow the music.
  const beat = (bar, on) => {
    const stage = bar.closest('section');
    if (stage.classList.contains('playing') === on) return;
    stage.classList.toggle('playing', on);
    window.lateLunchPlaying = on;
    stage.querySelectorAll('.spin').forEach((e) => e.getAnimations().forEach((a) => a.updatePlaybackRate(on ? 2.4 : 1)));
  };
  // Spotify's own player only loads when someone gets close to the DJ.
  const load = () => api || (api = new Promise((ok) => {
    window.onSpotifyIframeApiReady = ok;
    const s = document.createElement('script'); s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.async = true; document.body.append(s);
  }));
  const seat = (bar) => load().then((spotify) => {
    const slot = document.createElement('div'); bar.querySelector('.pick-slot').append(slot);
    spotify.createController(slot, { uri: 'spotify:track:' + PICK.id, width: '100%', height: 80 }, (player) => {
      players.push(player);
      player.addListener('ready', () => bar.classList.add('ready'));
      player.addListener('playback_update', (e) => beat(bar, !e.data.isPaused && !e.data.isBuffering));
    });
  });
  const near = new IntersectionObserver((seen) => seen.forEach((s) => { if (s.isIntersecting) { near.unobserve(s.target); seat(s.target); } }), { rootMargin: '900px 0px' });
  bars.forEach((bar) => {
    const a = bar.querySelector('a'); a.href = link;
    a.querySelector('b').textContent = PICK.title; a.querySelector('i').textContent = PICK.artist;
    near.observe(bar);
  });
  // Turning a tablet swaps the phone and desktop pages, so the hidden one goes quiet.
  window.matchMedia('(min-width: 821px)').addEventListener('change', () => { players.forEach((p) => p.pause()); bars.forEach((b) => beat(b, false)); });
})();
