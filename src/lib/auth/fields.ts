export type FormState = { error?: string; success?: boolean }

export function field(form: FormData, name: string) {
  const value = form.get(name)
  return typeof value === 'string' ? value : ''
}

export function emailField(form: FormData) {
  return field(form, 'email').trim().toLowerCase()
}

export function validEmail(email: string) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function validNewPassword(password: string) {
  const bytes = new TextEncoder().encode(password).length
  return password.length >= 8 && bytes <= 72
}
