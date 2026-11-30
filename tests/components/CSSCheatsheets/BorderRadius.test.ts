import { fireEvent, render, screen } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import BorderRadius from '@/components/Resources/CSSCheatsheets/BorderRadius.vue'

const slider = () => screen.getByLabelText(/border radius/i)

/** Moves the slider. user-event cannot drag a range input, so set the value. */
const slideTo = (value: number) => fireEvent.update(slider(), String(value))

describe('BorderRadius', () => {
  it('starts at 4px, which maps to rounded-sm', () => {
    render(BorderRadius)

    expect(slider()).toHaveValue('4')
    expect(slider()).toHaveAccessibleName('Border Radius: 4px (rounded-sm)')
  })

  it('shows the CSS, pixel and Tailwind snippets', () => {
    render(BorderRadius)

    expect(screen.getByText('border-radius: 4px;')).toBeInTheDocument()
    expect(
      screen.getByText('<div class="rounded-[4px]"></div>')
    ).toBeInTheDocument()
    expect(
      screen.getByText('<div class="rounded-sm"></div>')
    ).toBeInTheDocument()
  })

  it('updates every snippet when the slider moves', async () => {
    render(BorderRadius)

    await slideTo(20)

    expect(slider()).toHaveAccessibleName('Border Radius: 20px (rounded-lg)')
    expect(screen.getByText('border-radius: 20px;')).toBeInTheDocument()
    expect(
      screen.getByText('<div class="rounded-[20px]"></div>')
    ).toBeInTheDocument()
    expect(
      screen.getByText('<div class="rounded-lg"></div>')
    ).toBeInTheDocument()
  })

  it.each([
    [0, 'rounded-none'],
    [3, 'rounded-xs'],
    [8, 'rounded-md'],
    [31, 'rounded-xl'],
    [40, 'rounded-3xl'],
    [100, 'rounded-full']
  ])('maps %ipx to the largest class not above it (%s)', async (px, cls) => {
    render(BorderRadius)

    await slideTo(px)

    expect(slider()).toHaveAccessibleName(`Border Radius: ${px}px (${cls})`)
  })
})
