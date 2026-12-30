// The html`` tag (assets/js/core/util.js): every value is escaped unless it is markup html`` built.
import { test, expect } from '@playwright/test';
import { fresh } from './helpers.mjs';

test('html`` escapes values, keeps nested markup, prints lists and skips empty values', async ({ page }) => {
  await fresh(page);
  await page.goto('login.html');   // an auth page: util.js without layout.js
  const out = await page.evaluate(async () => {
    const { html } = await import('/assets/js/core/util.js');
    const name = '<img src=x onerror=alert(1)> & "Bé" \'Mực\'';
    const s = (v) => String(v);
    return {
      text: s(html`<b>${name}</b>`),
      attr: s(html`<a title="${name}">x</a>`),
      nested: s(html`<p>${html`<i>${'<u>'}</i>`}</p>`),
      list: s(html`<ul>${['a<', 'b'].map((x) => html`<li>${x}</li>`)}</ul>`),
      empty: s(html`[${null}${undefined}${false}${0}${''}]`),
      raw: s(html`${html.raw('<hr>')}`),
      join: s(html.join(['a&', html`<b>b</b>`], html`<br>`)) + s(html.join(['x', 'y'], ' < ')),
      plainStringIsText: s(html`${'<hr>'}`),
      innerHTML: (() => { const d = document.createElement('div'); d.innerHTML = html`<b>${'x'}</b>`; return d.innerHTML; })(),
      inPlainTemplate: `${html`<b>${'&'}</b>`}`
    };
  });
  expect(out).toEqual({
    text: '<b>&lt;img src=x onerror=alert(1)&gt; &amp; &quot;Bé&quot; &#39;Mực&#39;</b>',
    attr: '<a title="&lt;img src=x onerror=alert(1)&gt; &amp; &quot;Bé&quot; &#39;Mực&#39;">x</a>',
    nested: '<p><i>&lt;u&gt;</i></p>',
    list: '<ul><li>a&lt;</li><li>b</li></ul>',
    empty: '[0]',
    raw: '<hr>',
    join: 'a&amp;<br><b>b</b>x &lt; y',
    plainStringIsText: '&lt;hr&gt;',
    innerHTML: '<b>x</b>',
    inPlainTemplate: '<b>&amp;</b>'
  });
});
