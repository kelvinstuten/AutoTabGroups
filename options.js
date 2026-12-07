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
  $('.remove', el).onclick = () => el.remove();
  $('#groups').append(el);
  return el;
}

function readGroups() {
  return [...document.querySelectorAll('#groups > fieldset')]
    .map((el) => ({
      name: $('.name', el).value.trim(),
      color: el.dataset.color,
      domains: $('.domains', el).value.split('\n').map(toDomain).filter(Boolean),
    }))
    .filter((g) => g.name);
}

function showStatus(text) {
  $('#status').textContent = text;
  setTimeout(() => ($('#status').textContent = ''), 2500);
}

$('#add').onclick = () => $('.name', addGroup()).focus();
$('#save').onclick = async () => {
  try {
    await chrome.storage.sync.set({ groups: readGroups() });
    showStatus('Saved ✓');
  } catch (err) {
    showStatus(`Save failed: ${err.message}`);
  }
};

(await getGroups()).forEach(addGroup);
