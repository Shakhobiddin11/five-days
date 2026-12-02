import { afterEach, describe, expect, it } from 'vitest';
import {
  DOM_CHECKS,
  checkAccessibleName,
  checkAltText,
  checkContrast,
  checkOverflow,
  checkTapTarget,
} from '../checks';
import { byId, mount, setRect, setScroll } from './fixtures';

afterEach(() => {
  document.body.innerHTML = '';
});

const ids = (violations: { element: Element }[]) =>
  violations.map((v) => v.element.id || v.element.tagName.toLowerCase());

describe('DOM_CHECKS', () => {
  it('exposes exactly the five DOM-measured checks', () => {
    expect(Object.keys(DOM_CHECKS).sort()).toEqual([
      'accessibleName',
      'altText',
      'contrast',
      'overflow',
      'tapTarget',
    ]);
  });

  it('returns no violations for an empty root', () => {
    const root = mount('');
    setRect(root, { width: 375, height: 800 });
    for (const check of Object.values(DOM_CHECKS))
      expect(check(root)).toEqual([]);
  });
});

describe('overflow', () => {
  function phone(html: string) {
    const root = mount(html);
    setRect(root, { width: 375, height: 800 });
    return root;
  }

  it('reports the element that causes overflow, not descendants it stretches', () => {
    const root = phone(`
      <section id="section" data-source="feature:core">
        <div id="banner" data-source="defect:core"><span id="inner">wide</span></div>
      </section>
      <p id="fine">ok</p>`);
    setRect(byId(root, 'section'), { width: 375, height: 60 });
    setRect(byId(root, 'banner'), { width: 420, height: 40 });
    setRect(byId(root, 'inner'), { width: 410, height: 20 });
    setRect(byId(root, 'fine'), { width: 375, height: 20 });
    const violations = checkOverflow(root);
    expect(ids(violations)).toEqual(['banner']);
    expect(violations[0]).toMatchObject({
      check: 'overflow',
      source: 'defect:core',
    });
  });

  // Regression (Codex review of PR #3): outermost-only reporting hid an
  // independently defective descendant inside an overflowing container.
  // Geometry mirrors the PR #2 preview at 375 px with the mobile layer off.
  function mobileOffDocument(coreStripWidth: number) {
    const root = phone(`
      <div id="document" data-source="layer:mobile" style="padding-right: 20px">
        <header id="header" data-source="feature:core">
          <div id="strip" data-source="defect:core"><span id="brand">brand</span></div>
          <div id="toggles"><button id="toggle">Тема</button></div>
        </header>
        <p id="lead">text</p>
      </div>`);
    setRect(byId(root, 'document'), { width: 540, height: 600 });
    setRect(byId(root, 'header'), { left: 20, width: 500, height: 100 });
    setRect(byId(root, 'strip'), {
      left: 20,
      width: coreStripWidth,
      height: 44,
    });
    setRect(byId(root, 'brand'), { left: 20, width: 80, height: 20 });
    setRect(byId(root, 'toggles'), { left: 20, width: 500, height: 44 });
    setRect(byId(root, 'toggle'), { left: 20, width: 60, height: 44 });
    setRect(byId(root, 'lead'), { left: 20, width: 500, height: 40 });
    return root;
  }

  it('measures a defect that overflows its own parent inside an overflowing container', () => {
    const violations = checkOverflow(mobileOffDocument(600));
    expect(violations.map((v) => [v.element.id, v.source])).toEqual([
      ['document', 'layer:mobile'],
      ['strip', 'defect:core'],
    ]);
  });

  it('does not credit a defect that only fits inside the overflowing container', () => {
    // A 420 px strip inside the 500 px content box is not measurable on its own.
    // It must not be reported (nothing is inferred from predictions).
    const violations = checkOverflow(mobileOffDocument(420));
    expect(violations.map((v) => v.source)).toEqual(['layer:mobile']);
  });

  it('reports a sibling stretched past its parent (contract: do not stretch siblings)', () => {
    const root = phone(`
      <header id="masthead" data-source="feature:core">
        <div id="strip" data-source="defect:core">brand</div>
        <div id="toggles">toggles</div>
      </header>`);
    setRect(byId(root, 'masthead'), { width: 343, height: 100 });
    setRect(byId(root, 'strip'), { width: 420, height: 44 });
    setRect(byId(root, 'toggles'), { width: 420, height: 44 });
    expect(checkOverflow(root).map((v) => v.source)).toEqual([
      'defect:core',
      'feature:core',
    ]);
  });

  it('measures against the nearest block box, skipping inline wrappers', () => {
    const root = phone(`
      <div id="block"><span id="inline"><b id="wide" style="display: inline-block">x</b></span></div>`);
    setRect(byId(root, 'block'), { width: 375, height: 40 });
    setRect(byId(root, 'inline'), { width: 0, height: 0 });
    setRect(byId(root, 'wide'), { width: 420, height: 20 });
    expect(ids(checkOverflow(root))).toEqual(['wide']);
  });

  it('allows a 1 px tolerance', () => {
    const root = phone('<div id="edge"></div>');
    setRect(byId(root, 'edge'), { width: 376, height: 10 });
    expect(checkOverflow(root)).toEqual([]);
  });

  it('ignores content clipped by an inner overflow container', () => {
    const root = phone(
      '<div id="scroller" style="overflow-x: auto"><div id="track"></div></div>',
    );
    setRect(byId(root, 'scroller'), { width: 375, height: 100 });
    setRect(byId(root, 'track'), { width: 900, height: 100 });
    expect(checkOverflow(root)).toEqual([]);
  });

  it('ignores unrendered (0×0) elements', () => {
    const root = phone('<div id="gone"></div>');
    setRect(byId(root, 'gone'), { left: 500, width: 0, height: 0 });
    expect(checkOverflow(root)).toEqual([]);
  });

  it('falls back to the root when it scrolls horizontally', () => {
    const root = phone('<p>text</p>');
    setScroll(root, { scrollWidth: 400, clientWidth: 375 });
    expect(ids(checkOverflow(root))).toEqual(['div']);
  });
});

