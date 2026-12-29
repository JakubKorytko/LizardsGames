let views: Partial<Record<string, number>> = {};

const loaded = fetch('/views')
  .then(async (response) => {
    views = (await response.json()) as Record<string, number>;
  })
  .catch(() => {
    // the card simply shows no number
  });

const viewsOf = (id?: string) => (id ? views[id] : undefined);

const onViews = (show: () => void) => void loaded.then(show);

export { viewsOf, onViews };
