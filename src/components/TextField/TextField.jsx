import "./TextField.css";

export default function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  ref,
  className = "",
}) {
  return (
    <div className={`text-field ${className}`}>
      {label && <label htmlFor={id}>{label}</label>}

      <input
        id={id}
        ref={ref}
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
