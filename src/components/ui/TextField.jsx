import React, { useId } from 'react';
import '../../styles/shared-controls.css';

/** Controlled text field. Validation, persistence and draft ownership remain with the caller. */
export default function TextField({
  label, id: explicitId, value = '', onChange, multiline = false,
  className = '', inputClassName = '', labelClassName = '', counterClassName = '',
  maxLength, showCounter = false, required = false, hint, error, ...inputProps
}) {
  const generatedId = useId();
  const id = explicitId || generatedId;
  const Tag = multiline ? 'textarea' : 'input';
  const describedBy = [inputProps['aria-describedby'], hint && id+'-hint', showCounter && maxLength != null && id+'-count', error && id+'-error'].filter(Boolean).join(' ');
  return <div className={'muni-text-field '+className}>
    {label && <label className={'muni-text-label '+labelClassName} htmlFor={id}>{label}{required && <span className="text-primary" aria-hidden="true"> *</span>}</label>}
    <Tag {...inputProps} id={id} className={(multiline?'textarea textarea-bordered':'input input-bordered')+' w-full '+inputClassName} value={value} onChange={e=>onChange(e.target.value)} required={required} maxLength={maxLength} aria-describedby={describedBy||undefined} aria-invalid={error?true:inputProps['aria-invalid']}/>
    {hint && <small id={id+'-hint'} className="muni-field-hint">{hint}</small>}
    {showCounter && maxLength != null && <CharacterCount id={id+'-count'} value={value} max={maxLength} className={counterClassName}/>}
    {error && <small id={id+'-error'} className="text-error">{error}</small>}
  </div>;
}
export function CharacterCount({value='',max,id,className=''}) {
  return <span id={id} className={'muni-character-count '+className}>{value.length}/{max} characters</span>;
}
