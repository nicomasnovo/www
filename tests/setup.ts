import { cleanup } from '@testing-library/vue'
import { afterEach } from 'vitest'
// Adds DOM matchers such as `toHaveValue` to `expect`.
import '@testing-library/jest-dom/vitest'

// Testing Library only unmounts automatically when Vitest globals are on.
afterEach(cleanup)
