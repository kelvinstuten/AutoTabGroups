// Shared by the background worker and the options page.

export const COLORS = ['grey', 'blue', 'red', 'yellow', 'green', 'pink', 'purple', 'cyan', 'orange'];

export const getGroups = async () => (await chrome.storage.sync.get({ groups: [] })).groups;

// Accepts "https://foo.com/bar" or "foo.com" and returns "foo.com".
export const toDomain = (input) =>
  input.trim().toLowerCase().replace(/^[a-z]+:\/\//, '').split(/[/?#:]/)[0];

// A domain also matches its subdomains: "example.com" matches "mail.example.com".
export const matches = (host, domain) => host === domain || host.endsWith(`.${domain}`);

export const findGroup = (groups, url) => {
  let host;
  try {
    host = new URL(url).hostname;
  } catch {
    return undefined;
  }
  return groups.find((g) => g.domains.some((d) => matches(host, d)));
};
