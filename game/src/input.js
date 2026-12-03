// Wordclimb's controls, gathered in one place: a letter pressed on the real keyboard tries to
// change the lit tile to that letter, the arrow keys (or Tab) move the lit tile along the word,
// and Backspace takes back the last step. The on-screen keyboard and the tiles themselves are
// buttons, so the mouse alone can play the whole game; this module only listens for keys.

/**
 * Listen for keys while a climb is on screen. `handlers` is { onLetter, onMove, onUndo }.
 * Returns the detach function for when the climb screen closes.
 */
export function attachInput(handlers) {
  function onKeyDown(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (/^[a-zA-Z]$/.test(event.key)) {
      handlers.onLetter(event.key.toLowerCase());
      event.preventDefault();
    } else if (event.key === 'ArrowLeft') {
      handlers.onMove(-1);
      event.preventDefault();
    } else if (event.key === 'ArrowRight' || event.key === 'Tab') {
      handlers.onMove(1);
      event.preventDefault();
    } else if (event.key === 'Backspace') {
      handlers.onUndo();
      event.preventDefault();
    }
  }
  window.addEventListener('keydown', onKeyDown);
  return () => window.removeEventListener('keydown', onKeyDown);
}
