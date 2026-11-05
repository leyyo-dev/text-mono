import { packageGuard } from '@leyyo/core';

// Imported first by index.ts: a second copy of the package fails here, before it defines its
// decorators again. The URL lets the texts in assets/i18n (next to this file) be found.
packageGuard.register('@leyyo/text-case', import.meta.url);
