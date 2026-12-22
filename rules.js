// Shared by the background worker and the options page.

export const COLORS = ['grey', 'blue', 'red', 'yellow', 'green', 'pink', 'purple', 'cyan', 'orange'];

export const getGroups = async () => (await chrome.storage.sync.get({ groups: [] })).groups;

// Cleans up what people paste: "https://www.foo.com/bar" and "*.foo.com" both become "foo.com".
// Returns '' when it can't be a domain.
export const toDomain = (input) => {
  const address = input.trim().replace(/^[a-z][a-z\d+.-]*:\/\//i, '').replace(/^\*\./, '');
  try {
    return new URL(`http://${address}`).hostname.replace(/\.$/, '').replace(/^www\.(?=.+\.)/, '');
  } catch {
    return '';
  }
};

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
