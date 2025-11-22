import { ReactNode, useEffect } from "react";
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

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div
      className="min-h-screen pt-20"
      style={{ backgroundColor: theme === 'light' ? 'var(--bg-primary)' : 'var(--bg-primary)' }}
    >
      {/* Back to Home Button */}
      <Link
        to="/"
        className="fixed top-28 z-50 flex h-12 w-12 items-center justify-center rounded-full shadow-lg transition-all hover:scale-110 sm:left-8"
        style={{
          left: '2rem',
          background: theme === 'light'
            ? '#ffc327'
            : 'linear-gradient(to bottom right, #d4af37, #FFD700)',
          boxShadow: theme === 'light'
            ? 'var(--shadow-md)'
            : '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
        }}
      >
        <ArrowLeft
          className="h-6 w-6"
          style={{ color: theme === 'light' ? '#3a3a3a' : '#0A0A0F' }}
        />
      </Link>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="py-16 w-full"
        style={{
          background: theme === 'light'
            ? 'var(--bg-primary)'
            : 'linear-gradient(to right, rgba(212, 175, 55, 0.1), rgba(212, 175, 55, 0.05), transparent)',
          borderBottom: theme === 'light'
            ? '1px solid rgba(244, 175, 55, 0.35)'
            : '1px solid rgba(212, 175, 55, 0.2)',
        }}
      >
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="mb-8 mt-4 flex justify-center">
            <div
              className="flex h-16 w-16 items-center justify-center rounded-2xl"
              style={{
                background: theme === 'light' ? '#ffc327' : 'linear-gradient(135deg, #d4af37, #FFD700)',
              }}
            >
              <Icon className="h-8 w-8" style={{ color: theme === 'light' ? '#3a3a3a' : '#0A0A0F' }} />
            </div>
          </div>

          <h1
            className="mb-4 text-4xl font-bold"
            style={{
              color: theme === 'light' ? '#d19c05' : 'transparent',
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

          {subtitle && (
            <p
              className="text-lg max-w-3xl mx-auto"
              style={{
                color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)',
                marginBottom: '1.5rem'
              }}
            >
              {subtitle}
            </p>
          )}
        </div>
      </motion.div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 sm:px-8 lg:px-10 py-12" style={{ marginTop: '3rem' }}>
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
      style={{ marginBottom: '2rem' }}
    >
      <div
        className="rounded-2xl p-8"
        style={{
          backgroundColor: theme === 'light'
            ? 'rgba(217, 207, 187, 0.65)'
            : variant === 'highlight' ? 'rgba(212, 175, 55, 0.05)' : 'rgba(19, 19, 26, 0.5)',
          border: theme === 'light'
            ? '1px solid rgba(244, 175, 55, 0.35)'
            : variant === 'highlight' ? '1px solid rgba(212, 175, 55, 0.3)' : '1px solid rgba(212, 175, 55, 0.1)',
          boxShadow: theme === 'light' ? '0 20px 45px rgba(33, 24, 14, 0.18)' : 'none',
          backdropFilter: 'blur(18px)',
        }}
      >
        {(Icon || title) && (
          <div className="flex items-start gap-4 mb-4" style={{ marginBottom: '1.5rem' }}>
            {Icon && (
              <Icon
                className="w-6 h-6 flex-shrink-0 mt-1"
                style={{ color: theme === 'light' ? '#ffc327' : '#d4af37' }}
              />
            )}
            {title && (
              <h2
                className="text-2xl font-bold"
                style={{ color: theme === 'light' ? '#d19c05' : '#d4af37' }}
              >
                {title}
              </h2>
            )}
          </div>
        )}
        <div
          style={{ color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.9)' }}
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
    <div className={`mb-6 ${className}`} style={{ marginTop: '1.5rem', marginBottom: '1.5rem' }}>
      <h3
        className="text-lg font-semibold mb-3"
        style={{ color: theme === 'light' ? '#d19c05' : '#F5F5F7' }}
      >
        {title}
      </h3>
      <div
        style={{ color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.8)' }}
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
      style={{ color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.8)' }}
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
          return { bg: 'rgba(34, 197, 94, 0.1)', border: 'rgba(34, 197, 94, 0.3)', text: '#3a3a3a' };
        case 'warning':
          return { bg: 'rgba(251, 191, 36, 0.1)', border: 'rgba(251, 191, 36, 0.3)', text: '#3a3a3a' };
        case 'danger':
          return { bg: 'rgba(239, 68, 68, 0.1)', border: 'rgba(239, 68, 68, 0.3)', text: '#3a3a3a' };
        case 'info':
        default:
          return { bg: 'rgba(255, 195, 39, 0.1)', border: 'rgba(244, 175, 55, 0.35)', text: '#3a3a3a' };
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
