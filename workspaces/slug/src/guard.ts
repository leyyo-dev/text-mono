import { packageGuard } from '@leyyo/core';

// Imported first by index.ts: a second copy of the package fails here, before it defines its
// decorators again.
packageGuard.register('@leyyo/text-slug', import.meta.url);
