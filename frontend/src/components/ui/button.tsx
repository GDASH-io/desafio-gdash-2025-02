import { ButtonHTMLAttributes } from 'react'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'default' | 'destructive' }

export function Button({ variant = 'default', className = '', ...props }: Props) {
  const base = 'inline-flex items-center justify-center rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-offset-2'
  const styles = variant === 'destructive' ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-black text-white hover:bg-gray-800'
  return <button className={`${base} ${styles} ${className}`} {...props} />
}

