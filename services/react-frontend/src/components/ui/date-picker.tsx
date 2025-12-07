import * as React from 'react'
import { format } from 'date-fns'
import { cn } from '../../lib/utils'
import { Button } from './button'
import { Input } from './input'

export interface DatePickerProps {
  value?: Date
  onChange?: (date: Date | undefined) => void
  placeholder?: string
  className?: string
}

export function DatePicker({
  value,
  onChange,
  placeholder = 'Selecione uma data',
  className,
}: DatePickerProps) {
  const [dateValue, setDateValue] = React.useState<string>(
    value ? format(value, 'yyyy-MM-dd') : ''
  )

  React.useEffect(() => {
    if (value) {
      setDateValue(format(value, 'yyyy-MM-dd'))
    }
  }, [value])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dateStr = e.target.value
    setDateValue(dateStr)
    if (dateStr && onChange) {
      // Criar data UTC a partir da string YYYY-MM-DD para evitar problemas de timezone
      const [year, month, day] = dateStr.split('-').map(Number)
      const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0, 0)) // Meio-dia UTC para evitar problemas de timezone
      onChange(date)
    } else if (!dateStr && onChange) {
      onChange(undefined)
    }
  }

  const handleClear = () => {
    setDateValue('')
    if (onChange) {
      onChange(undefined)
    }
  }

  return (
    <div className={cn('relative flex items-center gap-2', className)}>
      <Input
        type="date"
        value={dateValue}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full"
      />
      {dateValue && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleClear}
          className="h-8 w-8 p-0"
        >
          ×
        </Button>
      )}
    </div>
  )
}




