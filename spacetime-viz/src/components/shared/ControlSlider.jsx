import { useState, useEffect } from 'react';

/**
 * Reusable slider control component
 */
export default function ControlSlider({
  label,
  value,
  onChange,
  min,
  max,
  step = 0.01,
  unit = '',
  precision = 2,
  disabled = false,
  description = ''
}) {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleChange = (e) => {
    const newValue = parseFloat(e.target.value);
    setLocalValue(newValue);
    onChange(newValue);
  };

  const formatValue = (val) => {
    if (unit === 'c') {
      return `${val.toFixed(precision)}c`;
    }
    return val.toFixed(precision) + (unit ? ` ${unit}` : '');
  };

  return (
    <div className="mb-4 p-3 bg-gray-800 rounded-lg">
      <div className="flex justify-between items-center mb-2">
        <label className="text-sm font-medium text-gray-200">
          {label}
        </label>
        <span className="text-sm font-mono text-spacetime-blue">
          {formatValue(localValue)}
        </span>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={localValue}
        onChange={handleChange}
        disabled={disabled}
        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
      />

      {description && (
        <p className="mt-2 text-xs text-gray-400">
          {description}
        </p>
      )}

      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #4a9eff;
          cursor: pointer;
          transition: all 0.2s;
        }

        .slider::-webkit-slider-thumb:hover {
          background: #6bb3ff;
          transform: scale(1.1);
        }

        .slider::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #4a9eff;
          cursor: pointer;
          border: none;
          transition: all 0.2s;
        }

        .slider::-moz-range-thumb:hover {
          background: #6bb3ff;
          transform: scale(1.1);
        }

        .slider:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}
