import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Start Angular with the root component and its router settings.
bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
