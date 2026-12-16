import { describe, it, expect } from 'vitest'
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

// #170 (PWA_GOALS.md PW1): what browsers need to offer installing EffSync
const root = resolve(import.meta.dirname, '../..')
const publicFile = (path) => resolve(root, 'public', path.replace(/^\//, ''))
const manifest = JSON.parse(readFileSync(publicFile('manifest.webmanifest'), 'utf8'))
const html = readFileSync(resolve(root, 'index.html'), 'utf8')

// width and height from a PNG's IHDR chunk
const pngSize = (path) => {
  const bytes = readFileSync(publicFile(path))
  expect(bytes.subarray(1, 4).toString()).toBe('PNG')
  return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)]
}

describe('web app manifest', () => {
  it('names the app and opens it standalone from the start page', () => {
    expect(manifest).toMatchObject({
      id: '/',
      name: 'EffSync',
      short_name: 'EffSync',
      start_url: '/',
      scope: '/',
      display: 'standalone',
      lang: 'de',
      theme_color: '#004aad',
      background_color: '#f3f5f9',
    })
    expect(manifest.description).toEqual(expect.any(String))
  })

  it('has icons of 192 and 512 px and a maskable one, each of its stated size', () => {
    const sizes = manifest.icons.map((icon) => `${icon.sizes} ${icon.purpose ?? 'any'}`)
    expect(sizes).toEqual(expect.arrayContaining(['192x192 any', '512x512 any', '512x512 maskable']))
    for (const icon of manifest.icons) {
      expect(icon.type).toBe('image/png')
      expect(pngSize(icon.src).join('x')).toBe(icon.sizes)
    }
  })
})

describe('index.html', () => {
  it('links the manifest and sets the theme colour and description', () => {
    expect(html).toContain('<link rel="manifest" href="/manifest.webmanifest" />')
    expect(html).toContain('<meta name="theme-color" content="#004aad" />')
    expect(html).toMatch(/<meta name="description" content="[^"]+" \/>/)
  })

  it('gives iOS a home-screen icon and title', () => {
    expect(html).toContain('<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />')
    expect(html).toContain('<meta name="apple-mobile-web-app-title" content="EffSync" />')
    expect(pngSize('/icons/apple-touch-icon.png')).toEqual([180, 180])
  })

  it('keeps every linked file in public/', () => {
    expect(existsSync(publicFile('/EffSync.svg'))).toBe(true)
  })
})
