import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, ChevronRight, Inbox } from 'lucide-react';

/* PageMeta: sets document.title and meta description per route */
interface PageMetaProps {
  title: string;
  description: string;
}

export const PageMeta: React.FC<PageMetaProps> = ({ title, description }) => {
  useEffect(() => {
    document.title = title;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', description);
  }, [title, description]);

  return null;
};

/* Container */
interface ContainerProps {
  children: React.ReactNode;
  className?: string;
}

export const Container: React.FC<ContainerProps> = ({ children, className = '' }) => (
  <div className={`ds-container ${className}`.trim()}>{children}</div>
);

/* SectionHeader */
interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  actionTo?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
  title,
  subtitle,
  actionLabel,
  actionTo,
}) => (
  <div className="ds-section-header">
    <div className="ds-section-header__text">
      {eyebrow && <span className="ds-eyebrow">{eyebrow}</span>}
      <h2 className="ds-section-header__title">{title}</h2>
      {subtitle && <p className="ds-section-header__subtitle">{subtitle}</p>}
    </div>
    {actionLabel && actionTo && (
      <Link to={actionTo} className="ds-section-header__action">
        <span>{actionLabel}</span>
        <ArrowRight size={16} aria-hidden="true" />
      </Link>
    )}
  </div>
);

/* PageHeader (sub-pages) */
interface PageHeaderProps {
  breadcrumbLabel: string;
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  breadcrumbLabel,
  title,
  subtitle,
  children,
}) => (
  <section className="ds-page-header">
    <Container>
      <nav aria-label="Breadcrumb" className="ds-breadcrumb">
        <Link to="/">Beranda</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span aria-current="page">{breadcrumbLabel}</span>
      </nav>
      <h1 className="ds-page-header__title">{title}</h1>
      {subtitle && <p className="ds-page-header__subtitle">{subtitle}</p>}
      {children}
    </Container>
  </section>
);

/* Button & ButtonLink */
type ButtonVariant = 'primary' | 'secondary' | 'white' | 'outline-light' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  disabled,
  className = '',
  children,
  ...rest
}) => {
  const sizeClass = size !== 'md' ? `ds-btn--${size}` : '';
  const widthClass = fullWidth ? 'ds-btn--full' : '';
  return (
    <button
      disabled={disabled || loading}
      className={`ds-btn ds-btn--${variant} ${sizeClass} ${widthClass} ${className}`.trim()}
      {...rest}
    >
      {loading && <span className="ds-spinner ds-spinner--sm" aria-hidden="true" />}
      {children}
    </button>
  );
};

interface ButtonLinkProps {
  to: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const ButtonLink: React.FC<ButtonLinkProps> = ({
  to,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
}) => {
  const sizeClass = size !== 'md' ? `ds-btn--${size}` : '';
  const widthClass = fullWidth ? 'ds-btn--full' : '';
  return (
    <Link
      to={to}
      className={`ds-btn ds-btn--${variant} ${sizeClass} ${widthClass} ${className}`.trim()}
    >
      {children}
    </Link>
  );
};

/* Card */
interface CardProps {
  interactive?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  interactive = false,
  className = '',
  children,
}) => (
  <div className={`ds-card ${interactive ? 'ds-card--interactive' : ''} ${className}`.trim()}>
    {children}
  </div>
);

/* Badge */
type BadgeVariant = 'green' | 'neutral' | 'warning' | 'danger';

interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'green',
  className = '',
  children,
}) => (
  <span className={`ds-badge ds-badge--${variant} ${className}`.trim()}>{children}</span>
);

/* Form Inputs */
interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  icon?: React.ReactNode;
  rightAction?: React.ReactNode;
}

export const InputField: React.FC<InputFieldProps> = ({
  id,
  label,
  error,
  hint,
  icon,
  rightAction,
  className = '',
  ...rest
}) => {
  const inputId = id || rest.name || label.toLowerCase().replace(/\s+/g, '-');
  const errorId = error ? `${inputId}-error` : undefined;
  return (
    <div className="ds-field">
      <label htmlFor={inputId} className="ds-label">
        {label}
      </label>
      <div className="ds-input-wrap">
        {icon && <span className="ds-input-icon" aria-hidden="true">{icon}</span>}
        <input
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          className={`ds-input ${icon ? 'ds-input--with-icon' : ''} ${rightAction ? 'ds-input--with-right-action' : ''} ${error ? 'ds-input--error' : ''} ${className}`.trim()}
          {...rest}
        />
        {rightAction}
      </div>
      {error && (
        <p id={errorId} className="ds-field__error" role="alert">
          {error}
        </p>
      )}
      {!error && hint && <p className="ds-field__hint">{hint}</p>}
    </div>
  );
};

interface TextareaFieldProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const TextareaField: React.FC<TextareaFieldProps> = ({
  id,
  label,
  error,
  hint,
  className = '',
  ...rest
}) => {
  const fieldId = id || rest.name || label.toLowerCase().replace(/\s+/g, '-');
  const errorId = error ? `${fieldId}-error` : undefined;
  return (
    <div className="ds-field">
      <label htmlFor={fieldId} className="ds-label">
        {label}
      </label>
      <textarea
        id={fieldId}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
        className={`ds-textarea ${error ? 'ds-textarea--error' : ''} ${className}`.trim()}
        {...rest}
      />
      {error && (
        <p id={errorId} className="ds-field__error" role="alert">
          {error}
        </p>
      )}
      {!error && hint && <p className="ds-field__hint">{hint}</p>}
    </div>
  );
};

interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  children: React.ReactNode;
}

export const SelectField: React.FC<SelectFieldProps> = ({
  id,
  label,
  error,
  className = '',
  children,
  ...rest
}) => {
  const fieldId = id || rest.name || label.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="ds-field">
      <label htmlFor={fieldId} className="ds-label">
        {label}
      </label>
      <select id={fieldId} className={`ds-select ${className}`.trim()} {...rest}>
        {children}
      </select>
      {error && (
        <p className="ds-field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};

/* Feedback States */
export const LoadingState: React.FC<{ label?: string }> = ({
  label = 'Memuat data...',
}) => (
  <div className="ds-state ds-state--loading" role="status" aria-live="polite">
    <div className="ds-spinner" aria-hidden="true" />
    <p className="ds-state__desc">{label}</p>
  </div>
);

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => (
  <div className="ds-state">
    <div className="ds-state__icon" aria-hidden="true">
      {icon || <Inbox size={24} />}
    </div>
    <h3 className="ds-state__title">{title}</h3>
    <p className="ds-state__desc">{description}</p>
    {action}
  </div>
);

interface ErrorStateProps {
  title?: string;
  description: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Gagal Memuat Data',
  description,
  onRetry,
}) => (
  <div className="ds-state" role="alert">
    <div className="ds-state__icon ds-state__icon--danger" aria-hidden="true">
      <AlertCircle size={24} />
    </div>
    <h3 className="ds-state__title">{title}</h3>
    <p className="ds-state__desc">{description}</p>
    {onRetry && (
      <Button variant="secondary" size="sm" onClick={onRetry}>
        Coba Lagi
      </Button>
    )}
  </div>
);
