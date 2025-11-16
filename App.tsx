
import React, { useState, useCallback, useMemo } from 'react';
import { Header } from './components/Header';
import { Spinner } from './components/Spinner';
import { identifyProduct, generateAdImage, fileToBase64 } from './services/geminiService';

const App: React.FC = () => {
  const [originalImageFile, setOriginalImageFile] = useState<File | null>(null);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const originalImageUrl = useMemo(() => {
    if (originalImageFile) {
      return URL.createObjectURL(originalImageFile);
    }
    return null;
  }, [originalImageFile]);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setOriginalImageFile(file);
      setGeneratedImageUrl(null);
      setError(null);
    }
  };

  const handleGenerateClick = useCallback(async () => {
    if (!originalImageFile) return;

    setIsLoading(true);
    setError(null);
    setGeneratedImageUrl(null);

    try {
      setLoadingStep('جاري تحويل الصورة...');
      const base64Image = await fileToBase64(originalImageFile);
      const mimeType = originalImageFile.type;

      setLoadingStep('جاري التعرف على المنتج...');
      const productName = await identifyProduct(base64Image, mimeType);

      setLoadingStep(`تم التعرف على المنتج كـ "${productName}". جاري إنشاء الإعلان...`);
      const generatedImageBase64 = await generateAdImage(base64Image, mimeType, productName);

      setGeneratedImageUrl(`data:image/png;base64,${generatedImageBase64}`);
    } catch (err) {
      console.error(err);
      setError('حدث خطأ ما أثناء إنشاء الإعلان. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsLoading(false);
      setLoadingStep('');
    }
  }, [originalImageFile]);

  const handleDownload = () => {
    if (!generatedImageUrl) return;
    const link = document.createElement('a');
    link.href = generatedImageUrl;
    link.download = 'cinematic-ad.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-gray-900 min-h-screen text-white font-sans p-4 sm:p-6 lg:p-8">
      <div className="container mx-auto max-w-6xl">
        <Header />

        <main className="mt-8">
          <div className="w-full max-w-md mx-auto bg-gray-800/50 rounded-2xl p-6 border border-gray-700 backdrop-blur-sm">
            <label htmlFor="image-upload" className="cursor-pointer block border-2 border-dashed border-gray-500 rounded-lg p-8 text-center hover:border-indigo-500 transition-colors">
              <input id="image-upload" type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
              <div className="flex flex-col items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="mt-2 text-sm text-gray-300">
                  {originalImageFile ? originalImageFile.name : 'اسحب وأفلت صورة هنا، أو انقر للتصفح'}
                </p>
              </div>
            </label>
            <button
              onClick={handleGenerateClick}
              disabled={!originalImageFile || isLoading}
              className="mt-6 w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Spinner />
                  <span>{loadingStep || 'جاري الإنشاء...'}</span>
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                  <span>إنشاء الإعلان</span>
                </>
              )}
            </button>
          </div>

          {error && <div className="mt-8 text-center bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg max-w-3xl mx-auto">{error}</div>}

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <div className="flex flex-col items-center">
              <h3 className="text-xl font-bold text-gray-300 mb-4">الصورة الأصلية</h3>
              <div className="w-full aspect-square bg-gray-800/50 rounded-2xl border border-gray-700 flex items-center justify-center overflow-hidden">
                {originalImageUrl ? (
                  <img src={originalImageUrl} alt="Original product" className="w-full h-full object-contain" />
                ) : (
                  <p className="text-gray-500">لم يتم رفع صورة</p>
                )}
              </div>
            </div>

            <div className="flex flex-col items-center">
              <h3 className="text-xl font-bold text-gray-300 mb-4">الإعلان المُنشأ</h3>
              <div className="w-full aspect-square bg-gray-800/50 rounded-2xl border border-gray-700 flex items-center justify-center overflow-hidden relative">
                {isLoading && (
                  <div className="absolute inset-0 bg-gray-900/70 backdrop-blur-sm flex flex-col items-center justify-center z-10 p-4">
                    <Spinner />
                    <p className="mt-4 text-center text-indigo-300 animate-pulse">{loadingStep}</p>
                  </div>
                )}
                {generatedImageUrl ? (
                  <img src={generatedImageUrl} alt="Generated ad" className="w-full h-full object-contain" />
                ) : (
                  <p className="text-gray-500">سيظهر الإعلان هنا</p>
                )}
              </div>
              {generatedImageUrl && !isLoading && (
                <button
                  onClick={handleDownload}
                  className="mt-4 bg-purple-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-purple-700 transition-all flex items-center justify-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  <span>حفظ الصورة</span>
                </button>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
