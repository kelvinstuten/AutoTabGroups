import { COLORS, getGroups, toDomain } from './rules.js';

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
    checkGroups();
  };
  $('#groups').append(el);
  return el;
}

const cards = () => [...document.querySelectorAll('#groups > fieldset')];

// One per line, but commas, semicolons and spaces work too.
const readEntries = (el) => $('.domains', el).value.split(/[\s,;]+/).filter(Boolean);

// Cards without a name and without domains are left out; duplicate domains are dropped.
const readGroups = () =>
  cards()
    .map((el) => ({
      name: $('.name', el).value.trim(),
      color: el.dataset.color,
      domains: [...new Set(readEntries(el).map(toDomain))],
    }))
    .filter((g) => g.name || g.domains.length);

// Shows what won't work as expected under each group. Returns the first card that can't be saved.
function checkGroups() {
  const above = [];
  let blocked;
  for (const el of cards()) {
    const name = $('.name', el).value.trim();
    const entries = readEntries(el);
    const domains = entries.map(toDomain).filter(Boolean);
    const invalid = entries.filter((e) => !toDomain(e));
    const incomplete = domains.filter((d) => !d.includes('.') && d !== 'localhost');
    const duplicate = domains.flatMap((d) => {
      const winner = above.find((g) => g.domains.includes(d));
      return winner ? [`${d} (in ${winner.name})`] : [];
    });
    $('.warning', el).textContent = [
      !name && entries.length && 'Give this group a name to save it.',
      invalid.length && `Not a valid domain: ${invalid.join(', ')}`,
      incomplete.length && `Is this the full domain, like example.com? ${incomplete.join(', ')}`,
      duplicate.length && `Already in a group higher up, so not used here: ${duplicate.join(', ')}`,
    ].filter(Boolean).join('\n');
    if ((!name && entries.length) || invalid.length) blocked ??= el;
    if (name) above.push({ name, domains });
  }
  return blocked;
}

let statusTimer;
function showStatus(text) {
  $('#status').textContent = text;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => ($('#status').textContent = ''), 4000);
}

// Lets the browser ask before closing the page with unsaved changes.
let saved;
const markSaved = () => (saved = JSON.stringify(readGroups()));
window.onbeforeunload = (e) => {
  if (JSON.stringify(readGroups()) !== saved) e.preventDefault();
};

$('#add').onclick = () => $('.name', addGroup()).focus();
$('#save').onclick = async () => {
  const blocked = checkGroups();
  if (blocked) {
    showStatus('Not saved: see the note in the group');
    $($('.name', blocked).value.trim() ? '.domains' : '.name', blocked).focus();
    return;
  }
  try {
    const groups = readGroups();
    await chrome.storage.sync.set({ groups });
    $('#groups').replaceChildren(); // redraw so the domains show as cleaned up, one per line
    groups.forEach(addGroup);
    checkGroups();
    markSaved();
    showStatus('Saved ✓');
  } catch (err) {
    showStatus(`Save failed: ${err.message}`);
  }
};

// A color picked in the tab bar while this page is open: show it, or Save would undo it.
chrome.storage.sync.onChanged.addListener(({ groups }) => {
  const unchanged = JSON.stringify(readGroups()) === saved;
  for (const { name, color } of groups?.newValue ?? []) {
    const old = groups.oldValue?.find((g) => g.name === name);
    for (const el of cards()) {
      if ($('.name', el).value.trim() !== name || el.dataset.color !== old?.color) continue;
      el.dataset.color = color;
      $(`.colors [value=${color}]`, el).checked = true;
    }
  }
  if (unchanged) markSaved();
});

$('#groups').oninput = checkGroups;
(await getGroups()).forEach(addGroup);
checkGroups();
markSaved();
