// A held game control must never invoke a browser text-selection/callout menu.
// Keep this local to the actual play inputs, never to game instructions or pages.
export function protectHold(surface, cancel, release) {
 if(!surface)return;
 surface.addEventListener('selectstart',event=>event.preventDefault());
 surface.addEventListener('contextmenu',event=>{event.preventDefault();cancel()});
 surface.addEventListener('dragstart',event=>event.preventDefault());
 // Native cancellation is a final fallback, especially on iOS if the OS
 // interrupts a touch before a matching PointerEvent is delivered.
 surface.addEventListener('touchcancel',()=>cancel(),{passive:true});
 if(release){
  // Pointer capture is preferred, but global terminal events still clear a
  // matching held pointer if capture failed or the release is outside.
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
 }
 window.addEventListener('blur',cancel);
 window.addEventListener('pagehide',cancel);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
}
