import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, withHashLocation, withViewTransitions } from '@angular/router';
import { appRoutes } from 'src/app/app.routes';
import { PatchConnection } from 'src/app/services/patch-connection.model';
import { AppComponent } from 'src/app/app.component';
import { InjectionToken } from '@angular/core';

const cmajViewElementTag = 'cmaj-app';

const globalStylesheetUrl = new URL('./styles.css', import.meta.url).href;

export const PATCH_CONNECTION = new InjectionToken<PatchConnection>('patchConnection');

function loadGlobalStylesheet(): Promise<void> {
  if (document.head.querySelector(`link[href="${globalStylesheetUrl}"]`)) {
    return Promise.resolve();
  }

  return new Promise(resolve => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = globalStylesheetUrl;
    link.addEventListener('load', () => resolve(), { once: true });
    link.addEventListener('error', () => resolve(), { once: true });
    document.head.appendChild(link);
  });
}

const globalStylesheetLoaded = loadGlobalStylesheet();

class CmajApp extends HTMLElement {
  private patchConnection?: PatchConnection;

  constructor(patchConnection: PatchConnection) {
    super();
    this.patchConnection = patchConnection;
  }

  async connectedCallback() {
    await globalStylesheetLoaded;

    bootstrapApplication(AppComponent, {
      providers: [
        { provide: PATCH_CONNECTION, useValue: this.patchConnection },
        provideRouter(appRoutes, withViewTransitions(), withHashLocation()),
      ],
    }).catch(err => console.error(err));
  }
}

window.customElements.define(cmajViewElementTag, CmajApp);

export default function createPatchView(patchConnection: PatchConnection) {
  return new CmajApp(patchConnection);
}
