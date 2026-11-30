import { fireEvent, render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import GradientGenerator from '@/components/Resources/CSSCheatsheets/GradientGenerator.vue'

const css = () => screen.getByRole('group', { name: 'CSS Code' })
const tailwind = () => screen.getByRole('group', { name: 'Tailwind Class' })

describe('GradientGenerator', () => {
  it('labels every control', () => {
    render(GradientGenerator)

    expect(screen.getByLabelText('Gradient Type')).toHaveValue('linear')
    expect(screen.getByLabelText('Color 1')).toHaveValue('#352d8b')
    expect(screen.getByLabelText('Color 2')).toHaveValue('#111827')
    expect(screen.getByLabelText('Direction')).toHaveValue('to-r')
    expect(
      screen.getByRole('img', { name: 'Gradient Preview' })
    ).toBeInTheDocument()
  })

  it('starts with a left-to-right linear gradient', () => {
    render(GradientGenerator)

    expect(css()).toHaveTextContent(
      'background: linear-gradient(to right, #352d8b, #111827);'
    )
    expect(tailwind()).toHaveTextContent(
      'bg-linear-to-r from-[#352d8b] to-[#111827]'
    )
  })

  it('follows the direction select', async () => {
    const user = userEvent.setup()
    render(GradientGenerator)

    await user.selectOptions(screen.getByLabelText('Direction'), 'to-bl')

    expect(css()).toHaveTextContent('linear-gradient(to bottom left,')
    expect(tailwind()).toHaveTextContent('bg-linear-to-bl')
  })

  it('switches to radial and hides the direction', async () => {
    const user = userEvent.setup()
    render(GradientGenerator)

    await user.selectOptions(screen.getByLabelText('Gradient Type'), 'radial')

    expect(screen.queryByLabelText('Direction')).not.toBeInTheDocument()
    expect(css()).toHaveTextContent(
      'background: radial-gradient(circle, #352d8b, #111827);'
    )
    expect(tailwind()).toHaveTextContent(
      'bg-radial from-[#352d8b] to-[#111827]'
    )
  })

  it('uses the picked colours everywhere', async () => {
    render(GradientGenerator)

    // user-event cannot drive the native colour picker, so set the value.
    await fireEvent.update(screen.getByLabelText('Color 1'), '#ff0000')
    await fireEvent.update(screen.getByLabelText('Color 2'), '#00ff00')

    expect(css()).toHaveTextContent('#ff0000, #00ff00')
    expect(tailwind()).toHaveTextContent('from-[#ff0000] to-[#00ff00]')
    expect(screen.getByRole('img', { name: 'Gradient Preview' })).toHaveStyle({
      background: 'linear-gradient(to right, #ff0000, #00ff00)'
    })
  })
})
