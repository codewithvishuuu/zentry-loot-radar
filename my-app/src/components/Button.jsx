const Button = ({
  children,
  leftIcon,
  rightIcon,
  containerClass = '',
  textClass = '',
  onClick,
  type = 'button',
  ariaLabel,
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      aria-label={ariaLabel}
      className={`group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] transition-colors duration-300 ${containerClass}`}
    >
      {leftIcon ? (
        <span className="relative z-10 flex shrink-0 items-center">
          {leftIcon}
        </span>
      ) : null}

      <span className={`relative z-10 block overflow-hidden ${textClass}`}>
        <span className="block whitespace-nowrap transition-transform duration-[400ms] ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-[110%]">
          {children}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-0 block translate-y-[110%] whitespace-nowrap transition-transform duration-[400ms] ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-y-0"
        >
          {children}
        </span>
      </span>

      {rightIcon ? (
        <span className="relative z-10 flex shrink-0 items-center">
          {rightIcon}
        </span>
      ) : null}
    </button>
  )
}

export default Button
