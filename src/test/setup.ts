import {setSeed} from '../lib/random.ts';

// Vitest reruns setup files for each test file, even when modules are shared.
// Preserve the continuing random stream within a file by resetting only here.
setSeed(42);