describe('contrast', () => {
  it('fails #777 on white for normal text (4.48:1) and passes #767676', () => {
    const root = mount(`
      <div style="background-color: #ffffff">
        <p id="low" style="color: #777777">low</p>
        <p id="ok" style="color: #767676">ok</p>
      </div>`);
    expect(ids(checkContrast(root))).toEqual(['low']);
  });

  it('uses 3:1 for large text (≥ 24 px, or ≥ 18.66 px bold)', () => {
    const root = mount(`
      <div style="background-color: #ffffff">
        <h2 id="large" style="color: #8a8a8a; font-size: 24px">large</h2>
        <p id="bold" style="color: #8a8a8a; font-size: 19px; font-weight: 700">bold</p>
        <p id="small" style="color: #8a8a8a; font-size: 19px">small</p>
      </div>`);
    expect(ids(checkContrast(root))).toEqual(['small']);
  });

  it('walks ancestors to the first opaque background', () => {
    const root = mount(`
      <div style="background-color: #141414">
        <div style="background-color: transparent">
          <span id="dark" style="color: #4a4943">ink-2 on ink</span>
        </div>
      </div>`);
    expect(ids(checkContrast(root))).toEqual(['dark']);
  });

  it('composites semi-transparent backgrounds', () => {
    // rgba(0,0,0,0.5) over white ≈ #808080; white text on it ≈ 3.95:1 → fails.
    const root = mount(`
      <div style="background-color: #ffffff">
        <div style="background-color: rgba(0, 0, 0, 0.5)">
          <span id="t" style="color: #ffffff">text</span>
        </div>
      </div>`);
    expect(ids(checkContrast(root))).toEqual(['t']);
  });

  it('skips text over background images (not measurable)', () => {
    const root = mount(`
      <div style="background-image: url(x.png)">
        <span style="color: #eeeeee">photo caption</span>
      </div>`);
    expect(checkContrast(root)).toEqual([]);
  });

  it('only checks elements with their own text, and skips hidden ones', () => {
    const root = mount(`
      <div style="background-color: #ffffff; color: #eeeeee">
        <span style="color: #000000">dark</span>
        <p id="hidden" style="color: #eeeeee; display: none">hidden</p>
        <p style="color: #eeeeee; visibility: hidden">invisible</p>
      </div>`);
    expect(checkContrast(root)).toEqual([]);
  });

  it('reports the closest data-source', () => {
    const root = mount(`
      <section data-source="defect:workflow" style="background-color: #f3f0e8">
        <p style="color: #b8b3a6">light</p>
      </section>`);
    expect(checkContrast(root)[0]?.source).toBe('defect:workflow');
  });
});

describe('tapTarget', () => {
  it('reports interactive elements below 24×24 px', () => {
    const root = mount(`
      <button id="tiny">x</button>
      <a id="ok" href="#">link</a>
      <div id="role" role="button">r</div>
      <input id="field" />
      <input id="secret" type="hidden" />
      <span id="plain">not interactive</span>`);
    setRect(byId(root, 'tiny'), { width: 18, height: 18 });
    setRect(byId(root, 'ok'), { width: 24, height: 24 });
    setRect(byId(root, 'role'), { width: 40, height: 20 });
    setRect(byId(root, 'field'), { width: 200, height: 44 });
    setRect(byId(root, 'plain'), { width: 5, height: 5 });
    expect(ids(checkTapTarget(root))).toEqual(['tiny', 'role']);
  });

  it('skips unrendered elements', () => {
    const root = mount('<button id="gone">x</button>');
    setRect(byId(root, 'gone'), { width: 0, height: 0 });
    expect(checkTapTarget(root)).toEqual([]);
  });
});

