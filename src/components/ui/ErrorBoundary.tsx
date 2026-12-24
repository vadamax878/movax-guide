import { Component, type ReactNode, type ErrorInfo } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error('[MOVAX GUIDE ErrorBoundary]', error, errorInfo);
    }
  }

  render(): ReactNode {
    const { hasError, error } = this.state;
    if (hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#080B12] text-center px-6">
          <div className="w-12 h-12 rounded-full border-2 border-white/10 border-t-[#F87171] animate-spin" aria-hidden />
          <h1 className="font-heading font-extrabold text-4xl text-[#F87171]">حدث خطأ غير متوقع</h1>
          <p className="text-[#93A5BD] text-sm md:text-base">
            {typeof window !== 'undefined' && window.location.hostname === 'localhost'
              ? error?.message ?? 'تفاصيل الخطأ متاحة فقط في بيئة التطوير.'
              : 'برجاء إعادة المحاولة لاحقًا أو العودة إلى الصفحة الرئيسية.'}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-[#B8934A] to-[#D6AE63] px-6 py-2.5 text-sm font-bold text-[#080E18] hover:brightness-105 transition-all"
          >
            إعادة التحميل
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
