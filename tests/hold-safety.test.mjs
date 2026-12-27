import {describe,it,expect,vi,afterEach} from 'vitest';
import {protectHold} from '../public/games/_controls/hold-safety.mjs';
afterEach(()=>vi.unstubAllGlobals());
describe('scoped held control safety',()=>{
 function setup(){
  const win=new EventTarget(),doc=new EventTarget(),surface=new EventTarget(),unrelated=new EventTarget(),cancel=vi.fn(),release=vi.fn();
  doc.hidden=false;vi.stubGlobal('window',win);vi.stubGlobal('document',doc);protectHold(surface,cancel,release);
  return {win,doc,surface,unrelated,cancel,release};
 }
 it('blocks text selection, drag and context menu only on play inputs',()=>{
  const {surface,unrelated,cancel}=setup();
  for(const name of ['selectstart','dragstart','contextmenu']){
   const a=new Event(name,{cancelable:true}),b=new Event(name,{cancelable:true});
   surface.dispatchEvent(a);unrelated.dispatchEvent(b);
   expect(a.defaultPrevented).toBe(true);expect(b.defaultPrevented).toBe(false);
  }
  expect(cancel).toHaveBeenCalledTimes(1);
 });
 it('passes matching pointer IDs at global release and cancellation',()=>{
  const {win,release,cancel}=setup();
  for(const type of ['pointerup','pointercancel']){
   const e=Object.assign(new Event(type),{pointerId:42});win.dispatchEvent(e);
   expect(release).toHaveBeenLastCalledWith(e);
  }
  expect(cancel).not.toHaveBeenCalled();
 });
 it('clears held input when the OS cancels touch, loses focus or hides the page',()=>{
  const {win,doc,surface,cancel}=setup();
  surface.dispatchEvent(new Event('touchcancel'));win.dispatchEvent(new Event('blur'));win.dispatchEvent(new Event('pagehide'));
  expect(cancel).toHaveBeenCalledTimes(3);
  doc.dispatchEvent(new Event('visibilitychange'));expect(cancel).toHaveBeenCalledTimes(3);
  doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));expect(cancel).toHaveBeenCalledTimes(4);
 });
});
