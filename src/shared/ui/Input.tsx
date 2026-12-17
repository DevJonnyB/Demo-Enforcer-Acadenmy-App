import { FC, InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
}

export const Input: FC<InputProps> = ({ 
  label, 
  error, 
  hint,
  className = '',
  ...props 
}) => {
  return (
    <div className="w-full">
      {label && (
        <label 
          htmlFor={props.id}
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
        >
          {label}
        </label>
      )}
      
      <input
        className={`
          w-full px-3 py-2 rounded-md border 
          ${error 
            ? 'border-red-300 dark:border-red-500 focus:ring-red-500 focus:border-red-500' 
            : 'border-gray-300 dark:border-gray-600 focus:ring-indigo-500 focus:border-indigo-500'
          }
          dark:bg-gray-700 dark:text-white
          focus:outline-none focus:ring-2
          disabled:bg-gray-100 disabled:dark:bg-gray-800
          disabled:cursor-not-allowed
          transition-colors
          ${className}
        `}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={props.id ? `${props.id}-error` : undefined}
        {...props}
      />
      
      {(error || hint) && (
        <p 
          id={props.id ? `${props.id}-error` : undefined}
          className={`mt-1 text-sm ${
            error 
              ? 'text-red-600 dark:text-red-400' 
              : 'text-gray-500 dark:text-gray-400'
          }`}
        >
          {error || hint}
        </p>
      )}
    </div>
  )
}

export default Input