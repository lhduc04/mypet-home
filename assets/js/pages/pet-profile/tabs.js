/* The five tabs of the pet profile and when their panels draw. Each tab's file registers its paint function with
   definePanel(id, paint). */
import { $$, $ } from '../../core/layout.js';

// Tabs (arrow keys, Home, End)
const tabs = $$('#pet-tabs [role="tab"]');
export function selectTab(tab, focus = true) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    $('#' + t.getAttribute('aria-controls')).hidden = !on;
  });
  const open = tab.getAttribute('aria-controls');
  if (stalePanels.has(open)) refreshPanels(open);   // drawn only now that it shows
  if (focus) tab.focus();
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (e) => {
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1 + tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    selectTab(tabs[to % tabs.length]);
  });
});

// Panels draw when they show. refreshPanels(ids) draws the open one now and marks hidden ones stale;
// selectTab draws a stale panel as it opens. A pet switch marks every panel; a save marks the panels it touched.
// With a server this is also when a tab's data would load (today only the Chi phí tab loads its own: the summary).
const PANELS = {};
export const definePanel = (id, paint) => { PANELS[id] = paint; };
const stalePanels = new Set();
export function refreshPanels(...ids) {
  ids.forEach((id) => {
    if ($('#' + id).hidden) { stalePanels.add(id); return; }
    stalePanels.delete(id);
    PANELS[id]();
  });
}
export const refreshAllPanels = () => refreshPanels(...Object.keys(PANELS));
