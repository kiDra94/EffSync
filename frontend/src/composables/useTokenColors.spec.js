import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { useTokenColors } from './useTokenColors'

// #147 FE7 (T131): the charts take their colors from the tokens and follow the theme
describe('useTokenColors', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('style')
    delete document.documentElement.dataset.theme
  })

  it('reads the tokens and reads them again when the theme changes', async () => {
    document.documentElement.style.setProperty('--primary', '#0047ab')
    let colors
    mount({ setup() { colors = useTokenColors(['--primary']); return () => null } })
    expect(colors.value['--primary']).toBe('#0047ab')

    document.documentElement.style.setProperty('--primary', '#8ab4f8')
    document.documentElement.dataset.theme = 'dark'
    await new Promise((resolve) => setTimeout(resolve))
    await nextTick()
    expect(colors.value['--primary']).toBe('#8ab4f8')
  })
})