describe('altText', () => {
  it('reports img without alt; allows empty alt', () => {
    const root = mount(`
      <img id="missing" src="a.png" />
      <img id="decorative" src="b.png" alt="" />
      <img id="described" src="c.png" alt="Логотип Vite" />`);
    expect(ids(checkAltText(root))).toEqual(['missing']);
  });

  it('checks the root itself when it is an image', () => {
    const image = document.createElement('img');
    document.body.append(image);
    expect(checkAltText(image)).toHaveLength(1);
  });
});

describe('accessibleName', () => {
  it('reports controls without any name source', () => {
    const root = mount(`
      <span id="label">Поделиться</span>
      <button id="icon"><svg aria-hidden="true"></svg></button>
      <button id="aria-hidden-text"><span aria-hidden="true">×</span></button>
      <a id="empty-link" href="#"></a>
      <div id="role-empty" role="button"></div>
      <button id="text">Дальше</button>
      <button id="labelled" aria-label="Закрыть"></button>
      <button id="by" aria-labelledby="label"></button>
      <button id="by-missing" aria-labelledby="nope"></button>
      <button id="titled" title="Меню"></button>
      <a id="img-link" href="#"><img src="x.png" alt="GitHub" /></a>
      <button id="whitespace" aria-label="   "> </button>`);
    expect(ids(checkAccessibleName(root))).toEqual([
      'icon',
      'aria-hidden-text',
      'empty-link',
      'role-empty',
      'by-missing',
      'whitespace',
    ]);
  });

  it('skips controls hidden inside the root but not a hidden root', () => {
    const root = mount(`
      <div aria-hidden="true"><button id="hidden-in"></button></div>
      <button id="visible"></button>`);
    root.setAttribute('aria-hidden', 'true'); // measurement instances are aria-hidden
    expect(ids(checkAccessibleName(root))).toEqual(['visible']);
  });
});

// Regressions (Codex review of PR #3): hidden content must neither supply an
// accessible name nor produce visual findings.
describe('hidden content', () => {
  it('does not take an accessible name from hidden descendant text', () => {
    const root = mount(`
      <button id="none"><span style="display: none">Open</span></button>
      <button id="invisible"><span style="visibility: hidden">Open</span></button>
      <button id="attr"><span hidden>Open</span></button>
      <button id="nested"><span style="display: none"><b>Open</b></span></button>
      <button id="transparent"><span style="opacity: 0">Open</span></button>
      <button id="revealed"><span style="visibility: hidden"><b style="visibility: visible">Open</b></span></button>`);
    expect(ids(checkAccessibleName(root))).toEqual([
      'none',
      'invisible',
      'attr',
      'nested',
    ]);
  });

  it('accepts a hidden node referenced directly by aria-labelledby (accname)', () => {
    const root = mount(`
      <span id="label" hidden>Open comparison</span>
      <button id="named" aria-labelledby="label"></button>`);
    expect(checkAccessibleName(root)).toEqual([]);
  });

  it('skips unnamed controls that are not rendered', () => {
    const root = mount(`
      <button id="gone" style="display: none"></button>
      <div style="display: none"><button id="inside"></button></div>
      <button id="invisible" style="visibility: hidden"></button>
      <button id="shown"></button>`);
    expect(ids(checkAccessibleName(root))).toEqual(['shown']);
  });

  it('skips low-contrast text that is not painted', () => {
    const root = mount(`
      <div style="background-color: #ffffff">
        <div style="display: none"><p id="undisplayed" style="color: #999999">x</p></div>
        <div hidden><p id="hiddenAttr" style="color: #999999">x</p></div>
        <p id="invisible" style="color: #999999; visibility: hidden">x</p>
        <div style="visibility: hidden"><p id="inherited" style="color: #999999">x</p></div>
        <div style="opacity: 0"><p id="transparent" style="color: #999999">x</p></div>
        <div style="visibility: hidden"><p id="revealed" style="color: #999999; visibility: visible">x</p></div>
        <p id="visible" style="color: #999999">x</p>
      </div>`);
    expect(ids(checkContrast(root))).toEqual(['revealed', 'visible']);
  });

  it('skips small tap targets that are not painted', () => {
    const root = mount(`
      <div style="display: none"><button id="undisplayed">x</button></div>
      <button id="invisible" style="visibility: hidden">x</button>
      <div style="visibility: hidden"><a id="inherited" href="#">x</a></div>
      <button id="transparent" style="opacity: 0">x</button>
      <button id="visible">x</button>`);
    for (const id of [
      'undisplayed',
      'invisible',
      'inherited',
      'transparent',
      'visible',
    ])
      setRect(byId(root, id), { width: 18, height: 18 });
    // A transparent control still receives taps, so it stays a finding.
    expect(ids(checkTapTarget(root))).toEqual(['transparent', 'visible']);
  });
});
