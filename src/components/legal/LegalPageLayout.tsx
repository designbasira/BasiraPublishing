import { ReactNode } from "react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { ArrowLeft, LucideIcon } from "lucide-react";
import { useTheme } from "../../contexts/ThemeContext";

interface LegalPageLayoutProps {
  title: string;
  subtitle?: string;
  icon: LucideIcon;
  children: ReactNode;
}

export function LegalPageLayout({ title, subtitle, icon: Icon, children }: LegalPageLayoutProps) {
  const { theme } = useTheme();

  return (
    <div
      className="min-h-screen pt-20"
      style={{ backgroundColor: theme === 'light' ? 'var(--bg-primary)' : 'var(--bg-primary)' }}
    >
      {/* Back to Home Button */}
      <Link
        to="/"
        className="fixed top-28 left-8 z-50 flex h-12 w-12 items-center justify-center rounded-full shadow-lg transition-all hover:scale-110"
        style={{
          background: theme === 'light'
            ? 'var(--accent-primary)'
            : 'linear-gradient(to bottom right, #d4af37, #FFD700)',
          boxShadow: theme === 'light'
            ? 'var(--shadow-md)'
            : '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
        }}
      >
        <ArrowLeft
          className="h-6 w-6"
          style={{ color: theme === 'light' ? 'var(--text-primary)' : '#0A0A0F' }}
        />
      </Link>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="py-16"
        style={{
          background: theme === 'light'
            ? 'var(--bg-secondary)'
            : 'linear-gradient(to right, rgba(212, 175, 55, 0.1), rgba(212, 175, 55, 0.05), transparent)',
          borderBottom: theme === 'light'
            ? '1px solid var(--border-primary)'
            : '1px solid rgba(212, 175, 55, 0.2)',
        }}
      >
        <div className="max-w-4xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-6">
            <Icon
              className="w-10 h-10"
              style={{ color: theme === 'light' ? 'var(--accent-primary)' : '#d4af37' }}
            />
            <h1
              className="text-4xl font-bold"
              style={{
                color: theme === 'light' ? 'var(--text-heading)' : 'transparent',
                ...(theme !== 'light' && {
                  background: 'linear-gradient(to right, #FFD700, #d4af37, #B8860B)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }),
              }}
            >
              {title}
            </h1>
          </div>
          {subtitle && (
            <p
              className="text-lg"
              style={{ color: theme === 'light' ? 'var(--text-secondary)' : 'rgba(245, 245, 247, 0.7)' }}
            >
              {subtitle}
            </p>
          )}
        </div>
      </motion.div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        {children}
      </div>
    </div>
  );
}

interface LegalCardProps {
  icon?: LucideIcon;
  title?: string;
  children: ReactNode;
  delay?: number;
  variant?: 'default' | 'highlight';
}

export function LegalCard({ icon: Icon, title, children, delay = 0, variant = 'default' }: LegalCardProps) {
  const { theme } = useTheme();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="mb-8"
    >
      <div
        className="rounded-2xl p-8"
        style={{
          backgroundColor: theme === 'light'
            ? variant === 'highlight' ? 'var(--bg-elevated)' : 'var(--bg-tertiary)'
            : variant === 'highlight' ? 'rgba(212, 175, 55, 0.05)' : 'rgba(19, 19, 26, 0.5)',
          border: theme === 'light'
            ? `1px solid var(--border-primary)`
            : variant === 'highlight' ? '1px solid rgba(212, 175, 55, 0.3)' : '1px solid rgba(212, 175, 55, 0.1)',
          boxShadow: theme === 'light' ? 'var(--shadow-sm)' : 'none',
          backdropFilter: theme === 'light' ? 'blur(12px)' : 'none',
        }}
      >
        {(Icon || title) && (
          <div className="flex items-start gap-4 mb-4">
            {Icon && (
              <Icon
                className="w-6 h-6 flex-shrink-0 mt-1"
                style={{ color: theme === 'light' ? 'var(--accent-primary)' : '#d4af37' }}
              />
            )}
            {title && (
              <h2
                className="text-2xl font-bold"
                style={{ color: theme === 'light' ? 'var(--accent-primary)' : '#d4af37' }}
              >
                {title}
              </h2>
            )}
          </div>
        )}
        <div
          style={{ color: theme === 'light' ? 'var(--text-primary)' : 'rgba(245, 245, 247, 0.9)' }}
        >
          {children}
        </div>
      </div>
    </motion.div>
  );
}

interface LegalSectionProps {
  title: string;
  children: ReactNode;
  className?: string;
}

export function LegalSection({ title, children, className = "" }: LegalSectionProps) {
  const { theme } = useTheme();

  return (
    <div className={`mb-6 ${className}`}>
      <h3
        className="text-lg font-semibold mb-3"
        style={{ color: theme === 'light' ? 'var(--text-heading)' : '#F5F5F7' }}
      >
        {title}
      </h3>
      <div
        style={{ color: theme === 'light' ? 'var(--text-primary)' : 'rgba(245, 245, 247, 0.8)' }}
      >
        {children}
      </div>
    </div>
  );
}

interface LegalListProps {
  items: string[];
}

export function LegalList({ items }: LegalListProps) {
  const { theme } = useTheme();

  return (
    <ul
      className="list-disc list-inside space-y-2"
      style={{ color: theme === 'light' ? 'var(--text-primary)' : 'rgba(245, 245, 247, 0.8)' }}
    >
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

interface LegalAlertProps {
  children: ReactNode;
  variant?: 'success' | 'warning' | 'danger' | 'info';
}

export function LegalAlert({ children, variant = 'info' }: LegalAlertProps) {
  const { theme } = useTheme();

  const getColors = () => {
    if (theme === 'light') {
      switch (variant) {
        case 'success':
          return { bg: 'var(--state-success-bg)', border: 'var(--state-success)', text: 'var(--text-primary)' };
        case 'warning':
          return { bg: 'var(--state-warning-bg)', border: 'var(--state-warning)', text: 'var(--text-primary)' };
        case 'danger':
          return { bg: 'var(--state-danger-bg)', border: 'var(--state-danger)', text: 'var(--text-primary)' };
        case 'info':
        default:
          return { bg: 'rgba(255, 195, 39, 0.1)', border: 'var(--accent-primary)', text: 'var(--text-primary)' };
      }
    } else {
      return { bg: 'rgba(212, 175, 55, 0.1)', border: 'rgba(212, 175, 55, 0.3)', text: '#F5F5F7' };
    }
  };

  const colors = getColors();

  return (
    <div
      className="rounded-lg p-4 mt-4"
      style={{
        backgroundColor: colors.bg,
        border: `1px solid ${colors.border}`,
      }}
    >
      <p
        className="font-semibold"
        style={{ color: colors.text }}
      >
        {children}
      </p>
    </div>
  );
}
