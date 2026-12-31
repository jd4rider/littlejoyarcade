import {describe,it,expect} from 'vitest';
import {GAMES} from '../public/games/_favorite-word-kit/content.mjs';
import {sceneKinds,sceneMarkup} from '../public/games/_favorite-word-kit/scenes.mjs';

describe('Favorite word storybook scenes',()=>{
 it('gives every original word mechanic its own distinct illustration',()=>{
  expect(new Set(sceneKinds)).toEqual(new Set(GAMES.map(g=>g.kind)));
  const scenes=sceneKinds.map(sceneMarkup);
  expect(new Set(scenes).size).toBe(20);
  for(const markup of scenes){
   expect(markup).toMatch(/^<svg /);expect(markup).toContain('aria-hidden="true"');
   expect(markup).toContain('focusable="false"');expect(markup).toMatch(/<path|<rect|<circle/);
   expect(markup).not.toMatch(/<script|<image|<foreignObject|\bon\w+=|\bhref=/i);
  }
 });
 it('river words and lagoon feature physical sailboats and ripples in the scene',()=>{
  for(const k of ['rhyme','insert']){const markup=sceneMarkup(k);expect(markup).toContain('class="floating-boat"');expect(markup).toContain('class="river-ripples"')}
  expect(sceneMarkup('ladder')).toContain('class="river-ripples"');
 });
 it('keeps the other visual stories mechanically distinct',()=>{
  expect(sceneMarkup('compound')).toContain('class="firefly"');
  expect(sceneMarkup('vowels')).toContain('class="lantern-glow"');
  expect(sceneMarkup('hex')).toContain('class="hover-bug"');
  expect(sceneMarkup('wheel').length).toBeGreaterThan(5000);
 });
});
