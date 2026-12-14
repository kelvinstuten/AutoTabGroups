import { COLORS, getGroups, matches, toDomain } from './rules.js';

const $ = (selector, root = document) => root.querySelector(selector);
let count = 0;

function colorSwatch(color, selected, name) {
  const input = Object.assign(document.createElement('input'), {
    type: 'radio', name, value: color, checked: color === selected, title: color,
  });
  input.setAttribute('aria-label', color);
  return input;
}

function addGroup({ name = '', color = 'blue', domains = [] } = {}) {
  const el = $('#group').content.firstElementChild.cloneNode(true);
  el.dataset.color = color;
  $('.name', el).value = name;
  const radioName = `color-${count++}`;
  $('.colors', el).append(...COLORS.map((c) => colorSwatch(c, color, radioName)));
  $('.colors', el).onchange = (e) => (el.dataset.color = e.target.value);
  $('.domains', el).value = domains.join('\n');
  $('.remove', el).onclick = () => {
    el.remove();
    checkOverlaps();
  };
  $('#groups').append(el);
  return el;
}

const cards = () => [...document.querySelectorAll('#groups > fieldset')];

// One per line, but commas, semicolons and spaces work too. Duplicates are dropped.
const readDomains = (el) =>
  [...new Set($('.domains', el).value.split(/[\s,;]+/).map(toDomain).filter(Boolean))];

function readGroups() {
  return cards()
    .map((el) => ({ name: $('.name', el).value.trim(), color: el.dataset.color, domains: readDomains(el) }))
    .filter((g) => g.name);
}

// The top group wins, so warn about domains that a group higher up already catches.
function checkOverlaps() {
  const above = [];
  for (const el of cards()) {
    const name = $('.name', el).value.trim();
    const domains = readDomains(el);
    const caught = domains.flatMap((d) => {
      const winner = above.find((g) => g.domains.some((a) => matches(d, a)));
      return winner ? [`${d} (in ${winner.name})`] : [];
    });
    $('.warning', el).textContent = caught.length
      ? `Already caught by a group higher up, so not used here: ${caught.join(', ')}`
      : '';
    if (name) above.push({ name, domains });
  }
}

function showStatus(text) {
  $('#status').textContent = text;
  setTimeout(() => ($('#status').textContent = ''), 2500);
}

$('#add').onclick = () => $('.name', addGroup()).focus();
$('#save').onclick = async () => {
  try {
    const groups = readGroups();
    await chrome.storage.sync.set({ groups });
    $('#groups').replaceChildren(); // redraw so the domains show as cleaned up, one per line
    groups.forEach(addGroup);
    checkOverlaps();
    showStatus('Saved ✓');
  } catch (err) {
    showStatus(`Save failed: ${err.message}`);
  }
};

$('#groups').oninput = checkOverlaps;
(await getGroups()).forEach(addGroup);
checkOverlaps();
