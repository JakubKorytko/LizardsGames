import { initLoading } from '@app/loading';
import { initCases } from '@features/open-case';
import { initLamp } from '@features/toggle-lamp';

function boot(): void {
  initCases();
  initLamp();
  initLoading();
}

export { boot };
