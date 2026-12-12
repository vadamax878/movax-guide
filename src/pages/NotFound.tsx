export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4" dir="rtl">
      <div className="glass-3d p-12 md:p-24 rounded-[30px] max-w-lg">
        <h1 className="font-heading font-bold text-6xl gold-text mb-4">404</h1>
        <h2 className="font-bold text-2xl md:text-3xl text-white mb-4">الصفحة غير موجودة</h2>
        <p className="text-white/40 text-lg font-arabic mb-8">
          الصفحة التي تبحث عنها غير موجودة أو تم نقلها.
        </p>
        <a
          href="/"
          className="gold-bg text-black px-8 py-3 rounded-full font-bold hover:scale-105 transition-all"
        >
          العودة للرئيسية
        </a>
      </div>
    </div>
  );
}
