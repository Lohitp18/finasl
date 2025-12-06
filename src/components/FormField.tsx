import React from 'react';

interface FormFieldProps {
  label: string;
  name: string;
  type?: string;
  value: any;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  options?: Array<{ value: string; label: string }>;
  textarea?: boolean;
  required?: boolean;
  placeholder?: string;
  error?: string;
  className?: string;
  helpText?: string;
}

const FormField: React.FC<FormFieldProps> = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  options,
  textarea = false,
  required = false,
  placeholder,
  error,
  className = '',
  helpText
}) => {
  return (
    <div className={`form-field ${className}`}>
      <label htmlFor={name} className="form-label">
        {label} {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      
      {textarea ? (
        <textarea
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`form-textarea ${error ? 'error' : ''}`}
          rows={4}
        />
      ) : options ? (
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          className={`form-select ${error ? 'error' : ''}`}
        >
          <option value="">Select {label}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`form-input ${error ? 'error' : ''}`}
        />
      )}
      
      {helpText && (
        <p className="help-text">{helpText}</p>
      )}
      
      {error && (
        <p className="error-message">{error}</p>
      )}
    </div>
  );
};

export default FormField;