/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "motion/react";
import { Upload, Image as ImageIcon, Wand2, Loader2, Download, RefreshCw, Sparkles } from "lucide-react";
import { generateMockup, editImage } from "./services/geminiService";
import { cn } from "./lib/utils";

const PRODUCT_TYPES = [
  { id: "tshirt", label: "Camiseta", icon: "👕" },
  { id: "mug", label: "Taza", icon: "☕" },
  { id: "totebag", label: "Bolsa de tela", icon: "🛍️" },
  { id: "cap", label: "Gorra", icon: "🧢" },
  { id: "notebook", label: "Cuaderno", icon: "📓" },
  { id: "packaging", label: "Caja de envío", icon: "📦" },
  { id: "hoodie", label: "Sudadera", icon: "🧥" },
  { id: "bottle", label: "Botella", icon: "🍼" },
  { id: "phonecase", label: "Funda de móvil", icon: "📱" },
  { id: "businesscard", label: "Tarjeta", icon: "📇" },
  { id: "sticker", label: "Pegatina", icon: "🏷️" },
  { id: "billboard", label: "Valla publicitaria", icon: "🏙️" },
];

export default function App() {
  const [logo, setLogo] = useState<{ data: string; mimeType: string } | null>(null);
  const [selectedProduct, setSelectedProduct] = useState(PRODUCT_TYPES[0].id);
  const [customPrompt, setCustomPrompt] = useState("");
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  
  const [editPrompt, setEditPrompt] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const base64String = (reader.result as string).split(",")[1];
        setLogo({ data: base64String, mimeType: file.type });
        setGeneratedImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".svg"],
    },
    maxFiles: 1,
  } as any);

  const handleGenerate = async () => {
    if (!logo) return;
    setIsGenerating(true);
    setError(null);
    try {
      const productLabel = PRODUCT_TYPES.find((p) => p.id === selectedProduct)?.label || "producto";
      const result = await generateMockup(logo.data, logo.mimeType, productLabel, customPrompt);
      setGeneratedImage(result);
    } catch (err: any) {
      setError(err.message || "Ocurrió un error al generar la maqueta.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEdit = async () => {
    if (!generatedImage || !editPrompt) return;
    setIsEditing(true);
    setError(null);
    try {
      const base64Data = generatedImage.split(",")[1];
      const mimeType = generatedImage.split(";")[0].split(":")[1];
      const result = await editImage(base64Data, mimeType, editPrompt);
      setGeneratedImage(result);
      setEditPrompt("");
    } catch (err: any) {
      setError(err.message || "Ocurrió un error al editar la imagen.");
    } finally {
      setIsEditing(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      <header className="bg-white border-b border-zinc-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-2 rounded-xl">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight">MockupAI</h1>
        </div>
        <div className="text-sm font-medium text-zinc-500 bg-zinc-100 px-3 py-1 rounded-full">
          Generador de Maquetas Profesional
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 lg:p-8 grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Panel: Controls */}
        <div className="lg:col-span-5 space-y-8">
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-200">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold">1</span>
              Sube tu logotipo
            </h2>
            
            <div
              {...getRootProps()}
              className={cn(
                "border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors duration-200 ease-in-out",
                isDragActive ? "border-indigo-500 bg-indigo-50" : "border-zinc-300 hover:border-indigo-400 hover:bg-zinc-50",
                logo ? "bg-zinc-50 border-solid border-zinc-200" : ""
              )}
            >
              <input {...getInputProps()} />
              {logo ? (
                <div className="flex flex-col items-center gap-4">
                  <img src={`data:${logo.mimeType};base64,${logo.data}`} alt="Logo" className="max-h-32 object-contain" />
                  <p className="text-sm text-zinc-500 font-medium">Haz clic o arrastra para cambiar el logo</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="p-3 bg-white rounded-full shadow-sm border border-zinc-100">
                    <Upload className="w-6 h-6 text-zinc-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-700">Arrastra tu logo aquí o haz clic para buscar</p>
                    <p className="text-xs text-zinc-500 mt-1">PNG, JPG o SVG (Fondo transparente recomendado)</p>
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className={cn("bg-white p-6 rounded-2xl shadow-sm border border-zinc-200 transition-opacity duration-300", !logo && "opacity-50 pointer-events-none")}>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold">2</span>
              Configura tu maqueta
            </h2>
            
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-2">Tipo de producto</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PRODUCT_TYPES.map((product) => (
                    <button
                      key={product.id}
                      onClick={() => setSelectedProduct(product.id)}
                      className={cn(
                        "flex flex-col items-center justify-center gap-2 p-3 rounded-xl border text-sm font-medium transition-all",
                        selectedProduct === product.id
                          ? "border-indigo-600 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600"
                          : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50"
                      )}
                    >
                      <span className="text-xl">{product.icon}</span>
                      {product.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-2">Instrucciones adicionales (Opcional)</label>
                <textarea
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  placeholder="Ej: En una mesa de madera con luz natural de mañana..."
                  className="w-full p-3 rounded-xl border border-zinc-200 bg-zinc-50 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none h-24"
                />
              </div>

              <button
                onClick={handleGenerate}
                disabled={!logo || isGenerating}
                className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-70 disabled:cursor-not-allowed shadow-sm"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generando maqueta...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-5 h-5" />
                    Generar Maqueta
                  </>
                )}
              </button>
            </div>
          </section>
        </div>

        {/* Right Panel: Preview & Edit */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 overflow-hidden flex flex-col h-full min-h-[500px]">
            <div className="p-4 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
              <h2 className="font-semibold text-zinc-800 flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-zinc-400" />
                Resultado
              </h2>
              {generatedImage && (
                <a
                  href={generatedImage}
                  download="mockup.png"
                  className="p-2 text-zinc-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                  title="Descargar imagen"
                >
                  <Download className="w-5 h-5" />
                </a>
              )}
            </div>
            
            <div className="flex-1 p-6 flex flex-col items-center justify-center bg-zinc-100/50 relative">
              {error && (
                <div className="absolute top-4 left-4 right-4 bg-red-50 text-red-600 p-4 rounded-xl text-sm border border-red-100 flex items-start gap-3 z-10">
                  <div className="p-1 bg-red-100 rounded-full shrink-0">
                    <RefreshCw className="w-4 h-4" />
                  </div>
                  <p>{error}</p>
                </div>
              )}

              <AnimatePresence mode="wait">
                {isGenerating ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex flex-col items-center gap-4 text-zinc-400"
                  >
                    <div className="relative">
                      <div className="absolute inset-0 bg-indigo-400 blur-xl opacity-20 rounded-full animate-pulse" />
                      <Loader2 className="w-12 h-12 animate-spin text-indigo-500 relative z-10" />
                    </div>
                    <p className="text-sm font-medium animate-pulse">La IA está diseñando tu producto...</p>
                  </motion.div>
                ) : generatedImage ? (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full h-full flex items-center justify-center"
                  >
                    <img
                      src={generatedImage}
                      alt="Generated Mockup"
                      className="max-w-full max-h-[600px] object-contain rounded-lg shadow-md"
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center gap-3 text-zinc-400"
                  >
                    <div className="w-24 h-24 rounded-2xl border-2 border-dashed border-zinc-300 flex items-center justify-center bg-white">
                      <ImageIcon className="w-8 h-8 text-zinc-300" />
                    </div>
                    <p className="text-sm">Tu maqueta aparecerá aquí</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Edit Section */}
          <AnimatePresence>
            {generatedImage && (
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-200"
              >
                <h3 className="text-sm font-semibold text-zinc-800 mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-500" />
                  Edición Mágica
                </h3>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={editPrompt}
                    onChange={(e) => setEditPrompt(e.target.value)}
                    placeholder="Ej: Añade un filtro retro, cambia el fondo a azul..."
                    className="flex-1 p-3 rounded-xl border border-zinc-200 bg-zinc-50 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && editPrompt && !isEditing) {
                        handleEdit();
                      }
                    }}
                  />
                  <button
                    onClick={handleEdit}
                    disabled={!editPrompt || isEditing}
                    className="px-6 py-3 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl font-medium flex items-center gap-2 transition-colors disabled:opacity-70 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    {isEditing ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Wand2 className="w-4 h-4" />
                    )}
                    Aplicar
                  </button>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
