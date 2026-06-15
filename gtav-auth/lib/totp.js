// Pure server-side TOTP generator (RFC 6238)
import { createHmac } from 'crypto'

function base32Decode(input) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  let bits = 0, value = 0
  const output = []
  const str = input.toUpperCase().replace(/=+$/, '').replace(/\s/g, '')
  for (let i = 0; i < str.length; i++) {
    const idx = chars.indexOf(str[i])
    if (idx === -1) continue
    value = (value << 5) | idx
    bits += 5
    if (bits >= 8) {
      output.push((value >>> (bits - 8)) & 255)
      bits -= 8
    }
  }
  return Buffer.from(output)
}

export function generateTOTP(secret, digits = 6, period = 30) {
  try {
    const key = base32Decode(secret)
    const counter = Math.floor(Date.now() / 1000 / period)
    const buf = Buffer.alloc(8)
    buf.writeUInt32BE(Math.floor(counter / 0x100000000), 0)
    buf.writeUInt32BE(counter >>> 0, 4)
    const hmac = createHmac('sha1', key).update(buf).digest()
    const offset = hmac[hmac.length - 1] & 0xf
    const code = (
      ((hmac[offset] & 0x7f) << 24) |
      ((hmac[offset + 1] & 0xff) << 16) |
      ((hmac[offset + 2] & 0xff) << 8) |
      (hmac[offset + 3] & 0xff)
    ) % Math.pow(10, digits)
    return String(code).padStart(digits, '0')
  } catch (e) {
    return null
  }
}

export function getTimeLeft(period = 30) {
  return period - (Math.floor(Date.now() / 1000) % period)
}
