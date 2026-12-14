import { render } from 'solid-js/web';
import { spaCoreAPI } from '@eywaria-tpl-spa/core';
import { spaEywarianDef } from '@eywaria-tpl-spa/eywarian';
import { AccountsRoot } from './account/index.js';
import { SpaApp } from './app.jsx';

const root = document.getElementById('app');
if (!root) throw new Error('Root element #app not found');

document.title = spaCoreAPI.getAppSummary().name;
root.dataset.eywarianId = spaEywarianDef.id;

/**
 * The accounts provider is the one place a client is opened: it keeps one per signed-in account of this
 * browser and registers this app's definition into each. It is deliberately not awaited before the first
 * paint - a reader who cannot reach the server should still get the app, and the definition's API is
 * served from the same core instance the UI already rendered from.
 */
render(
  () => (
    <AccountsRoot>
      <SpaApp />
    </AccountsRoot>
  ),
  root,
);
